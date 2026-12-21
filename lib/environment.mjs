import { accessSync, constants, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire, isBuiltin } from "node:module";
import { delimiter, isAbsolute, join } from "node:path";
import { fileURLToPath } from "node:url";
import { configPathOf } from "./redteam/platform-config.js";

// Generic local prerequisites only. Neither the browser nor a saved platform
// override supplies executable paths, package names, flags or environment.
const dependencies = [
  { id: "git", label: "Git", brew: "git", apt: "git", winget: "Git.Git" },
  { id: "python3", label: "Python 3", brew: "python", apt: "python3", winget: "Python.Python.3.13" },
  { id: "curl", label: "curl", brew: "curl", apt: "curl", winget: "cURL.cURL" },
  { id: "tar", label: "tar", brew: "gnu-tar", apt: "tar" },
  { id: "unzip", label: "unzip", brew: "unzip", apt: "unzip" },
];

const win = process.platform === "win32";
const mac = process.platform === "darwin";
const local = process.env.LOCALAPPDATA;
const aliases = win && local && isAbsolute(local) ? join(local, "Microsoft", "WindowsApps") : "";
const brewPrefixes = mac ? ["/opt/homebrew", "/usr/local"] : ["/home/linuxbrew/.linuxbrew"];

function locate(paths) {
  let error;
  for (const file of paths) {
    try {
      const stat = statSync(file);
      if (!stat.isFile()) { error = "not a regular file"; continue; }
      accessSync(file, constants.X_OK);
      return { present: true };
    } catch (e) {
      if (e.code !== "ENOENT" && e.code !== "ENOTDIR") error = e.code || "unreadable";
    }
  }
  return { present: false, error };
}

function manager() {
  if (win) {
    const file = aliases && join(aliases, "winget.exe");
    if (file && locate([file]).present) return { id: "winget", label: "WinGet", file };
  }
  if (mac || process.platform === "linux") {
    for (const prefix of brewPrefixes) {
      const file = join(prefix, "bin/brew");
      if (locate([file]).present) return { id: "brew", label: "Homebrew", file };
    }
    if (!mac && locate(["/usr/bin/apt-get"]).present) {
      return { id: "apt", label: "APT", file: "/usr/bin/apt-get",
        blocked: process.getuid?.() !== 0 ? "The current user has no system install permission; install as an administrator. The plugin does not request elevation." : "" };
    }
  }
  return { blocked: "No supported package manager found. Install the missing items with the system software manager." };
}

function executable(dep, binDirs) {
  const dirs = (process.env.PATH || "").split(delimiter).filter(isAbsolute);
  dirs.push(...binDirs.filter(isAbsolute));
  if (win) {
    if (process.env.SystemRoot) dirs.push(join(process.env.SystemRoot, "System32"));
    if (aliases) {
      dirs.push(join(local, "Programs", "Git", "cmd"), join(local, "Microsoft", "WinGet", "Links"));
      if (dep.id === "python3") {
        const base = join(local, "Programs", "Python");
        try {
          for (const name of readdirSync(base)) if (/^Python3\d+$/i.test(name)) dirs.push(join(base, name));
        } catch (e) {
          if (e.code !== "ENOENT") return { present: false, error: e.code || "unreadable" };
        }
      }
    }
    if (process.env.ProgramFiles) dirs.push(join(process.env.ProgramFiles, "Git", "cmd"));
  } else {
    dirs.push("/usr/bin", "/bin", "/usr/local/bin");
    for (const prefix of brewPrefixes) dirs.push(join(prefix, "bin"), join(prefix, "opt", dep.brew, "bin"));
  }
  const names = win && dep.id === "python3" ? ["python3.exe", "python.exe"] : [dep.id + (win ? ".exe" : "")];
  const files = [];
  for (const dir of new Set(dirs)) {
    // Windows Store aliases alone do not establish that Python is installed.
    if (win && dep.id === "python3" && /[\\/]WindowsApps[\\/]*$/i.test(dir)) continue;
    for (const name of names) files.push(join(dir, name));
  }
  return locate(files);
}

function settings(root) {
  try {
    const file = configPathOf(root);
    const stat = statSync(file);
    if (!stat.isFile()) return {error: "configuration is not a regular file"};
    const config = JSON.parse(readFileSync(file, "utf8"));
    if (!config || typeof config !== "object" || Array.isArray(config) ||
        (config.binDirs !== undefined && (!Array.isArray(config.binDirs) ||
          config.binDirs.some(dir => typeof dir !== "string")))) throw new SyntaxError();
    return {binDirs: (config.binDirs || []).map(dir => dir.trim()), exists: true};
  } catch (e) {
    if (e instanceof SyntaxError) return {error: "invalid format; the original file was kept"};
    return e.code === "ENOENT" ? {binDirs: [], exists: false} : {error: "read failed · " + e.code};
  }
}

