/** Independent update preferences and scheduler. Never applies host patches or restarts. */
import fs from "node:fs";
import {normalizeMirror} from "./update-mirror.js";
import path from "node:path";
import {protectSecretFile,writeSecretFile} from "./update-secrets.js";
import { atomicWriteSync } from "./core.js";

const prefFields = new Set(["autoCheck", "autoInstall", "intervalHours"]);
const channelFields = new Set(["proxyUrl", "githubToken", "clearGithubToken", "mirrorUrl"]);
const fields = new Set([...prefFields, ...channelFields]);
const prefPath = (home) =>
  path.join(home, "dsh-purge", "update-preferences.json");
// The update channel's proxy and token are stored separately: they are network credentials,
// kept apart from behavior preferences such as "auto check / auto install" so the user can back
// up or exclude them on their own.
const channelPath = (home) =>
  path.join(home, "dsh-purge", "update-channel.json");
const statePath = (home) => path.join(home, "dsh-purge", "update-status.json");
function read(file, sensitive=false) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    if(sensitive) throw Error(`unable to read the update secret settings (${e instanceof SyntaxError?'corrupt JSON':String(e.code || 'READ_FAILED').replace(/[^A-Z0-9_]/g,'')}); check the file format or the read permissions`);
    throw Error(`unable to read the update settings/state: ${e.message}`);
  }
}
/** Channel config kept in its own file; a missing file means inheriting the existing update environment. */
export function channelSettings(home) {
  protectSecretFile(channelPath(home));
  const saved = read(channelPath(home),true) || {};
  const value = {
    mirrorUrl: normalizeMirror(saved.mirrorUrl ?? ""),
    proxyUrl: typeof saved.proxyUrl === "string" ? saved.proxyUrl.trim() : "",
    githubToken: typeof saved.githubToken === "string" ? saved.githubToken.trim() : "",
  };
  validateChannel(value);
  return value;
}
export function preferences(home, legacy = {}) {
  const saved = read(prefPath(home));
  const channel = channelSettings(home);
  const value = {
    autoCheck: legacy.autoCheckUpdates !== false,
    autoInstall: legacy.autoUpdateOnStart === true,
    intervalHours: legacy.updateCheckIntervalHours ?? 6,
    ...(saved || {}),
    proxyUrl: channel.proxyUrl,
    mirrorUrl: channel.mirrorUrl,
    githubToken: channel.githubToken,
  };
  validate(value);
  return {
    autoCheck: value.autoCheck,
    autoInstall: value.autoInstall,
    intervalHours: value.intervalHours,
    proxyUrl: value.proxyUrl,
    mirrorUrl: value.mirrorUrl,
    githubToken: value.githubToken,
  };
}
function validateChannel(value) {
  normalizeMirror(value.mirrorUrl ?? "");
  if (typeof value.proxyUrl !== "string")
    throw Error("the update proxy must be a string");
  if (value.proxyUrl.trim()) {
    let parsed;
    try {
      parsed = new URL(value.proxyUrl.trim());
    } catch {
      throw Error("invalid update proxy address, examples: http://127.0.0.1:7890 or socks5://127.0.0.1:1080");
    }
    if (!["http:", "https:", "socks5:", "socks5h:", "socks:"].includes(parsed.protocol))
      throw Error("the update proxy only supports the http / https / socks5 protocols");
    if (!parsed.hostname) throw Error("the update proxy has no hostname");
  }
  if (typeof value.githubToken !== "string")
    throw Error("the GitHub token must be a string");
  if (value.githubToken.trim() && !/^[A-Za-z0-9_-]{20,255}$/.test(value.githubToken.trim()))
    throw Error("invalid GitHub token format (20–255 alphanumerics, no spaces)");
}
function validate(value) {
  if (
    typeof value.autoCheck !== "boolean" ||
    typeof value.autoInstall !== "boolean"
  )
    throw Error("auto check and auto install must be boolean switches");
  if (
    !Number.isInteger(value.intervalHours) ||
    value.intervalHours < 1 ||
    value.intervalHours > 168
  )
    throw Error("the check interval must be an integer from 1 to 168 hours");
  validateChannel(value);
}
/** Environment variables dedicated to the update channel: they only affect update requests and never touch the host process environment. */
export function updateEnv(home, legacy = {}, inherited = process.env) {
  const value = preferences(home, legacy);
  const env = {...inherited};
  // A saved blank mirror explicitly disables an inherited mirror; absent old
  // settings preserve the previous environment behaviour.
  const channel = read(channelPath(home), true);
  if (channel && Object.hasOwn(channel, 'mirrorUrl')) env.PURGE_GH_MIRROR = value.mirrorUrl;
  if (value.proxyUrl) env.PURGE_HTTPS_PROXY = value.proxyUrl.trim();
  if (value.githubToken) env.GITHUB_TOKEN = value.githubToken.trim();
  return env;
}
export function publicPreferences(value) {
  let proxyUrl=typeof value.proxyUrl==="string"?value.proxyUrl.trim():"";
  let hasProxyCredentials=false;
  if(proxyUrl) {
    const url=new URL(proxyUrl);
    hasProxyCredentials=Boolean(url.username || url.password);
    if(hasProxyCredentials){url.username='';url.password='';proxyUrl=url.href;}
  }
  const hasGithubToken=Boolean(typeof value.githubToken==="string"?value.githubToken.trim():value.githubToken);
  return {...value,proxyUrl,githubToken:'',hasGithubToken,hasProxyCredentials};
}

