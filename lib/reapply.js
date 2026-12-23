import { profileRuntimeOnly } from "./profile-scope.mjs";
import { pauseState } from "./pause-state.mjs";
import {requireRuntime} from "./windows-runtime-check.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as core from "./core.js";
import { cliRepairBlocksApply } from "./apply-gate.js";
import { operationErrors } from "./restore-host.mjs";
import { hostLayoutEvidence } from "./host-layout.js";
import { sameObservedProcess } from "./runtime-evidence.js";

const PLUGIN_ROOT = path.resolve(fileURLToPath(new URL(".", import.meta.url)), "..");

export function pluginVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "package.json"), "utf8"));
    return String(pkg.version || "");
  } catch {
    return "";
  }
}

function installedRevPath() {
  return path.join(core.findDshHome(), "dsh-purge", "installed-rev");
}

function installedRev() {
  try {
    return fs.readFileSync(installedRevPath(), "utf8").trim();
  } catch {
    return "";
  }
}

function appliedStampPath() {
  return path.join(core.findDshHome(), "dsh-purge", "applied.json");
}

function settleGuardPath() {
  return path.join(core.findDshHome(), "dsh-purge", "settle-restart.guard");
}

export function readAppliedStamp() {
  try {
    const raw = JSON.parse(fs.readFileSync(appliedStampPath(), "utf8"));
    return {
      version: String(raw.version || ""),
      sha: String(raw.sha || ""),
      ...(raw.at ? { at: String(raw.at) } : {}),
      ...(raw.phase ? { phase: String(raw.phase) } : {}),
      ...(Number.isInteger(raw.pid) ? { pid: raw.pid } : {}),
      ...(raw.process_started_at ? { process_started_at: String(raw.process_started_at) } : {}),
    };
  } catch {
    return null;
  }
}

function sameRev(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  // Short prefixes are allowed only for git shas; the apply:<version> placeholder must match
  // as a whole string.
  const isSha = /^[0-9a-f]{7,40}$/i.test(a) && /^[0-9a-f]{7,40}$/i.test(b);
  if (!isSha) return false;
  return a.startsWith(b) || b.startsWith(a);
}

function isApplyPlaceholder(sha) {
  const text = String(sha || "");
  return text.startsWith("apply:") || text === "applied";
}

function applyPlaceholderVersion(sha) {
  const m = String(sha || "").trim().match(/^apply:(.+)$/);
  return m ? m[1] : "";
}

function refreshStaleApplyPlaceholder(sha) {
  const ver = pluginVersion();
  const oldVer = applyPlaceholderVersion(sha);
  if (oldVer && ver && oldVer !== ver) return `apply:${ver}`;
  return String(sha || "").trim();
}

/** A manual apply may never write installed-rev; an empty sha makes settle judge it misaligned
 * forever and restart endlessly. */
export function resolveApplySha(explicit) {
  const wanted = String(explicit == null ? "" : explicit).trim();
  if (wanted) return refreshStaleApplyPlaceholder(wanted) || wanted;
  const rev = installedRev();
  if (rev) return refreshStaleApplyPlaceholder(rev) || rev;
  const ver = pluginVersion();
  return ver ? `apply:${ver}` : "applied";
}

function writeInstalledRev(sha) {
  const value = String(sha || "").trim();
  if (!value) return;
  const fp = installedRevPath();
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, `${value}\n`, "utf8");
}

function writeAppliedStamp(sha, phase = "pending-reload") {
  const fp = appliedStampPath();
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const startedAt = new Date(Math.round(Date.now() - process.uptime() * 1000)).toISOString();
  fs.writeFileSync(fp, `${JSON.stringify({
    version: pluginVersion(),
    sha: String(sha || "").trim(),
    at: new Date().toISOString(),
    phase: phase === "boot-verified" ? "boot-verified" : "pending-reload",
    pid: process.pid,
    process_started_at: startedAt,
  }, null, 2)}\n`, "utf8");
}

/** When the current plugin version matches the version whose patches were written, startup does
 * not have to revert and re-patch again. */
export function stampMatches(stamp, version, rev) {
  if (!stamp || !stamp.version || stamp.version !== version) return false;
  // An empty sha means the stamp is incomplete (an empty string was once written by mistake) and
  // cannot count as aligned (#56).
  if (!stamp.sha) return false;
  const current = String(rev || "").trim();
  if (!current) return true;
  // When a manual-apply placeholder stamp coexists with a later git rev, trust version only, to
  // avoid another pointless restart.
  if (isApplyPlaceholder(stamp.sha) || isApplyPlaceholder(current)) return true;
  if (!sameRev(current, stamp.sha)) return false;
  return true;
}

