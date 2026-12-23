// Read-only check shared by status, manual apply, CLI and upgrade reapply.
import path from "node:path";
import {createHash} from "node:crypto";
import {diskFs} from "./extract-asar.js";
import {assertNoLinkedDescendants} from "./path-boundary.js";
import {desktopResourcesForHost} from "./instance.js";
import {desktopIdentity, sealedHostEvidence} from "./desktop-identity.js";
import {windowsDesktopPaths, physicalResources} from "./windows-runtime-paths.mjs";
import {windowsRuntimes} from "./windows-runtime-releases.mjs";

const fs = diskFs();
const stat = file => fs.lstatSync(file, {throwIfNoEntry:false});
export const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
export const repairLock = resources => path.join(resources, ".purge-runtime-repair.lock");

export function runtimeVersion(resources) {
  const sealed = sealedHostEvidence(resources);
  if (sealed) {
    if (sealed.version && sealed.version === sealed.promptVersion) return sealed.version;
    throw Error("Host versions in the archive do not match; runtime repair stopped");
  }
  const manifest = path.join(resources,"app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/package.json");
  const pkg = JSON.parse(fs.readFileSync(assertNoLinkedDescendants(resources,manifest,fs),"utf8"));
  if (pkg.name !== "@deepseek-ai/dsh-desktop-host" || !pkg.version) throw Error("Could not verify the desktop version: " + manifest);
  return pkg.version;
}

// Avoid walking the whole Python environment on every status refresh.
const required = [
  "runtime.json", "dependencies/pnpm/bin/pnpm.mjs", "dependencies/pnpm/dist/pnpm.mjs",
  "dependencies/node/bin/node.exe", "dependencies/python/python.exe", "dependencies/python/python312.dll",
];
export function inspectRuntime(resources, version, home, arch = process.arch) {
  const runtime = path.join(resources, "runtime");
  const primary = path.join(runtime, "primary-runtime");
  const release = arch === "x64" && windowsRuntimes.get(version);
  const problem = (code, file, error, repairable = true) => ({
    code, version, path:file, repairable:!!release && repairable,
    error: error + " (" + file + "). " + (release && repairable
      ? "Repair the runtime on the Purge Status page, then apply again."
      : "Original files were kept. Check the directories and the official installer for the same version; do not delete recursively."),
  });
  try {
    assertNoLinkedDescendants(resources, runtime, fs);
    const entry = stat(primary);
    if (entry?.isSymbolicLink()) {
      const target = fs.readlinkSync(primary);
      const expected = home && path.join(home,"dsh-runtimes","dsh-primary-runtime");
      const known = expected && path.isAbsolute(target) && !path.relative(expected,target);
      return {...problem("linked_primary",primary,"Desktop runtime has a directory junction; an upgrade may affect external caches",known === true), target};
    }
    if (!entry?.isDirectory()) return problem("missing_primary",primary,"Runtime directory is missing", !entry);
    // Other releases may use different component layouts. Keep their existing
    // pnpm check and do not authorize restoring a neighboring version.
    for (const rel of release ? required : ["dependencies/pnpm/bin/pnpm.mjs"]) {
      const file = assertNoLinkedDescendants(resources,path.join(primary,rel),fs);
      const info = stat(file);
      if (!info?.isFile() || !info.size) return problem("missing_component",file,"Runtime file is missing or incomplete");
      fs.accessSync(file, fs.constants.R_OK);
    }
    if (release) {
      const file = path.join(primary,"runtime.json");
      if (sha256(fs.readFileSync(file)) !== release.metadata)
        return problem("wrong_runtime",file,"Runtime manifest does not match Windows x64 desktop " + version);
      for (const rel of ["cli/bin/dsh.cmd","bin/node.cmd"]) {
        const file = assertNoLinkedDescendants(resources,path.join(runtime,rel),fs);
        const info = stat(file);
        if (!info?.isFile() || !info.size) return problem("missing_cli",file,"Desktop command entry point is missing");
        fs.accessSync(file,fs.constants.R_OK);
      }
    }
    return null;
  } catch (error) {
    return problem("runtime_unreadable",error.path || runtime,"Cannot safely read the runtime: " + error.message,false);
  }
}

export function runtimeIssue(state) {
  if (process.platform !== "win32") return null;
  const base = desktopResourcesForHost(state.ai_base);
  const exe = state.desktop_exe;
  let resources = base || (state.surface === "desktop" && exe && path.join(path.dirname(exe),"resources"));
  if (!resources) return null;
  try {
    if (desktopIdentity(resources)?.kind !== "bundled-host") return null;
    resources = exe ? windowsDesktopPaths(resources,exe).resources : physicalResources(resources);
    if (stat(repairLock(resources))) throw Error("Runtime repair has not finished; check " + repairLock(resources));
    const version = runtimeVersion(resources);
    if (!windowsRuntimes.has(version) || process.arch !== "x64") {
      // Do not assume the flat layout on unknown or architecture-specific builds.
      if (!stat(path.join(resources,"runtime/primary-runtime"))?.isSymbolicLink()) return null;
    }
    return inspectRuntime(resources,version,state.dsh_home);
  } catch (error) {
    return {code:"runtime_unverified",repairable:false,path:resources,error:"Could not verify the desktop runtime: " + error.message};
  }
}

export function requireRuntime(state) {
  const issue = runtimeIssue(state);
  if (issue) throw Object.assign(Error(issue.error),{runtimeIssue:issue});
}