function writeChannel(file,value) {
  writeSecretFile(file,JSON.stringify(value,null,2)+'\n');
}
export function savePreferences(home, patch, legacy = {}) {
  if (
    !patch ||
    typeof patch !== "object" ||
    Array.isArray(patch) ||
    Object.keys(patch).some((k) => !fields.has(k))
  )
    throw Error("the update settings contain an unknown field");
  const current = preferences(home, legacy);
  const next = { ...patch };
  // The clear switch accepts only a real boolean: "yes"/1 must raise, otherwise the UI shows a
  // silent failure where "the user clicked clear but the token is still there".
  if ("clearGithubToken" in next && typeof next.clearGithubToken !== "boolean")
    throw Error("the clear-token switch must be a boolean");
  // The token is never echoed back to the UI, so an empty or whitespace-only string means
  // "keep the current value"; use clearGithubToken for an explicit clear.
  if (next.githubToken === undefined || (typeof next.githubToken === "string" && !next.githubToken.trim()))
    delete next.githubToken;
  const value = { ...current, ...next };
  if (patch.clearGithubToken === true) value.githubToken = "";
  delete value.clearGithubToken;
  validate(value);
  value.proxyUrl = value.proxyUrl.trim();
  value.githubToken = value.githubToken.trim();
  value.mirrorUrl = normalizeMirror(value.mirrorUrl ?? "");
  // Behavior preferences and channel credentials go to separate files: only write a file when
  // its own fields actually changed, so "change just the check interval" does not rewrite the
  // file that holds the secret.
  const prefTouched = Object.keys(patch).some((k) => prefFields.has(k));
  const channelTouched = Object.keys(patch).some((k) => channelFields.has(k));
  if (channelTouched)
    writeChannel(channelPath(home),{...read(channelPath(home),true),proxyUrl:value.proxyUrl,githubToken:value.githubToken,...(Object.hasOwn(patch,"mirrorUrl")?{mirrorUrl:value.mirrorUrl}:{})});
  if (prefTouched || !channelTouched)
    atomicWriteSync(
      prefPath(home),
      JSON.stringify(
        { autoCheck: value.autoCheck, autoInstall: value.autoInstall, intervalHours: value.intervalHours },
        null,
        2,
      ) + "\n",
    );
  return value;
}
export function updateStatus(home) {
  return read(statePath(home)) || {};
}

// Reconcile only the current instance. Disk evidence must come from its logical
// profile path (not an old pnpm-store path retained by the loaded module).
export function reconcileUpdateStatus(state, runningVersion, installedVersion) {
  const valid = (v) => typeof v === "string" && /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(v);
  if (!valid(runningVersion) || !valid(installedVersion))
    throw Error("cannot confirm the running version or the on-disk installed version; the restart-pending record was not cleared");
  const next = { ...state, runningVersion, installedVersion, reconciliationError: "" };
  if (installedVersion !== runningVersion) {
    // Includes both upgrades and rollbacks. Do not let an old process install
    // again over a newer (or deliberately rolled-back) on-disk package.
    next.pendingVersion = installedVersion;
    next.restartRequired = true;
  } else {
    if (state.pendingVersion || state.restartRequired) {
      next.lastPendingVersion = state.pendingVersion || "";
      next.pendingResolution = state.pendingVersion === runningVersion ? "loaded" : "replaced";
    }
    next.pendingVersion = "";
    next.restartRequired = false;
  }
  // installError/targets are intentionally retained, even after a restart or
  // successful metadata check: one profile loading says nothing about others.
  return next;
}