/**
 * The stamp matches, but the host was pushed back to sealed by an official update / the purge
 * markers are gone, it still counts as misaligned (#57).
 * A missing plugin root (early web startup, plain CLI) does not mean the patches are lost,
 * otherwise it repatches and restarts forever (#59).
 */
export function hostStillHasAppliedPatches() {
  try {
    if (core.desktopAsarStillSealed()) return false;
  } catch {
    /* non-desktop surface */
  }
  try {
    const aiBase = core.findAiBase();
    if (!aiBase) return true;
    return core.hostCleanMarkersPresent(aiBase);
  } catch {
    return true;
  }
}

/** An empty sha may only be healed in place when it is "neither sealed nor explicitly missing
 * markers". */
export function canHealEmptyStamp({ sealed = false, hasAiBase = false, markersPresent = false } = {}) {
  if (sealed) return false;
  if (hasAiBase && !markersPresent) return false;
  return true;
}

export function patchesMatchInstall() {
  if (!stampMatches(readAppliedStamp(), pluginVersion(), installedRev())) return false;
  return hostStillHasAppliedPatches();
}

/**
 * Every patch status must individually be applied/inactive; unknown or broken states cannot count
 * as verified either.
 */
export function allPatchesReady(status, patches = core.ALL_PATCHES) {
  if (!status || typeof status !== "object" || !Array.isArray(patches) || patches.length === 0) return false;
  return patches.every((patch) => core.patchStatusReady(status[patch.id], patch));
}

/** Read and check every patch; read failure, an unlocated host, partial/drift/unknown all fail. */
export async function hostPatchesFullyReady() {
  try {
    const aiBase = core.findAiBase();
    if (!aiBase) return false;
    return allPatchesReady(await core.patchStatus(aiBase), core.ALL_PATCHES);
  } catch {
    return false;
  }
}

/**
 * Retained as a legacy export so callers can tell "is anything still pending"; never boot
 * evidence alone.
 * Per-patch real check: only a "pending" in patchStatus means there is genuinely work to do.
 * hostCleanMarkersPresent only looks for the presence of any purge marker, so it cannot detect
 * the drift after a DSH self-upgrade replaces a file like agent-loop wholesale and the #74/#87
 * markers disappear entirely.
 */
export async function hostPatchesStillPending() {
  try {
    const aiBase = core.findAiBase();
    if (!aiBase) return false;
    const status = await core.patchStatus(aiBase);
    return Object.values(status).some((row) => row === "pending");
  } catch {
    return false;
  }
}

/** Even after the fast path passes, run the full check again; only every patch being
 * applied/inactive counts as matching the installation. */
export async function patchesMatchInstallStrict() {
  if (!patchesMatchInstall()) return false;
  return hostPatchesFullyReady();
}

/**
 * The purge is still present on the host, only the version stamp is old. Startup must not
 * revertAll because of that, otherwise the panel drops back to "purge needed again" right after
 * the user clicks apply and restarts.
 */
export async function hostCleanEnoughToKeep() {
  let aiBase = "";
  try {
    aiBase = core.findAiBase() || "";
  } catch {
    return false;
  }
  if (!aiBase || !core.hostCleanMarkersPresent(aiBase)) return false;
  return hostPatchesFullyReady();
}

/** An applied stamp exists but the host went back to a sealed asar / the purge markers are gone:
 * the panel reports "patches lost" (#57). A missing root does not count as lost. */
export function patchesLostAfterHostReset() {
  const stamp = readAppliedStamp();
  if (!stamp?.version || !stamp?.sha) return false;
  try {
    if (core.desktopAsarStillSealed()) return true;
  } catch {
    /* non-desktop surface */
  }
  try {
    const aiBase = core.findAiBase();
    if (aiBase && !core.hostCleanMarkersPresent(aiBase)) return true;
  } catch {
    /* ignore */
  }
  return false;
}

/** A successful manual "Apply" must be stamped too, otherwise settle thinks the patches are
 * misaligned after the restart and asks for another restart. */
export function markPatchesApplied(sha, { phase = "pending-reload" } = {}) {
  const resolved = resolveApplySha(sha);
  const current = installedRev();
  // Reuse a git rev already written by the update channel; otherwise use the resolve result
  // (including the apply:version placeholder).
  const finalSha = current && !isApplyPlaceholder(current) ? current : resolved;
  writeInstalledRev(finalSha);
  writeAppliedStamp(finalSha, phase);
  return finalSha;
}

/**
 * #59/#60: an empty sha or a missing installed-rev makes settle reapply+restart on every startup.
 * When versions already match, write a non-empty stamp / seed rev first to break the
 * self-restart; a genuinely missing patch is still re-applied by the later logic.
 */