function runtimeChecks(root, config) {
  const rows = [];
  const report = (label, detail, issue = false) => rows.push({label, detail, issue});
  report("Node.js", process.version, Number(process.versions.node.split(".")[0]) < 18);
  const sqlite = isBuiltin("node:sqlite");
  report("SQLite", sqlite ? "built-in module available" : "host lacks built-in module", !sqlite);
  try {
    createRequire(import.meta.url).resolve("yaml");
    report("YAML", "module found");
  } catch (e) { report("YAML", "plugin dependency unavailable · " + e.code, true); }
  report("Environment config", config.error || (config.exists ? "readable" : "not saved yet; using defaults"), !!config.error);
  try {
    const dir = fileURLToPath(new URL("../skills/redteam/", import.meta.url));
    const files = readdirSync(dir).filter(name => name.endsWith(".md"));
    const issues = [];
    for (const name of files) {
      const file = join(root, "skills", name);
      try {
        accessSync(file, constants.R_OK);
        if (!statSync(file).isFile()) issues.push(name + " is not a file");
      } catch (e) { issues.push(name + " " + e.code); }
    }
    const summary = (files.length - issues.length) + " / " + files.length + " local copies readable";
    report("Bundled skills", [files.length ? summary : "bundled directory is empty", ...issues].join(" · "), !files.length || !!issues.length);
  } catch (e) { report("Bundled skills", "read failed · " + e.code, true); }
  return rows;
}

function inspect(manager, binDirs) {
  return dependencies.filter(dep => !win || dep.id !== "unzip").map(dep => {
    const {present, error} = executable(dep, binDirs);
    const installable = !present && !error && !manager.blocked && Boolean(dep[manager.id]);
    const detail = present ? "found" : error ? "cannot verify · " + error :
      win && !dep.winget ? "system component missing; check Windows" : "not found";
    return { id: dep.id, label: dep.label, present, installable, detail };
  });
}

function failure(result) {
  if (result.timedOut) return "install timed out; result unconfirmed";
  if (result.oversize) return "install output too long; result unconfirmed";
  const text = result.stderr + "\n" + result.stdout;
  if (/permission denied|access is denied|not writable|requires elevation/i.test(text)) return "permission denied";
  if (/lock|another installation/i.test(text)) return "package manager is busy";
  if (/timed out|network|resolve host|connection failed/i.test(text)) return "network or download failed";
  if (/agreement|license/i.test(text)) return "confirm the license in the system package manager";
  if (/signature|checksum|hash mismatch/i.test(text)) return "integrity check failed";
  return "package manager exit code " + result.code;
}

async function install(tool, dep, run, binDirs) {
  const pkg = dep[tool.id];
  const options = { timeoutMs: 300000, cwd: win ? process.env.SystemRoot : "/" };
  let args;
  if (tool.id === "brew") {
    options.env = { ...process.env, HOMEBREW_NO_AUTO_UPDATE: "1", HOMEBREW_NO_INSTALL_CLEANUP: "1",
      HOMEBREW_NO_INSTALL_UPGRADE: "1", HOMEBREW_NO_INSTALLED_DEPENDENTS_CHECK: "1" };
    args = ["install", "--formula", pkg];
  } else if (tool.id === "winget") {
    args = ["install", "--id", pkg, "--exact", "--source", "winget", "--scope", "user",
      "--no-upgrade", "--disable-interactivity"];
  } else {
    options.env = { ...process.env, LC_ALL: "C", DEBIAN_FRONTEND: "noninteractive" };
    args = ["--no-upgrade", "--no-remove", "--no-install-recommends", "-y", "install", pkg];
    const plan = await run(tool.file, ["--simulate", ...args], options);
    if (plan.code !== 0) return failure(plan);
    if (!/^0 upgraded, \d+ newly installed, 0 to remove,/m.test(plan.stdout) ||
        /^(Remv |Inst \S+ \[)|not fully installed or removed/m.test(plan.stdout)) return "would change existing software; stopped";
  }
  const result = await run(tool.file, args, options);
  if (result.code !== 0) return failure(result);
  if (!executable(dep, binDirs).present) return "still not found after install; check the host search path";
  return "";
}

const jobKey = Symbol.for("dsh-purge.ordinary-dependencies");

export function environmentRequest(root, request, run) {
  const tool = manager();
  const config = settings(root);
  if (config.error) tool.blocked = "Cannot verify configured directories; installation paused. Check the environment configuration.";
  const items = inspect(tool, config.binDirs || []);
  if (request.op === "ordinaryInstall") {
    const ids = request.ids;
    if (request.confirmed !== true || Object.keys(request).some(key => !["op", "confirmed", "ids"].includes(key)) ||
        !Array.isArray(ids) || !ids.length ||
        ids.length > dependencies.length || new Set(ids).size !== ids.length ||
        ids.some(id => !items.some(item => item.id === id && item.installable))) {
      throw Error("Install items unconfirmed, already present, or the environment changed; re-run the self-check.");
    }
    if (globalThis[jobKey]?.running) throw Error("An installation is already running; check the result later.");
    const job = globalThis[jobKey] = { running: true, results: [], current: "" };
    const execute = async () => {
      for (const dep of dependencies.filter(dep => ids.includes(dep.id))) {
        job.current = dep.label;
        const current = settings(root);
        const check = current.error ? current : executable(dep, current.binDirs);
        if (check.present) {
          job.results.push({ label: dep.label, status: "already present, skipped" });
          continue;
        }
        const error = check.error || await install(tool, dep, run, current.binDirs);
        job.results.push({ label: dep.label, error, status: error ? "" : "installed and re-verified" });
        if (error) break;
      }
    };
    execute().catch(() => { job.error = job.current + " installation process ended unexpectedly; re-run the self-check." })
      .finally(() => {
        for (const dep of dependencies) {
          if (ids.includes(dep.id) && !job.results.some(item => item.label === dep.label)) {
            job.results.push({ label: dep.label, status: "installation interrupted, incomplete" });
          }
        }
        job.running = false;
        job.current = "";
      });
  }
  return { ok: true, platform: process.platform, checks: runtimeChecks(root, config), items,
    manager: tool.label, blocked: tool.blocked, job: globalThis[jobKey] || null };
}