export function createUpdateController({
  home,
  legacy = {},
  runningVersion,
  readInstalledVersion,
  check,
  install,
  now = Date.now,
  timers = { setTimeout, clearTimeout },
  onResult = () => {},
}) {
  let active = false,
    timer,
    inflight = null;
  const settings = () => preferences(home, legacy);
  const record = (value) => {
    const result = { ...updateStatus(home), ...value };
    atomicWriteSync(statePath(home), JSON.stringify(result, null, 2) + "\n");
    onResult(result);
    return result;
  };
  function status() {
    const state = updateStatus(home);
    try {
      return reconcileUpdateStatus(state, runningVersion, readInstalledVersion());
    } catch (e) {
      return { ...state, runningVersion, installedVersion: "", reconciliationError: e.message };
    }
  }
  function reconcile() {
    const next = status();
    if (JSON.stringify(next) !== JSON.stringify(updateStatus(home))) record(next);
    return next;
  }
  async function run() {
    if (!active || inflight) return inflight;
    inflight = (async () => {
      try {
        reconcile();
        if (!settings().autoCheck) return;
        const result = await check();
        if (!active) return;
        if (result.ok === false || result.stale) {
          record({
            checkedAt: new Date(now()).toISOString(),
            hasUpdate: null,
            error: result.error || result.degraded || "could not confirm the latest version",
          });
          return;
        }
        record({
          checkedAt: new Date(now()).toISOString(),
          availableVersion: result.remoteVersion || "",
          hasUpdate: !!result.hasUpdate,
          error: updateStatus(home).installError || "",
        });
        // Read again after network I/O: disabling either switch cancels installation.
        const current = settings(),
          state = reconcile();
        if (
          !current.autoCheck ||
          !current.autoInstall ||
          !result.hasUpdate ||
          result.pinned ||
          (result.channel && result.channel !== "stable")
        )
          return;
        if (state.reconciliationError) return;
        if (state.restartRequired && !(result.retryIncomplete && result.remoteVersion === state.pendingVersion)) return;
        let installed;
        try { installed = await install(result); }
        catch (e) {
          record({ error: e.message, installError: e.message });
          return;
        }
        if (installed?.applied) {
          // Persist even if disposed during installation: a new context must not install twice.
          record({
            pendingVersion:
              installed.release?.version ||
              installed.localVersion ||
              result.remoteVersion,
            installedAt: new Date(now()).toISOString(),
            hasUpdate: installed.ok === false,
            targets: installed.targets || [],
            restartRequired: true,
            installError: installed.ok === false ? installed.error || "some targets failed to update, check the maintenance record" : "",
            error:
              installed.ok === false
                ? installed.error || "some targets failed to update, check the maintenance record"
                : "",
          });
        } else if (installed?.ok === false)
          record({ error: installed.error || "automatic install failed, a backup was kept", installError: installed.error || "automatic install failed, a backup was kept", targets: installed.targets || [] });
      } catch (e) {
        if (active) {
          try {
            record({ checkedAt: new Date(now()).toISOString(), hasUpdate: null, error: e.message });
          } catch {
            onResult({ error: e.message });
          }
        }
      }
    })().finally(() => {
      inflight = null;
    });
    return inflight;
  }
  function schedule(delay) {
    timers.clearTimeout(timer);
    if (!active) return;
    let p;
    try {
      p = settings();
    } catch (e) {
      onResult({ error: e.message });
    }
    if (p && !p.autoCheck) return;
    timer = timers.setTimeout(
      async () => {
        await run();
        schedule();
      },
      delay ?? (p?.intervalHours || 6) * 3600000,
    );
    timer?.unref?.();
  }
  return {
    start() {
      if (active) return;
      active = true;
      try {
        reconcile();
      } catch (e) {
        onResult({ error: e.message });
      }
      schedule(30000);
    },
    refresh() {
      schedule(30000);
    },
    stop() {
      active = false;
      timers.clearTimeout(timer);
    },
    run,
    status,
    settings,
  };
}