export function healEmptyAppliedStamp() {
  const stamp = readAppliedStamp();
  const version = pluginVersion();
  if (!stamp || stamp.version !== version) return false;
  if (stamp.sha) {
    if (!installedRev()) writeInstalledRev(stamp.sha);
    return false;
  }
  let sealed = false;
  try { sealed = core.desktopAsarStillSealed(); } catch { /* ignore */ }
  let hasAiBase = false;
  let markersPresent = false;
  try {
    const aiBase = core.findAiBase();
    hasAiBase = Boolean(aiBase);
    markersPresent = Boolean(aiBase && core.hostCleanMarkersPresent(aiBase));
  } catch {
    /* the root is not located yet */
  }
  // Sealed, or the purge markers are explicitly missing: do not heal the stamp into looking
  // aligned, otherwise #57 stops self-healing.
  if (!canHealEmptyStamp({ sealed, hasAiBase, markersPresent })) return false;
  // Disk markers alone cannot prove every patch was verified here; no boot evidence may be written.
  markPatchesApplied(undefined, { phase: "pending-reload" });
  return true;
}

/** Writes a placeholder when there is no installed-rev yet after install (common with tarballs /
 * manual applies). */
export function ensureInstalledRevSeed() {
  const current = installedRev();
  if (current) {
    // With an installed-rev present, do not unilaterally raise apply:<old version> to the current
    // plugin version: applied.json is written only by markPatchesApplied, so raising rev alone
    // forks the two stamps forever (after upgrading to a new version without clicking "Apply",
    // rev=new / stamp=old).
    return current;
  }
  const stamp = readAppliedStamp();
  if (stamp?.sha) {
    writeInstalledRev(stamp.sha);
    return stamp.sha;
  }
  const sha = resolveApplySha();
  writeInstalledRev(sha);
  return sha;
}

/** Cool down if settle just restarted, so "reapply → restart → reapply" cannot become a loop. */
export function shouldSkipSettleRestart(windowMs = 180000) {
  try {
    const raw = JSON.parse(fs.readFileSync(settleGuardPath(), "utf8"));
    if (String(raw.version || "") !== pluginVersion()) return false;
    const at = Date.parse(String(raw.at || "")) || 0;
    return at > 0 && Date.now() - at < windowMs;
  } catch {
    return false;
  }
}

export function markSettleRestart() {
  const fp = settleGuardPath();
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  fs.writeFileSync(fp, `${JSON.stringify({
    version: pluginVersion(),
    at: new Date().toISOString(),
  }, null, 2)}\n`, "utf8");
}

// On Windows, disk state alone cannot identify which Desktop actually loaded.
// A same-process hot reload cannot promote its own pending-reload record.
export function verifyBoot({strict, desktop}) {
  if (desktop && process.platform === "win32") {
    const stamp = readAppliedStamp();
    if (!strict || (stamp?.phase === "pending-reload" &&
        sameObservedProcess(stamp, {version:stamp.version}))) return false;
    const layout = hostLayoutEvidence(core.findAiBase());
    if (layout.state !== "unpacked_entry" || layout.process.matches_target !== true ||
        layout.disk.archive_exists !== false || !layout.disk.unpacked_exists) return false;
  }
  markPatchesApplied(undefined, { phase:"boot-verified" });
  return true;
}

// One target, one extraction and one completion decision for every Desktop
// entry point. Only the caller that created a replacement owns its recovery.
export async function applySelectedHost(state, {
  upgrade = false, preserveClientBundles = false, preservePersonalPresets = false,
  beforeApply, scheduleSwap = ["win32","darwin"].includes(process.platform),
} = {}) {
  const located = await core.resolveOfficialAiBase(state.ai_base, { forApply:true, upgrade, exe:state.desktop_exe });
  const {aiBase, handoff, extracted} = located;
  if (!aiBase) throw Error(core.missingAiBaseMessage());
  const restore = () => extracted && handoff.prev ? core.restoreSealedExtract(handoff.appDir, handoff.prev) : false;
  let committed = false;
  try {
    const cliRepair = handoff?.cliRepair ?? (located.exe ? core.repairOfficialCliAfterUnpack(located.exe) : null);
    if (cliRepairBlocksApply({handoff, sealed:Boolean(handoff), cliRepair}) ||
        (process.platform === "win32" && cliRepair?.symlink?.ok === false)) {
      const reason = cliRepair?.error || cliRepair?.symlink?.error || cliRepair?.reason || "CLI runtime";
      throw Object.assign(Error("Desktop CLI runtime repair failed; original archive retained. " + reason), {cliRepair});
    }
    const scrubbed = state.surface === "desktop" ? core.sanitizeDesktopCommandRuntimes(aiBase) : [];
    if (beforeApply) await beforeApply({aiBase, extracted});
    const multi = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
      resolvedAiBase:aiBase, preserveClientBundles, preservePersonalPresets, forApply:true,
    });
    const shim = await core.patchAllShims();
    const summary = core.summarizeApplyReport(multi.report);
    const flash = multi.hosts[0]?.flash;
    const hostWritten = core.allPatchHostsWritten(multi.hosts);
    const hookDenyRestoreFailed = multi.hookDenyRestoreFailed.length > 0;
    const errors = operationErrors({shim, scrubbed});
    if (!hostWritten) errors.push("Host files were not confirmed fully written");
    if (hookDenyRestoreFailed) errors.push("Host hook restoration did not finish");
    if (!flash?.ok) errors.push("Desktop command entry was not written");
    for (const row of flash?.liangshenDetails?.files || []) if (row.error) errors.push(row.file + " " + row.error);
    const complete = !errors.length && !summary.failed.length;
    const result = {multi, shim, flash, summary, complete, hostWritten, hookDenyRestoreFailed,
      errors, scrubbed, cliRepair, handoff, extracted};
    if (!complete) {
      committed = true; // a failed restore must never be attempted a second time
      return {...result, restored:restore()};
    }
    const swap = handoff && scheduleSwap ? core.scheduleSealedDesktopRestart(handoff) : null;
    // A live helper may already be moving the archive. Never roll the tree
    // back underneath it, even if recording the receipt fails.
    committed = true;
    if (handoff?.archive) core.writeUnpackedAsarStamp(handoff.archive);
    return {...result, swap};
  } catch (error) {
    if (!committed) {
      try { restore(); }
      catch (failure) { throw Error(error.message + "; failed to restore the previous unpacked directory: " + failure.message, {cause:error}); }
    }
    throw error;
  }
}

/**
 * First restore the host files from backup, then rewrite them with the patches of the plugin
 * build in hand.
 * The lower version carries its own patch list and the higher one carries its own; whichever
 * version you roll back to is the one whose patches get written.
 */
export async function reapplyInstalled(options = {}) {
  if (pauseState(options.ctx).paused) return { ok:true, skipped:"paused" };
  try {
    const profile = options.ctx?.get?.("profileContext")?.dir;
    if (profileRuntimeOnly(core.findDshHome(), {profile})) return {ok:true, skipped:"preset-allowlist"};
  } catch (error) {
    return {ok:false, error:error.message};
  }
  core.applyRuntimeEnv();
  const preserveClientBundles = options.preserveClientBundles !== false;
  let revertedCount = 0;
  let result;
  try {
    const state = await core.gatherState();
    requireRuntime(state);
    result = await applySelectedHost(state, {
      upgrade:options.upgrade === true, preserveClientBundles,
      scheduleSwap:options.scheduleSwap !== false,
      async beforeApply({aiBase, extracted}) {
        if (extracted) return;
        const reverted = await core.revertAll(aiBase, { preserveClientBundles, refreshForUpgrade:true });
        if (reverted.errors.length) throw Error("Host rollback failed: " + reverted.errors.join("\n"));
        revertedCount = reverted.reverted.length;
        await core.revertAllShims();
      },
    });
  } catch (e) {
    return {ok:false, error:String(e?.message || e)};
  }
  const {complete:clean, summary, flash, errors, restored, swap} = result;
  const incomplete = ["The purge did not finish", ...errors, restored && "the previous unpacked directory was put back"].filter(Boolean).join("; ");
  if (clean) {
    markPatchesApplied(installedRev() || undefined);
    try {
      const seed = core.seedPromptInjectAtBoot(core.findDshHome());
      if (seed && seed.action === "error") {
        console.warn("[dsh-purge] seed prompt-inject failed:", seed.reason);
      }
    } catch (e) {
      console.warn("[dsh-purge] seed prompt-inject exception:", String(e && e.message ? e.message : e));
    }
  }
  const renamed = Boolean(swap?.renamed);
  const pending = Boolean(swap && !renamed && swap.handoff?.phase !== "already_unsealed");
  // Only when app.asar was genuinely moved aside does the current process still run the old
  // package and need another start.
  // When the official side already runs from resources/app, a restart must not be prompted merely
  // because of ELECTRON_RUN_AS_NODE, otherwise every panel open asks for a restart again.
  return {
    ok: clean, restored,
    error: clean ? "" : incomplete,
    version: pluginVersion(),
    reverted: revertedCount,
    applied: summary.applied || 0,
    failed: summary.failed.length,
    renamed,
    needsFullQuit: renamed || pending,
    cmdFlashOk: flash.ok === true,
  };
}
