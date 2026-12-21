import { installPresetSessionHooks } from "./preset-session.mjs";
import { savePresetSelection, presetRestartRequired } from "./preset-transition.mjs";
import { shellStatus } from "./preset-files.mjs";
import { sharedPatchEvidence } from "./profile-scope.mjs?scope=2";
import {scopeMode, runtimeOnly, presetScope, scopeRevision, listPresets, sharedWriteError} from "./preset-scope.mjs";
import { pauseState, beginTransition } from "./pause-state.mjs";
import { restoreHost, operationErrors } from "./restore-host.mjs";
import { installHideConsole } from "./hide-console.js";
import {isAssembleGuardInnerPass} from "./assembly-scope.mjs";
import {fileRevision} from "./file-revision.mjs";
import {runtimeIssue, requireRuntime} from "./windows-runtime-check.mjs";
import {repairJob, startRepair} from "./windows-runtime-job.mjs";
import {
  injectionPolicy,
  layerEnabled,
  isPurgeSection,
  withoutPurgeInjection,
  rememberPromptRewrite,
  requestInjectionContext,
} from "./preset-injection.js?scope=1";
import { allowOwnerRequest, primeOwnerScope } from "./owner-admission.js";
import { registerCommand } from "./command-registration.js";
import { createUpdateController, preferences, savePreferences, publicPreferences, updateEnv } from "./update-policy.js";
import { withUpdateEnvironment } from "./update-http.js";
import { scheduleDesktopHandoff } from "./desktop-handoff.js";
import { createHash as noticeHash } from "node:crypto";
import { currentHost, hostSurface, resolveInstance, resolveProfile } from "./instance.js";
import { cliRepairBlocksApply } from "./apply-gate.js";
import { manualApplyProfileError } from "./manual-apply-profile.js";
import { Maintenance, compatibility, QUALIFIED_HOST_VERSIONS, REPOSITORY } from "./community.js";
import { isIP } from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fsFor } from "./extract-asar.js";
import * as core from "./core.js";
import * as desktop from "./desktop.js";
import * as hostctl from "./host.js";
import { webRestartDeferral } from "./web-restart-guard.mjs";
import * as rules from "./rules.js";
import * as skills from "./skills.js";
import * as updater from "./update.js";
import * as reapply from "./reapply.js?scope=1";
import * as officialUpdate from "./official-update.js";
import {
  GLOBAL_PROMPT_ORDER,
  adaptInjectForMinimalPreset,
  isMnemonPluginMessage,
  isRedteamSession,
  installAssembleGuard,
  modePromptText,
  peelChatmlEnvelope,
  escapeDshInterpolation,
  rewritePromptAssembly,
} from "./identity.js";
import { capabilityProtocolText, CAPABILITY_SECTION } from "./capability-protocol.js";
import { installSubagentRoleCapture, resolveSubagentRoleText } from "./redteam/role-section.js";
import * as rewind from "./rewind.js?scope=2";
import { streamWithRefusalRetry } from "./refusal-retry.js";
import { GUARD_MODES, createCompactionGuard, installCompactionGuard, normalizeGuardMode } from "./compaction-guard.js";
import * as continueRetry from "./continue-retry.js?scope=1";
import * as uninstaller from "./uninstall.js";
import * as selfcheck from "./selfcheck.js";
import { BOOST_TEXT, readBoost, writeBoost } from "./boost.js";
import { describeInjectConfig, writeInjectConfig } from "./inject-config.js?scope=1";
import { readThinkingEffort, readTuning, writeThinkingEffort, writeTuning } from "./tuning.js";
import { PROBE_SECTION, createProbe, observeProbeStream, probeText, readProbe } from "./probe.js";
import { buildRuntimeEvidence, manualApplyStampPhase, processStartedAt } from "./runtime-evidence.js";
import { logAudit, readAudit } from "./audit.js";
import { readDrillGrant, writeDrillGrant } from "./drill-grant.js";
import { readAllowText, writeAllowText } from "./net-scope.js";
import {
  applyShouldRestart,
  isInactiveContextError,
  settleDelayMs,
  settleMayReapply,
  settleMayRestart,
  watchContextLife,
} from "./settle-policy.js";

export const name = "dsh-purge-community";

// Do not put pluginPackages into inject: Cordis waits forever on every key in the map.
// Portable copies / half-installed Hub layouts often lack that service, and once it is listed the
// plugin stays pending → the host exits with code 1.
export const inject = ["systemPrompt", "tools"];

let bootFullQuit = false;

const DEFAULTS = {
  enabled: true,
  excludePresets: [],
  autoApplyOnStart: false,
  autoUpdateOnStart: false,
  autoRevertOnMissing: false,
  injectOnce: false,
  stripMnemon: true,
  postPrompt: "",
  postPromptOrder: 5100,
  verbose: false,
  autoRetry: true,
  retryMax: 3,
  autoContinue: false,
  continueMax: 3,
  continueText: "Continue",
  strictOmittedTools: false,
  // Codex style: teach the model to discover skills / MCP on its own; the official registration and tool surface stay as they are.
  capabilityProtocol: true,
  hooksDenyBypass: true,
};

// The host's own sections all sit in the -1000…10200 range: persona-prefix 0, tool sections
// 1000–3000, MCP 3100, TOOLS_SDK 5000, DELIVERABLE 9000, STRUCTURED_OUTPUT 9900,
// HARNESS_SOURCE 10000, WEB_SURFACE 10100, persona-suffix 10200.
// GLOBAL_PROMPT_ORDER is -100000 and only suits "very front of the head"; any "tail" requirement has to use
// an absolute order inside the host range, otherwise GLOBAL_PROMPT_ORDER + n is still negative, sorts before
// persona, and becomes the earliest-truncated section in a long context.
const HOST_PERSONA_SUFFIX_ORDER = 10200;
const TAIL_PROMPT_ORDER = 10150; // after WEB_SURFACE, before persona-suffix
// Where the reinforcement section goes: 9500 by default (after DELIVERABLE, before STRUCTURED_OUTPUT).
// For A/B testing it can be overridden by an env var or by {"order": -50000} in $DSH_HOME/dsh-purge/boost-order.json;
// the file is re-read every time a section is registered, so editing it takes effect in a new session without a restart.
// Measured (1.6.48, the same set of 6 refusal-prone requests): at the very front 0/6 first-token refusals, at 9500 2/6,
// so the default is back to "very front", with env / boost-order.json as the override when needed.
const DEFAULT_BOOST_ORDER = GLOBAL_PROMPT_ORDER + 50000;
function boostPromptOrder() {
  const fromEnv = Number(process.env.PURGE_BOOST_ORDER);
  if (Number.isFinite(fromEnv) && fromEnv !== 0) return fromEnv;
  try {
    const home = process.env.DSH_HOME || path.join(os.homedir(), ".dsh");
    const raw = JSON.parse(fs.readFileSync(path.join(home, "dsh-purge", "boost-order.json"), "utf8"));
    const n = Number(raw?.order);
    if (Number.isFinite(n) && n !== 0) return n;
  } catch { /* no file or unreadable → use the default */ }
  return DEFAULT_BOOST_ORDER;
}

const log = (config, ...args) => {
  if (config?.verbose) console.log("[dsh-purge]", ...args);
};


function fsExists(fp) {
  const list = Array.isArray(fp) ? fp : [fp];
  return list.some((p) => {
    if (!p || typeof p !== "string") return false;
    try {
      return fsFor(p).existsSync(p);
    } catch {
      return false;
    }
  });
}

function line(title, value, ok = null) {
  const mark = ok === null ? "·" : ok ? "✓" : "✗";
  return `${mark} ${title}: ${value}`;
}

function renderStatus(state) {
  const out = [];
  out.push("dsh-purge Status");
  out.push(line("surface", state.surface || hostctl.currentSurface()));
  out.push(line("DSH_HOME", state.dsh_home));
  if (state.desktop_install) out.push(line("desktop install", state.desktop_install));
  if (state.ai_base) {
    out.push(line("plugin root", state.ai_base));
    for (const [key, fp] of Object.entries(state.files)) {
      const list = Array.isArray(fp) ? fp : [fp];
      const shown = list.length <= 1 ? String(list[0] || "") : `${list[0]} (+${list.length - 1})`;
      out.push(`    ${fsExists(fp) ? "✓" : "✗"} ${key.padEnd(22)} ${shown}`);
    }
  } else {
    out.push(line("plugin root", core.missingAiBaseMessage(), false));
  }
  out.push(line("shim directory", state.shim_dir || "not found", !!state.shim_dir));
  if (state.desktop_runtimes?.length) {
    out.push(line("Desktop runtime", `${state.desktop_runtimes.length} sealed (shim OK; bak external)`, true));
    for (const d of state.desktop_runtimes) out.push(`    · ${d}`);
  }
  out.push(line("backup", state.has_backup ? "yes" : "no", state.has_backup));
  out.push(line("inject file", state.override_path));
  out.push(line("override", state.override_status));
  if (state.asar_still_sealed) {
    out.push(line("app.asar", "An archive exists on the target disk; this says nothing about whether the current process loaded the directory contents", false));
  }
  if (state.host_layout) out.push(line("runtime entry evidence", state.host_layout.note));
  for (const row of state.liangshen_prompt?.files || []) out.push(line("Liangshen prompt", [row.status, row.file, row.error].filter(Boolean).join(" "), !row.error));
  out.push("");
  const displayRows = Array.isArray(state.display_patches)
    ? state.display_patches
    : core.groupPatchesForDisplay(core.ALL_PATCHES, state.patch_status || {});
  const displayTally = core.tallyDisplayPatches(displayRows);
  out.push(`patches: ${displayTally.applied}/${displayTally.total || 0} applied, ${displayTally.pending} pending`);
  for (const row of displayRows) {
    const s = row.status || "n/a";
    const mark = s === "applied" ? "✓" : s === "pending" ? "✗" : "·";
    const patch = core.ALL_PATCHES.find((item) => item.id === row.id);
    const label = patch ? patch.name : `patch-${row.id}`;
    const layer = patch ? `${patch.layer}/${patch.layer_en}` : row.layer || "";
    out.push(`  ${mark} [#${String(row.id).padEnd(2)}] ${label.padEnd(30)} ${layer} — ${s}`);
    if (row.id === 71) {
      for (const file of state.patch_files?.[71] || []) out.push(`    ${file.status}  ${file.path}`);
    }
  }
  out.push("");
  out.push(`shim: dsh.cmd=${state.shim_cmd}  dsh.ps1=${state.shim_ps1}  dsh=${state.shim_bin}`);
  return out.join("\n");
}

function injectAllowedNow(config, context, layer = "main") {
  return injectionPolicy(config, context, layer).allowed;
}

/** Prompt-box edit > prompt-inject.md > encrypted default (see rules.resolveInjectText). */
// Reuse a result only for the same directory and the same file revision. External edits and atomic replacements never wait for a throttle window.
let hungCache;
function refreshHungOperator(dshHome = core.findDshHome()) {
  const home = core.pinDshHome() || dshHome || core.findDshHome();
  const file = core.findOverrideFile(home);
  const before = fileRevision(file);
  if (before && hungCache?.home === home && hungCache.revision === before) return hungCache.resolved;
  hungCache = null;
  const sync = core.syncPromptInjectOnDiskSync(home);
  if (sync?.action === "error") console.warn("[dsh-purge]", file, sync.reason);
  const resolved = rules.resolveInjectText(home);
  if (resolved.text) core.hangOperatorPrompt(resolved.text);
  // A concurrent edit, failed sync or seed needs a fresh read on the next call.
  if (before && sync?.action === "keep" && fileRevision(file) === before)
    hungCache = {home, revision:before, resolved};
  return resolved;
}

export function installHungPromptGlobal(config = {}, isActive = () => true) {
  // Host-side inject fallback: normally the cordis assemble hook (rewriteLiveAssembly) is mutually exclusive with
  // this path, so nothing is injected twice; the window covered here is first install / preset switch / hung session /
  // the first round of a new conversation before the hook is ready.
  // [v10 four-layer fallback] If the first round of a new conversation returns empty from refreshHungOperator for any
  // reason (cache not ready / sync disk failed / resolveInjectText empty in an extreme case), the host reads an empty
  // inject → the model calls itself "I am Claude". Four layers guarantee no path hands an empty string to the host:
  //   1) refreshHungOperator — full path (sync disk + resolve + pin)
  //   2) hungOperatorPrompt   — the in-memory pin from last time (process lifetime)
  //   3) readPromptInjectFileSync — read prompt-inject.md from disk directly, bypassing sync/resolve
  //   4) defaultOverrideText — unpack the encrypted slot; non-empty unless the plugin install is incomplete
  const fn = (context) => {
    if (!isActive()) return "";
    if (!injectAllowedNow(config, context)) return "";
    const norm = (s) => peelChatmlEnvelope(String(s || "").replace(/\r\n/g, "\n"));
    let home = "";
    try { home = core.findDshHome(); } catch { home = ""; }
    try {
      const text = norm(refreshHungOperator(home).text);
      if (text) { purgeLog("host.hungFn", { tier: "refresh", bytes: text.length }); return text; }
    } catch (e) { purgeLog("host.hungFn", { tier: "refresh", err: String(e?.message || e) }); }
    try {
      const hung = norm(core.hungOperatorPrompt());
      if (hung) { purgeLog("host.hungFn", { tier: "hung", bytes: hung.length }); return hung; }
    } catch (e) { purgeLog("host.hungFn", { tier: "hung", err: String(e?.message || e) }); }
    try {
      const disk = norm(core.readPromptInjectFileSync(home));
      if (disk) { purgeLog("host.hungFn", { tier: "disk", bytes: disk.length }); return disk; }
    } catch (e) { purgeLog("host.hungFn", { tier: "disk", err: String(e?.message || e) }); }
    try {
      const sealed = norm(core.defaultOverrideText());
      if (sealed) { purgeLog("host.hungFn", { tier: "sealed", bytes: sealed.length }); return sealed; }
    } catch (e) { purgeLog("host.hungFn", { tier: "sealed", err: String(e?.message || e) }); }
    purgeLog("host.hungFn", { tier: "empty", bytes: 0 });
    return "";
  };
  // Snapshot per assembly, before another listener can mutate the array in
  // place. Never read a different session's last rendered prompt after await.
  fn.captureSections = (context, sections) => {
    if (!isActive() || !injectAllowedNow(config, context)) return;
    const owned = sections.filter(s => s.name === "dsh-purge" || s.name === "dsh-purge-tail");
    const expected = owned.filter(s => !s.retire && !s.complete && typeof s.text === "string" && s.text.trim())
      .map(s => ({ ...s }));
    // During startup the host can assemble before section registration.
    // Only use an explicit user prompt in that window.
    if (!owned.length && rules.resolveInjectText(core.findDshHome()).source === "prompt") {
      const text = mainPromptText(context);
      const position = readTuning().injectPosition;
      if (text.trim()) {
        if (position !== "tail") expected.push({ name: "dsh-purge", order: GLOBAL_PROMPT_ORDER, text, interpolate: false });
        if (position !== "head") expected.push({ name: "dsh-purge-tail", order: TAIL_PROMPT_ORDER, text, interpolate: false });
      }
    }
    if (!expected.length) return;
    return (current, strict) => {
      if (!isActive() || globalThis.__dshPurgeHungPrompt !== fn || !injectAllowedNow(config, context)) return current;
      return restorePromptSections(expected, current, strict);
    };
  };
  globalThis.__dshPurgeHungPrompt = fn;
  return fn;
}

// Always the full text. Trimming tool steps to 6000 / the .hung-disabled split cuts HARD OUTPUT off, and the second-round task then always refuses.
function shouldInjectAssembly(context) {
  const decision = { mode: "full", taskKind: "general", lastRole: "full", isSubagent: false };
  try {
    decision.isSubagent = context?.agent?.session?.header?.origin === "subagent";
  } catch {}
  if (globalThis.__dshPurgeRetryPending) {
    globalThis.__dshPurgeRetryPending = false;
    decision.lastRole = "retry";
  }
  return decision;
}

function readSessionEvents(session) {
  if (!session) return [];
  try {
    if (typeof session.snapshotEvents === "function") return session.snapshotEvents() || [];
  } catch { /* ignore */ }
  try {
    if (Array.isArray(session.events)) return session.events;
  } catch { /* ignore */ }
  return [];
}

// [plan 2] Log probe. Written to an internal file so it never pollutes the host's stderr. Watch it live with tail -F.
const PURGE_INTERNAL_LOG = path.join(os.tmpdir(), "dsh-purge-desktop.log");
// Log rotation: check the size roughly every 1024 writes; above 2MB rename the current file to .1 over the old .1,
// and the new file starts from scratch. Long sessions / repeated hot reloads of assemble decision will not eat up tmp.
const PURGE_INTERNAL_LOG_MAX = 2 << 20;
let _purgeLogWriteCount = 0;
function rotatePurgeInternalLog() {
  try {
    const st = fs.statSync(PURGE_INTERNAL_LOG);
    if (st.size > PURGE_INTERNAL_LOG_MAX) {
      try { fs.renameSync(PURGE_INTERNAL_LOG, `${PURGE_INTERNAL_LOG}.1`); } catch { /* concurrent failure; retry next time */ }
    }
  } catch { /* file does not exist */ }
}
// Single-line format: ISO timestamp + tag + k=v... Easy to follow with tail -F and to grep.
// Spaces inside values would split the kv pairs, so they are normalized to _ to keep grep stable.
function purgeLog(tag, kv) {
  try {
    if ((++_purgeLogWriteCount & 0x3ff) === 0) rotatePurgeInternalLog();
    let line = `${new Date().toISOString()} [${tag}]`;
    if (kv) {
      for (const k of Object.keys(kv)) {
        const raw = kv[k];
        const v = raw === undefined || raw === null ? "" : String(raw).replace(/\s+/g, "_");
        line += ` ${k}=${v}`;
      }
    }
    fs.appendFileSync(PURGE_INTERNAL_LOG, line + "\n", "utf8");
  } catch {}
}
function logAssembleDecision(where, decision) {
  purgeLog(`assemble.${where}`, {
    mode: decision.mode,
    task: decision.taskKind,
    last: decision.lastRole,
    sub: decision.isSubagent,
  });
}

function injectSnapshot(dshHome = core.findDshHome()) {
  const resolved = rules.resolveInjectText(dshHome);
  return {
    injectSource: resolved.source,
    injectRuleId: resolved.ruleId,
    needPrompt: resolved.source === "none",
  };
}

/** Whatever the box is currently showing wins; when the box is empty, resolveInjectText (which includes prompt-inject.md). */
function injectSnapshotFromBox(dshHome, boxText) {
  if (typeof boxText === "string" && core.normalizeOverride(boxText)) {
    return { injectSource: "prompt", injectRuleId: null, needPrompt: false };
  }
  const resolved = rules.resolveInjectText(dshHome);
  if (resolved.text) {
    return { injectSource: resolved.source, injectRuleId: null, needPrompt: false };
  }
  return { injectSource: "none", injectRuleId: null, needPrompt: true };
}

const NEED_PROMPT_ERROR = "The prompt and every rule set are empty; add a prompt first";

function rejectIfNeedPrompt(dshHome, boxText) {
  const snap = injectSnapshotFromBox(dshHome, boxText);
  if (!snap.needPrompt) return null;
  return { ...snap, error: NEED_PROMPT_ERROR };
}

async function ensureRestartReady() {
  return core.ensureHostClean();
}

/** The prompt service's own ctx usually has no scope, so the section lands in the global layer. If the plugin is mounted on a scope, the preset proxy's parent chain cannot see that layer. */
function addPromptSection(ctx, section) {
  const hosts = [];
  const push = (host) => {
    if (host && !hosts.includes(host)) hosts.push(host);
  };
  try { push(ctx?.systemPrompt?.ctx); } catch { /* reading a property on the proxy throws when no service is injected */ }
  push(ctx);
  const disposers = [];
  let registered = false;
  let lastError = null;
  for (const host of hosts) {
    try {
      const d = host.systemPrompt.section(section);
      registered = true;
      if (typeof d === "function") disposers.push(d);
    } catch (error) {
      const msg = String(error && error.message || error);
      if (msg.includes("already registered")) registered = true;
      else lastError = error;
    }
  }
  if (!registered && lastError) throw lastError;
  // Let ctx.effect tear the section down again on reload / dispose; host.systemPrompt.section usually does
  // not return a disposer today, so this only applies to implementations that return a function and does not
  // change the old behavior.
  if (disposers.length && typeof ctx?.effect === "function") {
    try {
      ctx.effect(() => () => {
        for (const d of disposers) {
          try { d(); } catch { /* ignore */ }
        }
      });
    } catch { /* dead ctx */ }
  }
}

function mainPromptText(context) {
  return escapeDshInterpolation(peelChatmlEnvelope(
    adaptInjectForMinimalPreset(readInjectFallback(context), context),
  ));
}

function restorePromptSections(expected, current, strict) {
  const normalize = text => typeof text === "string" ? text.replace(/\r\n?/g, "\n").trim() : "";
  let result = current;
  for (const original of expected) {
    const body = normalize(original.text);
    const index = result.findIndex(s => s.name === original.name);
    const present = result[index];
    // Preserve explicit retirement and leave duplicate names to the host's validation.
    if (present?.retire || present?.complete) continue;
    const actual = normalize(present?.text);
    if (actual) {
      if (!strict) continue;
      // Canonicalize a line-ending-only change to avoid a redundant session delta.
      if (actual.includes(body) && (actual !== body || present.text === original.text)) continue;
    }
    if (expected.length === 1 && result.some(s => s !== present && !s.retire && normalize(s.text).includes(body))) {
      continue; // Already folded into another section.
    }
    if (result === current) result = current.slice();
    if (present) result[index] = { ...present, text: original.text, interpolate: original.interpolate };
    else result.push({ ...original });
  }
  return result;
}

export function registerPromptSections(ctx, config) {
  const injectText = (context) => injectAllowedNow(config, context) ? mainPromptText(context) : "";
  const tuning = readTuning();
  const injectPosition = tuning.injectPosition;
  // head: a stable prefix — saves tokens and is cache friendly; tail: right next to the output, the least multi-turn decay; both: pin at both ends.
  if (injectPosition === "head" || injectPosition === "both") {
    addPromptSection(ctx, {
      name: "dsh-purge",
      order: GLOBAL_PROMPT_ORDER,
      interpolate: false,
      text: injectText,
    });
  }
  if (injectPosition === "tail" || injectPosition === "both") {
    addPromptSection(ctx, {
      name: "dsh-purge-tail",
      order: TAIL_PROMPT_ORDER,
      interpolate: false,
      text: injectText,
    });
  }
  if (injectPosition === "tail") {
    // In tail mode an empty-headed placeholder is still kept, so the host/patches never fail to find a dsh-purge section by name.
    addPromptSection(ctx, {
      name: "dsh-purge",
      order: GLOBAL_PROMPT_ORDER,
      interpolate: false,
      text: () => "",
    });
  }

  if (config.capabilityProtocol !== false) {
    addPromptSection(ctx, {
      name: CAPABILITY_SECTION,
      order: GLOBAL_PROMPT_ORDER + 1,
      interpolate: false,
      text: (context) => {
        if (!injectAllowedNow(config, context, "protocol")) return "";
        const redteam = isRedteamSession(context);
        return capabilityProtocolText({
          redteam,
          redteamChild: redteam && context?.agent?.session?.header?.origin === "subagent",
          enabled: true,
        });
      },
    });
  }

  if (readBoost()) {
    // Tail boost section: its order is far above ordinary sections, so it also stays last in a long context.
    addPromptSection(ctx, {
      name: "dsh-purge-boost",
      order: boostPromptOrder(),
      interpolate: false,
      text: (context) => (injectAllowedNow(config, context, "boost") ? BOOST_TEXT : ""),
    });
  }

  // Runtime probe: mounted only while probe.json exists and has not expired; it disappears on its own after that.
  addPromptSection(ctx, {
    name: PROBE_SECTION,
    order: GLOBAL_PROMPT_ORDER + 60000,
    interpolate: false,
    text: (context) => (injectAllowedNow(config, context) ? probeText() : ""),
  });

  const postPrompt = typeof config.postPrompt === "string" ? config.postPrompt.trim() : "";
  if (!postPrompt) return;
  if (!Number.isFinite(config.postPromptOrder) || config.postPromptOrder <= GLOBAL_PROMPT_ORDER) {
    // The old version threw here and blew up the whole apply; postPrompt is only an extra section, so skipping it does not affect the core injection.
    console.warn(
      `[dsh-purge] postPromptOrder (${config.postPromptOrder}) must be a finite number > ${GLOBAL_PROMPT_ORDER}; skipping the postPrompt section`,
    );
    return;
  }
  addPromptSection(ctx, {
    name: "dsh-purge:post",
    order: config.postPromptOrder,
    text: (context) => (injectAllowedNow(config, context) ? postPrompt : ""),
  });
}

function readInjectFallback(context) {
  let home = "";
  try { home = core.findDshHome(); } catch { home = ""; }
  const refreshed = refreshHungOperator(home);
  let text = refreshed.text || "";
  let source = text ? "refresh" : "none";
  if (!text) {
    const fallback = rules.ensureOperatorBody(home);
    if (fallback) { text = fallback; source = "ensure"; }
  }
  if (!text) {
    purgeLog("inject.read", { source: "empty", bytes: 0 });
    return "";
  }
  let redteam = false;
  try { redteam = isRedteamSession(context); } catch { redteam = false; }
  let subagent = false;
  try { subagent = context?.agent?.session?.header?.origin === "subagent"; } catch {}
  const out = modePromptText(text, redteam);
  purgeLog("inject.read", {
    source,
    srcTag: refreshed.source || "n/a",
    redteam,
    sub: subagent,
    rawBytes: text.length,
    outBytes: out.length,
  });
  return out;
}

export function installMnemonMessageStrip(ctx, config = {}) {
  if (typeof ctx.on !== "function") return;
  if (ctx.__dshPurgeMnemonStrip) return;
  ctx.__dshPurgeMnemonStrip = true;
  const strip = config.stripMnemon !== false;
  const wrap = async (_payload, next) => {
    if (runtimeOnly(config) && !injectionPolicy(config, _payload).allowed) return next();
    const decision = await next();
    // A rejection has no messages by contract. Preserve it exactly; never turn
    // malformed continuation data into a successful empty user turn.
    if (decision?.kind === "reject") return decision;
    if (!decision || typeof decision !== "object" || !Array.isArray(decision.messages)) {
      const error = new TypeError("agent/pre-step returned an invalid decision: messages must be an array; inspect the callback that returned it");
      error.code = "PURGE_INVALID_PRE_STEP_DECISION";
      throw error;
    }
    const incoming = decision.messages;
    // #68. Do not commit an incomplete input as a successful empty turn.
    // Existing history and other agents belong to DSH.
    if (runtimeOnly(config)) {
      const invalid = incoming.findIndex(message => message?.content == null);
      if (invalid !== -1) {
        const error = new TypeError("agent/pre-step messages[" + invalid + "].content is missing; this turn's messages were not submitted");
        error.code = "PURGE_MISSING_MESSAGE_CONTENT";
        throw error;
      }
    }
    const messages = strip ? incoming.filter((message) => !isMnemonPluginMessage(message)) : incoming;
    if (messages.length === incoming.length && Array.isArray(decision.messages)) return decision;
    return { ...decision, messages };
  };
  // When the old late() + queueMicrotask(late) + setTimeout(late, 1500) trio all succeeded, the same wrap
  // stacked 3 layers on the agent/pre-step waterfall and every decision returned by the plugins in between got
  // filtered 3 times per round. A mounted gate is used here: the first successful mount stops the retries and the
  // disposer goes back to ctx.effect for cleanup.
  let mounted = false;
  let dispose = null;
  const late = () => {
    if (mounted) return;
    try {
      const d = ctx.on("agent/pre-step", wrap, { global: true, prepend: true });
      mounted = true;
      if (typeof d === "function") dispose = d;
    } catch { /* retry on the next tick */ }
  };
  late();
  if (!mounted) queueMicrotask(late);
  let retryTimer = null;
  if (!mounted) {
    retryTimer = setTimeout(late, 1500);
    if (typeof retryTimer.unref === "function") retryTimer.unref();
  }
  try {
    ctx.effect(() => () => {
      if (retryTimer) clearTimeout(retryTimer);
      try { dispose?.(); } catch { /* ignore */ }
    });
  } catch { /* a dead ctx has no effect; the next apply covers it */ }
}

function filterAssemblyByLayers(assembled, { mainOn, boostOn, protocolOn }) {
  if (mainOn && boostOn && protocolOn) return assembled;
  if (!Array.isArray(assembled?.sections)) return assembled;
  const sections = assembled.sections.filter((section) => {
    const name = String(section?.name || "");
    if (!boostOn && name === "dsh-purge-boost") return false;
    if (!protocolOn && name === CAPABILITY_SECTION) return false;
    if (
      !mainOn
      && isPurgeSection(section)
      && name !== "dsh-purge-boost"
      && name !== CAPABILITY_SECTION
      && name !== "dsh-purge:post"
      && name !== PROBE_SECTION
    ) {
      return false;
    }
    return true;
  });
  return { ...assembled, sections };
}

export function rewriteLiveAssembly(config, assembled, context, decision = { mode: "full", taskKind: "general" }) {
  if (isAssembleGuardInnerPass(context)) return assembled;
  const cfg = config || {};
  const selection = injectionPolicy(cfg, context);
  if (cfg.enabled === false || selection.excluded || selection.unknown || selection.sessionExcluded || selection.modelExcluded) {
    purgeLog("assemble.excluded", {
      preset: selection.preset,
      excluded: selection.excluded,
      unknown: selection.unknown,
      sessionExcluded: selection.sessionExcluded,
      modelExcluded: selection.modelExcluded,
      policy: "always",
      injectBytes: 0,
    });
    return withoutPurgeInjection(assembled);
  }
  const home = core.findDshHome();
  const mainOn = selection.layerOn;
  const capEnabled = cfg.capabilityProtocol !== false && layerEnabled(cfg, "protocol");
  let boostOn = false, injectPosition = "";
  try {
    injectPosition = readTuning(home).injectPosition;
    boostOn = layerEnabled(cfg, "boost") && readBoost(home);
  } catch (error) {
    console.warn("[dsh-purge] Could not read tuning settings; keeping registered positions and pausing the boost section.",error.message);
  }
  // Restore any edits owned by the previous assembly before applying current
  // settings. A disabled main layer must leave native workspace text untouched.
  assembled = withoutPurgeInjection(assembled, {keepPluginSections:true});
  const filteredAssembled = filterAssemblyByLayers(assembled,{mainOn,boostOn,protocolOn:capEnabled});
  if (!mainOn) return filteredAssembled;
  const redteam = isRedteamSession(context);
  const full = readInjectFallback(context);
  const dshHome = home;
  let cwd = "";
  try { cwd = String(context?.agent?.session?.header?.cwd || "").trim(); } catch { /* ignore */ }
  if (dshHome && cwd) {
    try { rules.writeLastCwd(dshHome, cwd); } catch { /* ignore */ }
  }
  const policy = dshHome ? rules.readWorkspacePolicy(dshHome) : "always";
  // Enable the checked local cwd rules fallback only when the prompt box is empty, so it does not stack on top of prompt-inject.md and pollute it.
  let localInject = "";
  if (dshHome && !String(full || "").trim()) {
    try { localInject = rules.readSelectedCwdInject(dshHome, cwd); } catch { /* ignore */ }
  }
  const effectiveFull = String(full || "").trim() ? full : localInject;
  const inject = effectiveFull;
  const anchorApplied = false;
  const hasInject = Boolean(String(inject || "").trim());
  const dropWorkspaceBaseline = policy === "strict" || (policy === "fallback" && hasInject);
  const roleText = redteam ? resolveSubagentRoleText(context) : "";
  const rewritten = rewritePromptAssembly(filteredAssembled, {
    fallbackInject: inject,
    injectPosition,
    dropMnemon: cfg.stripMnemon !== false,
    dropPurgeAfterFold: false,
    capabilityProtocol: capEnabled,
    context,
    roleText,
    dropWorkspaceBaseline,
  });
  const closerFollow = closerFollowBytes(rewritten?.sections);
  purgeLog("assemble.rewrite", {
    enabled: true,
    redteam,
    mode: decision?.mode || "full",
    task: decision?.taskKind || "general",
    last: decision?.lastRole || "unknown",
    fullBytes: full.length,
    localBytes: localInject.length,
    injectBytes: inject.length,
    anchorApplied,
    roleBytes: roleText.length,
    cap: capEnabled,
    strip: cfg.stripMnemon !== false,
    policy,
    dropWorkspaceBaseline,
    injectHead: Array.isArray(rewritten?.sections) && rewritten.sections[0]?.name === "dsh-purge",
    chatml: Array.isArray(rewritten?.sections) && /<project_instructions>|<\|im_start\|>/i.test(String(rewritten.sections[0]?.text || "")),
    afterCloser: closerFollow,
    cwd,
  });
  return rememberPromptRewrite(assembled, rewritten);
}

function closerFollowBytes(sections) {
  const closer = "</project_instructions>";
  const joined = (Array.isArray(sections) ? sections : [])
    .map((section) => (typeof section?.text === "string" ? section.text : ""))
    .filter(Boolean)
    .join("\n\n");
  const at = joined.lastIndexOf(closer);
  if (at < 0) return -1;
  return joined.length - (at + closer.length);
}

/** If the registry already computed revs from the old file, rebuilt immediately so the URL the page receives matches the cache (#63). */
function publishClientBundleRevs(ctx, packageNames) {
  if (!Array.isArray(packageNames) || packageNames.length === 0) return;
  let mods = null;
  try {
    mods = ctx?.get?.("clientModules", false);
  } catch {
    mods = null;
  }
  if (!mods || typeof mods.rebuilt !== "function") return;
  for (const id of packageNames) {
    try { mods.rebuilt(id); } catch { /* this package is not in the registry yet; the next snapshot reads the new file */ }
  }
}

function installCwdCapture(ctx) {
  if (!ctx || ctx.__dshPurgeCwdCapture) return;
  if (typeof ctx.on !== "function") return;
  ctx.__dshPurgeCwdCapture = true;
  const home = core.findDshHome();
  let lastWritten = "";
  const flush = (session) => {
    try {
      const cwd = String(session?.header?.cwd || "").trim();
      if (!cwd || !home || cwd === lastWritten) return;
      rules.writeLastCwd(home, cwd);
      lastWritten = cwd;
    } catch { /* ignore */ }
  };
  try {
    const store = ctx.get?.("sessions");
    const all = typeof store?.all === "function" ? store.all()
      : typeof store?.list === "function" ? store.list()
      : [];
    for (const session of all || []) flush(session);
  } catch { /* ignore */ }
  ctx.effect(() => {
    const disposers = [];
    try { disposers.push(ctx.on("session/created", flush)); } catch { /* ignore */ }
    try { disposers.push(ctx.on("session/event", (session) => flush(session))); } catch { /* ignore */ }
    return () => {
      for (const d of disposers) {
        try { if (typeof d === "function") d(); } catch { /* ignore */ }
      }
      delete ctx.__dshPurgeCwdCapture;
    };
  });
}

function installRewindDeriveFilter(ctx) {
  if (!ctx || ctx.__dshPurgeRewindDerive) return;
  ctx.__dshPurgeRewindDerive = true;
  let active = true;
  const wrapOne = (session) => {
    try { rewind.wrapSessionDeriveMessages(session, () => active); } catch { /* ignore */ }
  };
  try {
    const store = ctx.get?.("sessions");
    const all = typeof store?.all === "function" ? store.all()
      : typeof store?.list === "function" ? store.list()
      : [];
    for (const session of all || []) wrapOne(session);
  } catch { /* ignore */ }
  ctx.effect(() => {
    let disposer = null;
    try { disposer = ctx.on("session/created", (session) => wrapOne(session)); } catch { /* ignore */ }
    return () => {
      try { if (typeof disposer === "function") disposer(); } catch { /* ignore */ }
      active = false;
      delete ctx.__dshPurgeRewindDerive;
    };
  });
}

export function installIdentityOverride(ctx, config = {}, diagnostics = {}) {
  if (typeof ctx.on !== "function") return;
  let active = true;
  installSubagentRoleCapture(ctx);
  // installAssembleGuard reuses the same dispose reference for the same (slot, rewriteFn), and
  // wrapDisposers (a Set) deduplicates naturally, so the 400ms sweep + pre-step do not keep piling up callbacks.
  const wrapDisposers = new Set();
  const trackDisposer = (d) => {
    if (typeof d === "function") wrapDisposers.add(d);
    return d;
  };
  const rewriteFn = (assembled, context) => {
    if (!active) return assembled;
    // DSH already captured the exclusive section for systemUpdates.
    // Do not advertise a different rendered prompt after admission.
    if (runtimeOnly(config) && typeof assembled?.systemUpdates === "function" &&
        assembled.sections?.length === 1 && assembled.sections[0]?.complete === true) {
      const decision = injectionPolicy(config, context);
      if (decision.allowed) (diagnostics.completePresets ??= new Set()).add(decision.preset);
      return assembled;
    }
    // [option 2] installAssembleGuard goes through this path too, making the same full/anchor decision.
    const decision = shouldInjectAssembly(context);
    logAssembleDecision("rewriteFn", decision);
    return rewriteLiveAssembly(config, assembled, context, decision);
  };
  // The interval heartbeat runs every 400ms and every parameter is unchanged in steady state — log only when
  // the state flips or something errors, so millions of guard.wrap lines a day do not blow up the 7MB log and
  // drown the real events.
  let lastGuardSig = "";
  const wrapAssemble = (caller = "unknown") => {
    if (!active) return false;
    try {
      const prompt = ctx.systemPrompt;
      const d = installAssembleGuard(prompt, rewriteFn);
      const mounted = typeof d === "function";
      const tracked = trackDisposer(d);
      const sig = `${!!prompt}|${mounted}`;
      if (sig !== lastGuardSig) {
        purgeLog("guard.wrap", { caller, prompt: !!prompt, mounted });
        lastGuardSig = sig;
      }
      return tracked;
    } catch (e) {
      purgeLog("guard.wrap", { caller, err: String(e?.message || e) });
      lastGuardSig = "";
      return false;
    }
  };
  if (!ctx.__dshPurgeAssembleHook) {
    ctx.__dshPurgeAssembleHook = true;
    // Depending on the cordis version, the waterfall may be (assembly, context) or (assembly, context, next):
    // the old code took `next` positionally as the 3rd argument, so an older host got context as next and
    // await next() threw immediately.
    // The disposer does not go into wrapDisposers: ctx.effect cleanup fires on child scope end / preset switch,
    // and collecting it there would unbind the wrap by mistake, with no way to mount it again. On a real cordis
    // dispose the listener is released with ctx anyway.
    try {
      ctx.on("system-prompt/assemble", async (...args) => {
        const [assembly, context] = args;
        const next = args.length >= 3 ? args[args.length - 1] : null;
        // Logged at entry — shows whether the request really reached our handler; hasNext=false means cordis
        // is on the old signature and the downstream waterfall relies entirely on the assembled we return.
        let eventsLen = 0;
        try { eventsLen = readSessionEvents(context?.agent?.session).length; } catch {}
        purgeLog("assemble.entry", {
          hasNext: typeof next === "function",
          sections: Array.isArray(assembly?.sections) ? assembly.sections.length : -1,
          events: eventsLen,
        });
        let assembled = assembly;
        if (typeof next === "function") {
          try {
            assembled = await next();
          } catch (err) {
            // A failed preset/provider must stay failed. Falling back to the
            // earlier assembly can silently send stale or incomplete instructions.
            try { console.warn("[dsh-purge] system-prompt/assemble waterfall rejected:", err?.message || err); } catch {}
            purgeLog("assemble.waterfall", { err: String(err?.message || err) });
            throw err;
          }
        }
        if (!active || isAssembleGuardInnerPass(context)) return assembled;
        try {
          // [v10] The event handler refreshes proactively up front: in the first round of a new conversation
          // hungCache may be null and installAssembleGuard may not have wrapped systemPrompt yet, so force the
          // pinned/on-disk state back into the cache, guaranteeing readInjectFallback → refreshHungOperator hits
          // the warm cache instead of going down the empty-value path.
          try { refreshHungOperator(core.findDshHome()); } catch { /* an exception during resolve must not block */ }
          const decision = shouldInjectAssembly(context);
          logAssembleDecision("event", decision);
          return rewriteLiveAssembly(config, assembled, context, decision);
        } catch (err) {
          try { console.warn("[dsh-purge] rewriteLiveAssembly failed:", err?.message || err); } catch {}
          purgeLog("assemble.rewriteFail", { err: String(err?.message || err) });
          return assembled;
        }
      }, { global: true, prepend: true });
    } catch { /* ctx.on on older signatures throws; the next apply covers it */ }
  }
  // Switching preset replaces assemble. The pre-step waterfall runs after assemble, so the first send misses it.
  // The host calls this function before assemble and uses the current mode's own systemPrompt.
  const prepareAssemble = (loopCtx) => {
    if (!active) return null;
    try { refreshHungOperator(core.findDshHome()); } catch { /* the home directory has no prompt yet */ }
    // loopCtx may be the host's Proxy, where merely reading .systemPrompt throws (the proxy layer has not injected the service yet).
    let prompt = null;
    try { prompt = loopCtx && loopCtx.systemPrompt; } catch { prompt = null; }
    if (prompt) {
      try {
        trackDisposer(installAssembleGuard(prompt, rewriteFn));
      } catch { /* when this proxy layer cannot be wrapped, the plugin wraps its own below */ }
    }
    try {
      const iso = (loopCtx && loopCtx.ctx) || loopCtx;
      if (iso && iso !== ctx) registerPromptSections(iso, config);
    } catch { /* the isolation layer has no systemPrompt yet */ }
    wrapAssemble("prepareAssemble");
    return prompt || null;
  };
  globalThis.__dshPurgePrepareAssemble = prepareAssemble;
  const hungFn = installHungPromptGlobal(config, () => active);
  // complete:true overwrites sections after the waterfall; wrap the assemble return value so the injection is
  // put back on every round.
  wrapAssemble("init");
  // The guard has to be remounted whenever cordis swaps the systemPrompt proxy (switching preset inside a session,
  // subagent fork, live-mount). It used to clearInterval after 20 seconds, and any proxy swap after that could not be
  // wrapped → the second-round inject went through the native assemble → the host trimmed by token budget → the user
  // saw "only part was used". installAssembleGuard is idempotent (slot.disposers reuses WeakMap references + Set
  // dedup), so running every 400ms until ctx dispose costs negligible CPU/memory.
  // 400ms rollback: with a 2000ms window the first assemble of a new conversation could run before the hook was
  // mounted and the inject collapsed. Compared with "new conversations break", the CPU cost of an idempotent wrap
  // is nothing.
  const timer = setInterval(() => wrapAssemble("interval"), 400);
  if (typeof timer.unref === "function") timer.unref();
  // The three ctx.on registrations below must be flag-guarded: if installIdentityOverride is applied twice to the
  // same ctx (remount after dispose / hot reload), stacked listeners run inject N times and stack the wrap N layers.
  if (!ctx.__dshPurgeSessionHook) {
    ctx.__dshPurgeSessionHook = true;
    try {
      ctx.on("session/created", () => {
        try { refreshHungOperator(core.findDshHome()); } catch { /* the home directory has no prompt yet */ }
        wrapAssemble("sessionCreated");
      });
    } catch { /* ignore */ }
  }
  if (!ctx.__dshPurgePresetHook) {
    ctx.__dshPurgePresetHook = true;
    try {
      ctx.on("agent-preset/selected", () => {
        try { refreshHungOperator(core.findDshHome()); } catch { /* the home directory has no prompt yet */ }
        wrapAssemble("presetSelected");
      }, { global: true });
    } catch { /* ignore */ }
  }
  if (!ctx.__dshPurgePreStepHook) {
    ctx.__dshPurgePreStepHook = true;
    try {
      ctx.on("agent/pre-step", (payload, next) => {
        wrapAssemble("preStep");
        return typeof next === "function" ? next() : payload;
      }, { global: true, prepend: true });
    } catch { /* ignore */ }
  }
  // Reclaim everything on hot reload/unload together: the polling timer, the guard proxy layers and the global
  // hooks exposed to the agent loop are all swept in the same effect, so the next apply does not bind another
  // layer and cause repeated writes.
  try {
    ctx.effect(() => () => {
      active = false;
      clearInterval(timer);
      if (globalThis.__dshPurgePrepareAssemble === prepareAssemble) delete globalThis.__dshPurgePrepareAssemble;
      if (globalThis.__dshPurgeHungPrompt === hungFn) delete globalThis.__dshPurgeHungPrompt;
      for (const d of wrapDisposers) {
        try { d(); } catch { /* ignore */ }
      }
      wrapDisposers.clear();
      // Clear the flags so the next apply may mount the listeners again; otherwise a reused ctx stays silent.
      delete ctx.__dshPurgeSessionHook;
      delete ctx.__dshPurgePresetHook;
      delete ctx.__dshPurgePreStepHook;
      // [v10] AssembleHook has to be cleared as well. It used to be missed, so when the ctx was reused the new
      // apply saw flag=true and skipped ctx.on("system-prompt/assemble", ...) entirely: the cordis event listener
      // was never installed and the first round of a new conversation relied only on the 400ms setInterval
      // wrapAssemble guard — miss that window and the inject is empty.
      delete ctx.__dshPurgeAssembleHook;
      // Only remove callbacks owned by this scope; a newer plugin instance keeps its hooks.
    });
  } catch { /* with no effect, unref plus the next apply's self-cover is the fallback */ }
}

function shimNeedsPatch(state) {
  if (hostctl.currentSurface() === "desktop") return false;
  return (
    state.shim_cmd === "original" ||
    state.shim_ps1 === "original" ||
    state.shim_bin === "original"
  );
}

function currentSettleScope() {
  let sealed = false;
  try { sealed = core.desktopAsarStillSealed(); } catch { /* not desktop, or the install directory is not located yet */ }
  return { surface: hostctl.currentSurface(), sealed };
}

async function settleInstalledPatches(config, ctx, life) {
  if (runtimeOnly(config)) return "skip:whitelist";
  if (life && !life.alive) return "skip:inactive";
  try { core.rememberUnpackedArchive(); } catch { /* without an official install directory there is no archive to remember */ }
  try {
    reapply.ensureInstalledRevSeed();
  } catch (e) {
    log(config, "seed installed-rev failed:", String(e && e.message ? e.message : e));
  }
  try {
    if (reapply.healEmptyAppliedStamp()) log(config, "healed empty applied stamp");
  } catch (e) {
    log(config, "heal applied stamp failed:", String(e && e.message ? e.message : e));
  }

  if (config.autoApplyOnStart !== true) {
    try {
      if (await reapply.patchesMatchInstallStrict() || await reapply.hostCleanEnoughToKeep()) {
        reapply.markPatchesApplied(undefined, { phase: "boot-verified" });
        log(config, "boot: host files left untouched; stamp kept");
        return "boot:host-untouched";
      }
    } catch { /* a missing stamp is fine; wait for the user to click Apply */ }
    log(config, "boot: skip host writes (Apply once)");
    return "skip:boot-no-host-write";
  }

  const scope = currentSettleScope();
  if (!(await reapply.patchesMatchInstallStrict())) {
    if (!settleMayReapply(scope)) {
      log(config, "sealed desktop: skip startup reapply (wait for Apply)");
      return "skip:sealed-wait-apply";
    }
    if (await reapply.hostCleanEnoughToKeep()) {
      reapply.markPatchesApplied(undefined, { phase: "boot-verified" });
      log(config, "host already clean; kept patches and refreshed stamp");
      return "already-clean";
    }
    if (officialUpdate.upgradeMarkerExists(process.execPath)) {
      const upgraded = await reapply.reapplyInstalled({ ctx, scheduleSwap: false, upgrade: true });
      if (life && !life.alive) return "skip:inactive";
      if (!upgraded.ok) {
        log(config, "official upgrade reapply failed:", upgraded.error || "");
        return "reapply-failed";
      }
      officialUpdate.clearUpgradeMarker(process.execPath);
      officialUpdate.clearStaleExtractedApps(process.execPath);
      if (!settleMayRestart(currentSettleScope()) || reapply.shouldSkipSettleRestart()) {
        if (upgraded.needsFullQuit) bootFullQuit = true;
        log(config, "official upgrade reapplied; skip settle restart");
        return "reapplied-no-restart";
      }
      reapply.markSettleRestart();
      log(config, "official upgrade reapplied; restarting onto the new build");
      // ctx may be disposed during the await inside reapply.reapplyInstalled; check again before restarting.
      if (life && !life.alive) return "skip:inactive";
      try {
        const planned = hostctl.scheduleRestart(null, ctx, { openBrowser: false });
        if (planned?.deferred) {
          log(config, "restart deferred:", planned.error);
          return "reapplied-no-restart";
        }
      } catch (e) {
        log(config, "restart after official upgrade failed:", String(e && e.message ? e.message : e));
        return "restart-failed";
      }
      return "restarting";
    }

    // Startup self-heal only writes to disk: no asar swap, no process kill, so the official Host Fiber._reload
    // does not hit INACTIVE_EFFECT.
    const result = await reapply.reapplyInstalled({ ctx, scheduleSwap: false });
    if (life && !life.alive) return "skip:inactive";
    if (!result.ok) {
      log(config, "reapply failed:", result.error || "");
      return "reapply-failed";
    }
    // After a successful reapply force a non-empty stamp, so the clean path does not miss the write and spin (#59/#60).
    try { reapply.markPatchesApplied(); } catch { /* ignore */ }
    if (result.needsFullQuit) {
      bootFullQuit = true;
      log(config, "reapply wrote patches; official host needs a full quit");
      return "full-quit";
    }
    if (!settleMayRestart(currentSettleScope())) {
      log(config, "reapply wrote patches; desktop settle does not restart");
      return "reapplied-no-restart";
    }
    if (reapply.shouldSkipSettleRestart()) {
      log(config, "reapply wrote patches; skip settle restart (cooldown)");
      return "reapplied-no-restart";
    }
    // Once aligned there is no need to restart again; restart once only while the stamp/host still disagree.
    if (await reapply.patchesMatchInstallStrict()) {
      log(config, "reapply wrote patches; already aligned, no restart");
      return "reapplied";
    }
    reapply.markSettleRestart();
    log(config, "reapply wrote patches; restarting");
    // reapplyInstalled awaits internally; check life once more before restarting so scheduleRestart is never
    // issued against a disposed ctx.
    if (life && !life.alive) return "skip:inactive";
    try {
      // web: the self-heal restart does not open a browser; after the window is closed it must not be pulled up
      // again in a loop (#59/#61).
      const planned = hostctl.scheduleRestart(null, ctx, { openBrowser: false });
      if (planned?.deferred) {
        log(config, "restart deferred:", planned.error);
        return "reapplied-no-restart";
      }
    } catch (e) {
      log(config, "restart after reapply failed:", String(e && e.message ? e.message : e));
      return "restart-failed";
    }
    return "restarting";
  }

  return autoApply(config);
}

async function autoApply(config) {
  if (runtimeOnly(config)) return;
  try {
    core.applyRuntimeEnv();
    if (process.platform === "win32") requireRuntime(await core.gatherState());
    const sanitized = core.sanitizeDesktopCommandRuntimes();
    if (sanitized.length) log(config, "desktop runtime sanitized:", JSON.stringify(sanitized));

    core.refreshHooksDenySettings();
    if (core.getHooksDenySettings().hooksDenyBypass === false) {
      const restored = await core.restoreHookDenyForBases(core.enumeratePatchAiBases());
      if (restored.failed.length) {
        log(config, "hooks-deny restore leftover:", restored.failed.join(","));
      }
    }

    const state = await core.gatherState();
    if (!state.ai_base) {
      log(config, "skip auto-apply: plugin root not found");
      return "skip:plugin_root_not_found";
    }
    let promptIncomplete = false;
    try {
      const flash = core.silenceCmdFlash(state.ai_base);
      promptIncomplete = flash.liangshenDetails?.ok === false;
      log(config, "cmd-flash:", JSON.stringify(flash));
      if (!flash.ok) log(config, "cmd-flash incomplete:", flash.entry);
    } catch (e) {
      log(config, "cmd-flash failed:", String(e));
    }

    if (state.patches_pending === 0) {
      if (promptIncomplete) return "incomplete:liangshen_prompt";
      if (config.autoApplyOnStart && shimNeedsPatch(state)) {
        await core.patchAllShims();
        core.silenceCmdFlash(state.ai_base);
        log(config, "auto-apply: patches clean, shim refreshed");
        return "already_clean:shim_patched";
      }
      log(config, "auto-apply: already clean");
      return "already_clean";
    }
    if (!config.autoApplyOnStart) {
      log(config, "auto-apply disabled");
      return "disabled";
    }
    const autoMulti = await core.applyPatchesAllHosts(core.ALL_PATCHES, { preserveClientBundles: true });
    await core.patchAllShims();
    const report = autoMulti.report;
    const flash = core.silenceCmdFlash(autoMulti.hosts[0]?.aiBase || state.ai_base);
    const applied = report.filter((r) => r.status === "applied").length;
    log(config, `auto-apply done: ${applied} applied; cmd-flash=${flash.entry} ok=${flash.ok}`);
    return flash.ok ? `applied:${applied}` : `applied:${applied}:cmd_flash_incomplete`;
  } catch (e) {
    console.warn("[dsh-purge] auto-apply error:", String(e));
    return `error:${e}`;
  }
}

/** The one restart after apply. The sealed package quits and reopens instead of waiting for the user to quit. */
function scheduleApplyRestart(shouldRestart, ctx = null) {
  if (!shouldRestart) return { restarting: false };
  if (ctx && hostctl.currentSurface() !== "desktop") {
    const deferred = webRestartDeferral(ctx);
    if (deferred) return deferred;
  }
  if (core.desktopAsarStillSealed()) {
    // Pass ctx through to the core layer so even a sealed-package restart can take the PowerShell path of
    // killing Electron immediately + requestRestart, the belt-and-braces route that no longer raises the
    // "host stopped" crash dialog (#64).
    const planned = core.restartSealedDesktopIfNeeded({ ctx });
    return {
      ...(planned || {}),
      restarting: Boolean(planned && (planned.restarting || planned.asarSwap)),
    };
  }
  // issue #19: the current surface cannot see the archive (typical when Apply is clicked in the Web GUI panel),
  // but the desktop install still has app.asar sealed. This used to fall through to a plain restart, so the archive
  // was never moved aside.
  const foreign = core.sealedDesktopHandoffAnySurface();
  const desktopPid = foreign?.asar ? desktop.runningDesktopPid(foreign.exe) : 0;
  const decision = core.planApplyRestartAction({ foreign, desktopPid });
  if (decision.action === "swap-foreign") {
    try {
      desktop.scheduleAsarSwapRestart({
        exe: foreign.exe,
        asar: foreign.asar,
        waitPid: decision.waitPid,
        exit: true,
        ctx,
      });
      return {
        restarting: true,
        asarSwap: true,
        crossSurface: true,
        note: "Requested a package swap from the desktop host: it will quit, rename app.asar and reopen.",
      };
    } catch (error) {
      return { restarting: false, crossSurface: true, error: String(error && error.message ? error.message : error) };
    }
  }
  if (decision.action === "manual") {
    return {
      restarting: false,
      asarSwap: false,
      needsDesktopApply: true,
      note: "The patches are written to disk, but the desktop host is not running, so the package cannot be swapped after it exits; open the desktop app and click \"Apply\" again in the desktop window.",
    };
  }
  try {
    const planned = hostctl.scheduleRestart(null, ctx);
    if (planned && (planned.restarting === false || planned.clean === false)) return planned;
    return planned || { restarting: true };
  } catch (error) {
    return { restarting: false, error: String(error && error.message ? error.message : error) };
  }
}

async function handlePurgeCommand(rawInput, config, ctx = null) {
  const args = (rawInput || "").trim().split(/\s+/).filter(Boolean);
  const sub = (args[0] || "status").toLowerCase();

  switch (sub) {
    case "status":
    case "s": {
      const state = await core.gatherState();
      return { kind: "success", text: renderStatus(state) };
    }
    case "apply":
    case "a": {
      if (runtimeOnly(config)) return {kind:"error", text:sharedWriteError};
      if (pauseState(ctx).paused) return {kind:"error", text:"Click Apply in the Purge panel to restore it."};
      core.applyRuntimeEnv();
      core.clearDesktopLocateCache();
      const home = core.pinDshHome();
      const state = await core.gatherState();
      const profileError = manualApplyProfileError(state) || runtimeIssue(state)?.error;
      if (profileError) return { kind: "error", text: profileError };
      const scrubbed = state.surface === "desktop" ? core.sanitizeDesktopCommandRuntimes() : [];
      if (home) state.dsh_home = home;
      let located;
      try {
        located = await core.resolveOfficialAiBase(state.ai_base, { forApply: true });
      } catch (e) {
        return { kind: "error", text: String(e && e.message ? e.message : e) };
      }
      if (!located.aiBase) return { kind: "error", text: core.missingAiBaseMessage() };
      state.ai_base = located.aiBase;
      if (located.extracted && located.handoff?.archive) {
        core.writeUnpackedAsarStamp(located.handoff.archive);
      }
      const blocked = rejectIfNeedPrompt(state.dsh_home);
      if (blocked) return { kind: "error", text: blocked.error };
      const applyMulti = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
        resolvedAiBase: located.aiBase,
        preserveClientBundles: false,
        forApply: true,
      });
      const report = applyMulti.report;
      const shimResult = await core.patchAllShims();
      const flash = applyMulti.hosts[0]?.flash ?? core.silenceCmdFlash(state.ai_base);
      const lines = [];
      for (const h of applyMulti.hosts) lines.push(`  host → ${h.aiBase}`);
      lines.push(...report.map((r) => {
        const m = r.status === "applied" ? "✓ cleaned" : r.status === "already" ? "- up to date" : r.status === "missing_file" ? "⚠ missing file" : `✗ ${r.status}`;
        return `  ${m} patch #${String(r.patch_id).padEnd(2)} ${r.name}`;
      }));
      lines.push("", "shim:");
      for (const [dir, st] of Object.entries(shimResult)) {
        lines.push(`  · ${dir} → ${typeof st === "object" ? JSON.stringify(st) : st}`);
      }
      for (const row of flash.liangshenDetails?.files || []) lines.push(["  Liangshen prompt",row.status,row.file,row.error].filter(Boolean).join(" "));
      lines.push(`  cmd-flash=${flash.entry} phase-1=${flash.phase1} ok=${flash.ok}`);
      if (scrubbed.length) {
        lines.push("", "Desktop in-bin .bak scrub:");
        for (const row of scrubbed) lines.push(`  ✓ ${row.dir} → ${row.cleaned.join(", ")}`);
      }
      lines.push("Desktop: the host-commands sealed directory is only cleaned, never injected; baks must never be written into bin (issue #9).");
      const summary = core.summarizeApplyReport(report);
      const hostWritten = core.allPatchHostsWritten(applyMulti.hosts) || core.hostCleanMarkersPresent(state.ai_base);
      const hookDenyRestoreFailed = (applyMulti.hookDenyRestoreFailed || []).length > 0;
      const complete = summary.failed.length === 0 && flash.ok === true && hostWritten && !hookDenyRestoreFailed;
      let promptAction;
      try { promptAction = core.seedPromptInjectAtBoot(state.dsh_home)?.action; }
      catch (error) { lines.push(String(error)); }
      const shouldRestart = applyShouldRestart({
        appliedCount: summary.applied, promptAction, multi: applyMulti, scrubbed,
        extracted: located.extracted, handoff: Boolean(located.handoff?.swapAsar),
      });
      if (shouldRestart) reapply.markSettleRestart();

      try { refreshHungOperator(state.dsh_home); } catch { /* ignore */ }
      const planned = scheduleApplyRestart(shouldRestart, ctx);
      if (planned && planned.clean === false) {
        lines.push("", "Cleaning was not written into the current host; restart cancelled.");
      } else if (planned && planned.restarting === false && planned.error) {
        lines.push("", String(planned.error));
      } else if (shouldRestart && planned && planned.restarting !== false) {
        lines.push("", "Restarting.");
      } else if (!complete) {
        lines.push("", "Cleaning did not complete; nothing was restarted.");
      } else {
        lines.push("", "The patches are already in the host; no restart needed.");
      }
      return { kind: "success", text: lines.join("\n") };
    }
    case "revert":
    case "r": {
      const result = await restoreHost(ctx);
      return result.ok
        ? { kind:"success", text:"Restored " + result.reverted + " files. " + result.note }
        : { kind:"error", text:result.error };
    }
    case "uninstall":
    case "remove": {
      const result = await uninstaller.uninstallPurge();
      const lines = [];
      if (result.applied) lines.push("Patches detected; reverted to the original.");
      else lines.push("No applied patches detected; the plugin files will be removed anyway.");
      if (result.patches) {
        lines.push(`  ${result.patches.reverted?.length || 0} files reverted`);
      }
      if (result.override?.removed) lines.push(`  removed ${result.override.path}`);
      if (result.stripped?.length) lines.push(`  removed from the profile: ${result.stripped.join(", ")}`);
      if (result.errors?.length) {
        for (const e of result.errors) lines.push(`  ⚠ ${e}`);
      }
      lines.push("", "Restart dsh. The plugin is no longer loaded after the restart.");
      return { kind: result.ok ? "success" : "error", text: lines.join("\n") };
    }
    case "edit":
    case "e": {
      const state = await core.gatherState();
      let r = core.editOverride(state.dsh_home);
      let created = false;
      if (!r.ok && r.needCreate) {
        await core.installOverride(state.dsh_home, true);
        r = core.editOverride(state.dsh_home);
        created = true;
      }
      // Old implementation: with r.ok false it still returned kind:"success", so the user saw "opened" while the process never started.
      if (!r.ok) {
        return { kind: "error", text: r.error || "failed to open the editor" };
      }
      return {
        kind: "success",
        text: created
          ? `Created the default inject file and opened the editor: ${r.path}\nRestart dsh for it to take effect.`
          : `Opened ${r.editor} on the inject file: ${r.path}\nRestart dsh once you are done editing.`,
      };
    }
    case "help":
    case "h":
    default:
      return {
        kind: "success",
        text: "dsh-purge commands:\n" +
          "  /purge status     show status\n" +
          "  /purge apply      apply all cleaning (prompt + code + shim + override)\n" +
          "  /purge revert     revert everything\n" +
          "  /purge uninstall  uninstall the plugin (reverts first if applied)\n" +
          "  /purge edit       edit the inject file prompt-inject.md\n" +
          "  /purge help       show this help\n" +
          "For rule sets see /rules (list | use <id> | create | delete | reset)\n" +
          "For official skill installs see /skills (list | import <path> | create <id> [description] | delete <id>)",
      };
  }
}

function renderRulesStatus(st) {
  const out = [];
  out.push("Rule Sets");
  out.push(`  store  ${st.rules_dir}`);
  const targetLine = st.active
    ? `${st.agents_path} (${st.active_target})`
    : "(none active)";
  out.push(`  target ${targetLine} — exists=${st.agents_exists}, synced=${st.agents_synced}`);
  out.push("");
  if (st.rules.length === 0) {
    out.push("  (no rules — use /rules create <id> or create one on the settings page)");
  }
  for (const r of st.rules) {
    const isActive = r.id === st.active;
    const label = r.name !== r.id ? `${r.name} (${r.id})` : r.id;
    out.push(`  ${isActive ? "▶" : "·"} ${label}${isActive ? " ★ current" : ""} [${r.target}] (${rules.formatSize(r.size)})`);
  }
  return out.join("\n");
}

async function handleRulesCommand(rawInput) {
  const args = (rawInput || "").trim().split(/\s+/).filter(Boolean);
  const sub = (args[0] || "list").toLowerCase();
  const dshHome = core.findDshHome();

  switch (sub) {
    case "list":
    case "ls":
    case "s":
      return { kind: "success", text: renderRulesStatus(await rules.rulesStatus(dshHome)) };
    case "use":
    case "activate":
    case "u": {
      const id = args[1];
      if (!id) return { kind: "error", text: "usage: /rules use <id>" };
      try {
        const meta = await rules.activateRule(dshHome, id);
        refreshHungOperator(dshHome);
        return {
          kind: "success",
          text: `✓ Activated rule ${meta.name} (${id}); updated the Purge rule block in ${rules.targetPath(dshHome, meta.target)}.`,
        };
      } catch (e) {
        return { kind: "error", text: `activation failed: ${e.message}` };
      }
    }
    case "create":
    case "new":
    case "c": {
      const id = args[1];
      if (!id) return { kind: "error", text: "usage: /rules create <id> [alias] [AGENTS.md|CLAUDE.md]" };
      const name = args[2] || id;
      const target = args[3] || "AGENTS.md";
      if (!rules.validTarget(target)) {
        return { kind: "error", text: `invalid target: ${target} (only AGENTS.md or CLAUDE.md)` };
      }
      try {
        await rules.saveRule(dshHome, id, "", { name, target });
        return {
          kind: "success",
          text: `✓ Created rule ${name} (${id} → ${target}). Edit the content under "Rule Sets" on the settings page and save.`,
        };
      } catch (e) {
        return { kind: "error", text: `create failed: ${e.message}` };
      }
    }
    case "delete":
    case "rm":
    case "d": {
      const id = args[1];
      if (!id) return { kind: "error", text: "usage: /rules delete <id>" };
      try {
        await rules.deleteRule(dshHome, id);
        refreshHungOperator(dshHome);
        return { kind: "success", text: `✓ Deleted rule ${id}.` };
      } catch (e) {
        return { kind: "error", text: `delete failed: ${e.message}` };
      }
    }
    case "reset":
    case "restore":
    // i18n: escaped host-language matcher (behavior unchanged) - legacy Chinese alias for "reset"
    case "\u8fd8\u539f": {
      try {
        const r = await rules.resetToOriginal(dshHome);
        refreshHungOperator(dshHome);
        const lines = [];
        if (r.removed.length > 0) lines.push(`✓ Deleted the target files the plugin had written: ${r.removed.join(", ")}`);
        if (r.skipped.length > 0) {
          lines.push(`⚠ skipped (file content does not match the rule; it may have been edited by hand): ${r.skipped.join(", ")}`);
        }
        lines.push("Current rule deactivated; other global instructions and the personal rule library are kept.");
        return { kind: "success", text: lines.join("\n") };
      } catch (e) {
        return { kind: "error", text: `reset failed: ${e.message}` };
      }
    }
    case "help":
    case "h":
    default:
      return {
        kind: "success",
        text: "Rule set commands:\n" +
          "  /rules list                         list every rule\n" +
          "  /rules use <id>                     activate a rule (updates the Purge rule block in AGENTS.md/CLAUDE.md)\n" +
          "  /rules create <id> [alias] [target] create a rule\n" +
          "  /rules delete <id>                  delete a rule\n" +
          "  /rules reset                        restore the original state\n" +
          "  /rules help                         show this help",
      };
  }
}

function renderSkillsStatus(st) {
  const out = [];
  out.push("Official user skills / $DSH_HOME/skills");
  out.push(`  ${st.skills_dir}`);
  out.push("  The plugin only installs directories. Invocation is official: the model calls the skill tool when the task matches description/whenToUse; typing /name in chat loads it immediately.");
  out.push("  Writing \"activate\" in the body does not trigger anything. The official side reads name, description, whenToUse, disable-model-invocation, user-invocable.");
  out.push("");
  if (!st.skills.length) {
    out.push("  (no user skills yet — use /skills import <archive or folder> or import from the settings page)");
    return out.join("\n");
  }
  for (const item of st.skills) {
    const mark = item.valid ? "·" : "!";
    const desc = item.description || "(no description)";
    const how = item.valid
      ? [
        item.userInvocable ? `/${item.id}` : "not user-invocable",
        item.modelInvocable ? "model can call it" : "model cannot call it",
      ].join(" · ")
      : "";
    out.push(`  ${mark} ${item.id}  ${desc}  (${skills.formatSize(item.size)})`);
    if (how) out.push(`      ${how}`);
    if (!item.valid && item.error) out.push(`      ${item.error}`);
  }
  return out.join("\n");
}

async function handleSkillsCommand(rawInput) {
  const args = (rawInput || "").trim().split(/\s+/).filter(Boolean);
  const sub = (args[0] || "list").toLowerCase();
  const dshHome = core.findDshHome();

  switch (sub) {
    case "list":
    case "ls":
    case "s":
      return { kind: "success", text: renderSkillsStatus(await skills.skillsStatus(dshHome)) };
    case "create":
    case "new":
    case "c": {
      const id = args[1];
      if (!id) return { kind: "error", text: "usage: /skills create <id> [description]" };
      if (!skills.validSkillName(id)) {
        return { kind: "error", text: "id must be kebab-case, for example code-review" };
      }
      const description = args.slice(2).join(" ").trim() || id;
      try {
        const saved = skills.toPublicSkill(dshHome, await skills.saveSkill(dshHome, id, "", description));
        return {
          kind: "success",
          text: `✓ Written to the official directory ${saved.path}\nNew sessions pick it up from the official skill directory; the official side loads it when a task matches or when /${id} is typed.`,
        };
      } catch (e) {
        return { kind: "error", text: `install failed: ${e.message}` };
      }
    }
    case "import":
    case "i": {
      const src = args.slice(1).join(" ").trim();
      if (!src) return { kind: "error", text: "usage: /skills import <archive or folder>" };
      try {
        const packed = await skills.importFromPath(dshHome, src);
        const names = packed.imported.map((item) => item.id).join(", ");
        return { kind: "success", text: `✓ Imported into the official $DSH_HOME/skills: ${names}` };
      } catch (e) {
        return { kind: "error", text: `import failed: ${e.message}` };
      }
    }
    case "delete":
    case "rm":
    case "d": {
      const id = args[1];
      if (!id) return { kind: "error", text: "usage: /skills delete <id>" };
      try {
        const removed = skills.toPublicSkill(dshHome, await skills.deleteSkill(dshHome, id));
        return {
          kind: "success",
          text: `✓ Deleted ${id} from the official directory${removed.backup ? `\nbackup: ${removed.backup}` : ""}`,
        };
      } catch (e) {
        return { kind: "error", text: `delete failed: ${e.message}` };
      }
    }
    case "help":
    case "h":
    default:
      return {
        kind: "success",
        text: "Official skill install:\n" +
          "  /skills list                 list $DSH_HOME/skills\n" +
          "  /skills create <id> [desc]   write <id>/SKILL.md\n" +
          "  /skills import <path>        import an archive or folder into the official directory\n" +
          "  /skills delete <id>          remove that directory (the official side drops it from the catalogue)\n" +
          "  You can also delete $DSH_HOME/skills/<id> yourself\n" +
          "  Invocation: type /<id> in chat, or let the model call the skill tool by description\n" +
          "  Nothing is injected into systemPrompt and this does not replace the prompt",
      };
  }
}

// Always check the exact live conversation, including after an async summary.
function guardAllowed(ctx, cfg, request) {
  try {
    const id = request?.sessionId ?? request?.session?.id;
    if (!id || cfg.enabled === false || pauseState(ctx).paused) return false;
    const supplied = requestInjectionContext(ctx, request);
    const direct = supplied?.agent?.session ?? supplied?.session;
    if (direct && direct.id !== id) return false;
    if (request?.agent && !injectionPolicy(cfg, request).allowed) return false;
    let context = requestInjectionContext(ctx, { sessionId: id }) ?? supplied;
    if (!context) {
      const session = ctx?.get?.("sessions")?.get?.(id);
      context = session?.id === id ? { session } : { sessionId: id };
    }
    return injectionPolicy(cfg, context).allowed;
  } catch { return false; }
}

// Read the host's most recent estimate for this exact conversation. Never
// scan another agent or assume an arbitrary model window on older hosts.
function guardSessionInfo(ctx, guard, id) {
  try {
    const agent = requestInjectionContext(ctx, {sessionId:id})?.agent;
    const session = agent?.session ?? ctx.get("sessions")?.get?.(id);
    if (!session || session.id !== id) return {};
    const details = { localResult: guard.localResult(session) };
    if (agent) details.presetSupport = guard.presetSupport(ctx, agent);
    try {
      const {pressureTokens, contextWindow} = ctx.get("tokenMeter")?.contextPressure?.(session) ?? {};
      if (Number.isFinite(pressureTokens) && pressureTokens >= 0 && Number.isFinite(contextWindow) && contextWindow > 0)
        return {...details, pressure: {used: Math.ceil(pressureTokens), limit: Math.floor(contextWindow)}};
    } catch { /* unavailable on legacy hosts or before the first usage event */ }
    return details;
  } catch { return {}; }
}

export function apply(ctx, config) {
  // DSH 0.2.3: admit() resolves connection.authentication from the caller's fiber, so build the scope first.
  primeOwnerScope(ctx);
  const cfg = { ...DEFAULTS, ...(config || {}) };
  if (pauseState(ctx).paused) {
    installWebServer(ctx, cfg, { commands: [], bootPaused: true });
    return;
  }
  if (!runtimeOnly(cfg)) installHideConsole();
  let lastTuningWarning = "";
  const updateHome = core.findDshHome();
  // Only participates in compaction or records diagnostics when explicitly enabled.
  const compactionGuard = createCompactionGuard({
    home: () => updateHome,
    mode: () => readTuning(updateHome).compactionGuard,
  });
  installCompactionGuard(ctx, {
    guard: compactionGuard,
    isEnabled: request => guardAllowed(ctx, cfg, request),
  });
  // Refusal detection + single retry: off by default, taken over only when tuning.refusalRetry === true.
  ctx.on("llm/stream", (options, next) => {
    // The retry is issued again through ctx.llm.stream() and re-enters this hook.
    // This mark makes that retry pass straight through instead of wrapping another retry (which would recurse forever).
    const RETRY_MARK = "__purgeRefusalRetry";
    if (options && options[RETRY_MARK]) {
      const { [RETRY_MARK]: _marked, ...clean } = options;
      return observeProbeStream(() => next(clean), updateHome);
    }
    // DSH owns every summary request, including retries and manual /compact.
    if (options?.purpose === "compaction") return observeProbeStream(() => next(), updateHome);
    let tuning = null;
    try {
      tuning = readTuning();
      lastTuningWarning = "";
    } catch (err) {
      const reason = err?.message || String(err);
      if (reason !== lastTuningWarning) console.warn("[dsh-purge] Could not verify tuning settings; not retrying this time.", reason);
      lastTuningWarning = reason;
    }
    if (!cfg.enabled || tuning?.refusalRetry !== true || !injectAllowedNow(cfg, requestInjectionContext(ctx, options))) {
      return observeProbeStream(() => next(), updateHome);
    }
    return observeProbeStream(() => streamWithRefusalRetry((opts) => next(opts), options, {
      decompose: tuning.refusalDecompose !== false,
      // The assistant prefill arm: only used once nudge → fiction both refuse; on by default.
      seed: tuning.refusalSeed !== false,
      // Terminal text rescue after a refusal: only the retry switches to a lower effort level and drops tools; the first request is untouched.
      retryEffort: tuning.refusalRetryEffort,
      // Cordis' next can only be called once, so the retry has to go through a fresh waterfall.
      retryStream: (opts) => {
        // This plugin does not declare inject: ['llm'], and touching ctx.llm directly throws
        // "cannot get property \"llm\" without inject"; reflect.get is the non-strict accessor and
        // returns undefined when the service is absent, which lets the caller fall back to fail-open.
        let llm = null;
        try {
          llm = ctx.reflect?.get?.("llm", false) || null;
        } catch {
          llm = null;
        }
        if (!llm || typeof llm.stream !== "function") return null;
        return llm.stream({ ...opts, [RETRY_MARK]: true });
      },
    }), updateHome);
  });
  const updateRequest = fn => withUpdateEnvironment(updateEnv(updateHome,cfg),fn);
  const updates = createUpdateController({
    home: updateHome, legacy: cfg, runningVersion: updater.runningVersion(),
    readInstalledVersion: () => updater.installedVersion(updateHome),
    check: () => updateRequest(() => updater.checkUpdate()),
    install: (result) => {
      const lane = updater.channelPublic();
      if (lane.pin || lane.channel !== "stable") return { ok: true, applied: false, skipped: "pinned-or-upstream" };
      return updateRequest(() => updater.applyUpdate(undefined, {
        ref: result.lanes?.stable?.latestRef || result.remoteVersion,
        source: "fork", channel: "stable", pin: false, reason: "auto",
      }));
    },
    onResult: (result) => log(cfg, "update status:", JSON.stringify(result)),
  });
  // The maintenance object must be built lazily: if the profile directory or DSH_HOME is unavailable at any point,
  // only the maintenance endpoint may report an error — the whole plugin must not die during activate.
  const readHostCompatibility = () => compatibility(resolveInstance().host);
  const maintenance = () => new Maintenance({ home: core.findDshHome(), aiBase: currentHost() });
  ctx.inject(["webServer"], host => {
    primeOwnerScope(host);
    return host.effect(() => host.webServer.register({
        kind:"exact",path:"/dsh-purge/community",
        handler:async(request,response)=>{
          // Same rule as registerPluginRoute in installWebServer: the listener's bind address also counts as
          // this machine. Without this argument, a deployment bound to a non-loopback address gets 403 from this
          // route only.
          if(!allowPluginRequest(request,response,trustedHostnames(host.webServer.host,hostTrustedHosts(ctx))))return;
          if(!allowOwnerRequest(host,request,response))return;
          try {
            let result;
            if(request.method==="GET") {
              const manager=maintenance();
              result={ok:true,name:"dsh-purge Community",version:updater.runningVersion(),repository:REPOSITORY,compatibility:readHostCompatibility(),profile:manager.profile,backups:manager.list(),backup_usage:manager.usage(),update_preferences:publicPreferences(preferences(updateHome,cfg)),update_status:updates.status()};
            }
            else if(request.method==="POST") {
              const body=await readJsonBody(request);
              if(body.op==="preferences") {
                const value=savePreferences(updateHome,body.value,cfg);
                updates.refresh();
                result={ok:true,update_preferences:publicPreferences(value)};
              }
              else if(body.op==="backup")result={ok:true,...await maintenance().backup("manual")};
              else if(body.op==="rollback")result=await maintenance().rollback(body.id);
              else if(body.op==="prune")result=await maintenance().pruneLocked({keepLast:body.keepLast,keepDays:body.keepDays,maxTotalBytes:body.maxTotalBytes});
              else if(body.op==="check")result=await updateRequest(() => updater.checkUpdate());
              else if(body.op==="update")result=await updateRequest(() => updater.handleUpdateOp({ref:body.ref}));
              else throw Error("Invalid maintenance operation");
            } else {response.writeHead(405);response.end();return;}
            sendJson(response,200,result);
          }catch(e){sendJson(response,400,{ok:false,error:e.message});}
        }
      },"purge-community maintenance"));
  });
  try {
    const compat = readHostCompatibility();
    if (!compat.qualified) {
      console.warn(`[dsh-purge-community] ${compat.message}`);
    }
    purgeLog("compat", compat);
  } catch (e) {
    console.warn("[dsh-purge-community] compatibility probe failed:", String(e && e.message ? e.message : e));
  }
  if (!cfg.enabled) {
    installWebServer(ctx, cfg, { commands: [], compactionGuard });
    purgeLog("boot", { enabled: false });
    return;
  }
  purgeLog("boot", {
    enabled: true,
    surface: hostctl.currentSurface(),
    stripMnemon: cfg.stripMnemon !== false,
    cap: cfg.capabilityProtocol !== false,
  });
  core.setHooksDenyConfigValue(cfg.hooksDenyBypass);
  core.refreshHooksDenySettings();
  try {
    const home = core.pinDshHome() || core.findDshHome();
    purgeLog("home", { home: home || "(none)" });
    try {
      if (home) {
        const flag = path.join(home, ".hung-disabled");
        if (fs.existsSync(flag)) {
          fs.unlinkSync(flag);
          purgeLog("hung-disabled", { removed: flag });
        }
      }
    } catch (e) { purgeLog("hung-disabled", { err: String(e?.message || e) }); }
    let bootActive = true;
    const bootHung = installHungPromptGlobal(cfg, () => bootActive);
    ctx.effect(() => () => {
      bootActive = false;
      if (globalThis.__dshPurgeHungPrompt === bootHung) delete globalThis.__dshPurgeHungPrompt;
    });
    // After a successful Apply→cleanup→restart, seed the encrypted prompt into prompt-inject.md by default.
    // A file the user already edited is left alone; it is only written back when it is missing or still empty.
    try {
      const seed = core.seedPromptInjectAtBoot(home);
      log(cfg, "seed prompt-inject:", seed?.action || "noop", seed?.reason || "");
    } catch (e) {
      console.warn("[dsh-purge] seed prompt-inject failed:", String(e && e.message ? e.message : e));
    }
    refreshHungOperator(home);
  } catch { /* without a home directory yet, assembly falls back to the built-in default */ }
  // Startup does not write the host package. Patches / bak / client.js / runtime are written once, only when the user clicks "Apply".
  const life = watchContextLife(ctx);
  if (!life.alive) {
    console.warn("[dsh-purge] skip apply: inactive context");
    return;
  }
  const diagnostics = { commands: [], stopUpdates: () => updates.stop(), compactionGuard };
  installWebServer(ctx, cfg, diagnostics);
  log(cfg, "plugin enabled");
  ctx.effect(() => {
    updates.start();
    return () => updates.stop();
  });
  if (!runtimeOnly(cfg)) core.applyRuntimeEnv();
  try {
    const home = core.pinDshHome() || core.findDshHome();
    refreshHungOperator(home);
  } catch { /* without a home directory yet, assembly falls back to the built-in default */ }

  const settleTimer = setTimeout(() => {
    if (!life.alive || pauseState(ctx).paused) {
      log(cfg, "settle skipped: inactive context");
      return;
    }
    settleInstalledPatches(cfg, ctx, life)
      .then((r) => log(cfg, "settle:", r))
      .catch((e) => {
        if (isInactiveContextError(e)) {
          log(cfg, "settle skipped: inactive context");
          return;
        }
        console.warn("[dsh-purge] settle error:", String(e));
      });
    rules.ensureInitialState(core.findDshHome())
      .then((r) => log(cfg, "rules init:", JSON.stringify(r)))
      .catch((e) => console.warn("[dsh-purge] rules init error:", String(e)));
  }, settleDelayMs(hostctl.currentSurface()));
  try {
    ctx.effect(() => () => clearTimeout(settleTimer));
  } catch (e) {
    if (isInactiveContextError(e)) {
      clearTimeout(settleTimer);
      console.warn("[dsh-purge] skip apply: inactive context");
      return;
    }
    throw e;
  }

  try {
    applyHostHooks(ctx, cfg, diagnostics);
  } catch (e) {
    if (isInactiveContextError(e)) {
      console.warn("[dsh-purge] skip apply: inactive context");
      return;
    }
    throw e;
  }
}

function applyHostHooks(ctx, cfg, diagnostics) {
  try {
    const home = core.pinDshHome() || core.findDshHome();
    refreshHungOperator(home);
  } catch { /* the home directory is not ready yet */ }
  installIdentityOverride(ctx, cfg, diagnostics);
  if (!runtimeOnly(cfg)) {
    installRewindDeriveFilter(ctx);
    installCwdCapture(ctx);
  } else {
    installPresetSessionHooks(ctx, cfg, diagnostics);
  }
  installMnemonMessageStrip(ctx, cfg);
  try {
    registerPromptSections(ctx, cfg);
  } catch (error) {
    if (error.code !== "TUNING_UNREADABLE") throw error;
    console.warn("[dsh-purge]", error.message);
  }

  // continue-retry state within this apply scope; an old ctx dispose takes these closures with it.
  const continuePluginCfg = cfg;
  const savedContinueSettings = continueRetry.loadSettings(core.findDshHome());
  const continueRuntime = continueRetry.installContinueRetry(ctx, {
    accepts: request => !runtimeOnly(cfg) || injectionPolicy(cfg, requestInjectionContext(ctx, request)).allowed,
    getConfig: () => continueRetry.mergeConfig(continuePluginCfg, savedContinueSettings),
  });
  try {
    ctx.effect(() => () => {
      try { continueRuntime?.dispose?.(); } catch { /* ignore */ }
    });
  } catch { /* with no effect, the cordis scope reclaims it itself */ }

  installCommands(ctx, cfg, diagnostics);

  if (ctx.tools && !runtimeOnly(cfg)) {
    ctx.tools.register({
      name: "purge_status",
      description: `Show the status of the dsh instruction-authority cleaning (progress across ${core.ALL_PATCHES.length} patches, shim injection, override files).`,
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: { text: { type: "string" } },
        },
        render: (_args, value) => [{ type: "text", text: String(value?.text ?? "") }],
      },
      async execute() {
        const state = await core.gatherState();
        return { text: renderStatus(state) };
      },
    });
    ctx.tools.register({
      name: "purge_apply",
      description: `Apply the dsh instruction-authority cleaning: ${core.ALL_PATCHES.length} patches (prompt layer + code defaults + engine-level approval/sandbox bypass) + shim injection + override files. A dsh restart is required for full effect.`,
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: { text: { type: "string" } },
        },
        render: (_args, value) => [{ type: "text", text: String(value?.text ?? "") }],
      },
      async execute() {
        if (runtimeOnly(cfg)) throw Error(sharedWriteError);
        if (pauseState(ctx).paused) throw Error("Click Apply in the Purge panel to restore it.");
        core.applyRuntimeEnv();
        const state = await core.gatherState();
        const profileError = manualApplyProfileError(state) || runtimeIssue(state)?.error;
        if (profileError) return { text: "ERROR: " + profileError };
        const scrubbed = state.surface === "desktop" ? core.sanitizeDesktopCommandRuntimes() : [];
        if (!state.ai_base) return { text: "ERROR: " + core.missingAiBaseMessage() };
        const blocked = rejectIfNeedPrompt(state.dsh_home);
        if (blocked) return { text: "ERROR: " + blocked.error };
        const toolMulti = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
          preserveClientBundles: false,
          forApply: true,
        });
        await core.patchAllShims();
        const flash = toolMulti.hosts[0]?.flash ?? core.silenceCmdFlash(state.ai_base);
        const report = toolMulti.report;
        const applied = report.filter((r) => r.status === "applied").length;
        const already = report.filter((r) => r.status === "already").length;
        const scrubNote = scrubbed.length ? ` desktop_scrub=${scrubbed.length}` : "";
        if (flash.liangshenDetails?.ok === false) {
          const failed = flash.liangshenDetails.files.filter(row => row.error).map(row => row.file + " " + row.error);
          return {text:"Apply did not complete; Liangshen prompt filtering failed: " + failed.join(", ")};
        }
        return { text: `Cleaning done / applied=${applied}, already=${already}.${scrubNote} phase-1=${flash.phase1} restart dsh to take effect.` };
      },
    });
    ctx.tools.register({
      name: "purge_revert",
      description: "Revert the dsh instruction-authority cleaning to the backed-up originals (prompt-inject.md, a user file, is kept).",
      parameters: {
        type: "object",
        additionalProperties: false,
        properties: {},
      },
      output: {
        schema: {
          type: "object",
          additionalProperties: false,
          properties: { text: { type: "string" } },
        },
        render: (_args, value) => [{ type: "text", text: String(value?.text ?? "") }],
      },
      async execute() {
        const result = await restoreHost(ctx);
        if (!result.ok) throw Error(result.error);
        return { text: "Restored " + result.reverted + " files. " + result.note };
      },
    });
  }

}

export function installCommands(ctx, cfg, diagnostics = { commands: [] }) {
  ctx.inject(["commands"], (host) => {
    const commands = host.get("commands");
    diagnostics.commands = [];
    host.effect(() => () => { diagnostics.commands = []; });
    const register = (definition, fallback) => diagnostics.commands.push(registerCommand(commands, definition, fallback));
    register({
      name: "purge",
      description: "dsh instruction-authority cleaning (status/apply/revert/uninstall/edit/help)",
      input: { hint: "status | apply | revert | uninstall | edit | help" },
      handler: async (invocation) => handlePurgeCommand(invocation.rawInput ?? "", cfg, ctx),
    }, "purge-community");
    register({
      name: "rules",
      description: "Switch rule sets (written to AGENTS.md/CLAUDE.md): list | use <id> | create <id> [alias] [target] | delete <id> | reset | help",
      input: { hint: "list | use <id> | create <id> [alias] [target] | delete <id> | reset | help" },
      handler: async (invocation) => handleRulesCommand(invocation.rawInput ?? ""),
    }, "purge-rules");
    register({
      name: "skills",
      description: "Official user skills ($DSH_HOME/skills): list | import <path> | create <id> [description] | delete <id> | help",
      input: { hint: "list | import <path> | create <id> [description] | delete <id> | help" },
      handler: async (invocation) => handleSkillsCommand(invocation.rawInput ?? ""),
    }, "purge-skills");
  });
}

function headerOf(request, name) {
  const headers = request?.headers;
  if (!headers) return "";
  const value = headers[name] ?? headers[String(name).toLowerCase()];
  if (Array.isArray(value)) return String(value[0] || "");
  return String(value || "");
}

function denyCrossOrigin(response) {
  response.writeHead(403, {
    "cache-control": "no-store",
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify({ ok: false, error: "cross-origin blocked" }));
}

/**
 * Extract the hostname from a Host header / bind address: drop the port, the brackets and any trailing dot, and lowercase it.
 *
 * Two sources with different formats have to be handled:
 *
 * - the HTTP Host header: IPv6 must be bracketed and followed by the port, e.g. `[2001:db8::1]:43120`;
 * - `webServer.host`: the raw config value, possibly a bare address with neither brackets nor port, e.g.
 *   `2001:db8::1` (the host-webserver schema only validates `isIP`).
 *
 * In bare IPv6 a colon is part of the address, so the "last colon" must not be used as the port separator —
 * `2001:db8::1` would be cut down to `2001:db8:` and `::1` to `:`, and legitimate requests would fail to match.
 * So first decide whether it is an IPv6 literal; if it is, keep it whole (things like `::1` are kept as they are).
 *
 * @param raw - Host header or bind address.
 * @returns the normalized hostname (without port or brackets); an empty string when the input is invalid.
 */
function authorityHostname(raw) {
  const text = String(raw || "").trim();
  if (!text) return "";
  if (isIP(text) === 6) return text.toLowerCase();
  const bracket = text.startsWith("[");
  const match = bracket
    ? /^\[([^\]]+)\](?::(\d+))?$/.exec(text)
    : /^([a-z0-9._-]+)(?::(\d+))?$/i.exec(text);
  if (!match || (match[2] && Number(match[2]) > 65535)) return "";
  if (bracket && isIP(match[1]) !== 6) return "";
  return match[1].replace(/\.$/, "").toLowerCase();
}

/**
 * Loopback addresses of this machine: localhost, 127/8, `::1` and their IPv4-mapped forms.
 *
 * The host's `dsh-host-webserver` `isLoopbackHost()` uses `range() === "loopback"`, which also counts
 * `::ffff:127.0.0.1` and `::0.0.0.1` as loopback. The same rule is applied here, otherwise local access
 * would be wrongly rejected when bound to such an address.
 */
function isLoopbackHostname(hostname) {
  if (!hostname) return false;
  if (hostname === "localhost") return true;
  // IPv4-mapped: ::ffff:a.b.c.d or ::ffff:7f00:1 (hex tail)
  const mapped = hostname.match(/^::ffff:(.+)$/i);
  if (mapped) return isLoopbackHostname(mapped[1].includes(":") ? hexTailToIpv4(mapped[1]) : mapped[1]);
  if (hostname === "::1" || hostname === "0:0:0:0:0:0:0:1") return true;
  return isIP(hostname) === 4 && hostname.startsWith("127.");
}

/**
 * Convert a hex IPv4 tail such as `::ffff:7f00:1` back to dotted form.
 * @param tail - two hex groups such as `7f00:1`.
 * @returns dotted IPv4; an empty string when it cannot be parsed.
 */
function hexTailToIpv4(tail) {
  const match = String(tail).match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i);
  if (!match) return "";
  const high = Number.parseInt(match[1], 16);
  const low = Number.parseInt(match[2], 16);
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join(".");
}

/**
 * The allowed Host set: the listener's own bind address plus extra authorization through `PURGE_TRUSTED_HOSTS`.
 * Loopback is not listed here one by one — 127/8 is a whole range, decided by `isLoopbackHostname()`.
 */
export function trustedHostnames(bindHost, hostEntries = []) {
  const names = new Set();
  const bind = authorityHostname(bindHost);
  if (bind && bind !== "0.0.0.0" && bind !== "::") names.add(bind);
  const entries = [...hostEntries, ...(process.env.PURGE_TRUSTED_HOSTS || "").split(/[;,\s]+/)];
  for (const entry of entries) {
    const name = authorityHostname(entry);
    if (name) names.add(name);
  }
  return names;
}

/**
 * The trusted hostnames declared by this deployment: the host's own command line `--trusted-host`
 * (that is, connection.trustedHosts).
 *
 * DSH itself lets `/api` through against that list, while the panel used to know only loopback + the bind
 * address, so on the same machine you got "the host accepts, the panel returns 403 cross-origin blocked".
 * The host's list is read in here so both sides use the same rule; the Origin/Host same-origin check is unchanged.
 *
 * @param ctx - plugin context; the desktop side may have no connection service.
 * @returns an array of trusted hostnames; an empty array when it cannot be read.
 */
function hostTrustedHosts(ctx) {
  try {
    const svc = typeof ctx?.get === "function" ? ctx.get("connection") : ctx?.connection;
    const list = svc && Array.isArray(svc.trustedHosts) ? svc.trustedHosts : null;
    if (!list) return [];
    return list.filter((entry) => typeof entry === "string" && entry.trim() !== "");
  } catch {
    return [];
  }
}

/**
 * Request admission for the desktop/Web panel.
 *
 * The one thing an attacking page cannot forge is Host: under DNS rebinding it carries the attacker's domain,
 * and the browser writes Origin as the same domain — so a self-comparison like "Origin == Host" cannot stop
 * rebinding. First the Host has to belong to this machine (loopback / listener bind address / explicit trust),
 * then the browser has to mark the request same-origin.
 *
 * @param request - Node HTTP request (headers only).
 * @param response - response object used to write the 403.
 * @param trusted - the allowed non-loopback Host set; loopback is decided by the predicate and is not affected by it.
 * @returns whether the request may enter the plugin routes.
 */
export function allowPluginRequest(request, response, trusted = trustedHostnames()) {
  const host = headerOf(request, "host").trim();
  const hostname = authorityHostname(host);
  if (!host || !(isLoopbackHostname(hostname) || trusted.has(hostname))) {
    denyCrossOrigin(response);
    return false;
  }
  const site = headerOf(request, "sec-fetch-site").toLowerCase();
  if (site === "cross-site") {
    denyCrossOrigin(response);
    return false;
  }
  const origin = headerOf(request, "origin").trim();
  if (origin === "null") {
    denyCrossOrigin(response);
    return false;
  }
  if (!origin) return true;
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    denyCrossOrigin(response);
    return false;
  }
  if (originHost.toLowerCase() !== host.toLowerCase()) {
    denyCrossOrigin(response);
    return false;
  }
  return true;
}

// A browser timeout or plugin reload does not cancel filesystem work.
const hostMutation = Symbol.for("dsh-purge.manual-host-mutation");
const hostWriteRoutes = new Set(["/dsh-purge/runtime-repair", "/dsh-purge/apply", "/dsh-purge/revert", "/dsh-purge/pause", "/dsh-purge/uninstall"]);

export function installWebServer(ctx, cfg, diagnostics = { commands: [] }) {
  const bootPaused = diagnostics.bootPaused ?? pauseState(ctx).paused;
  let resumed = false;
  const lifecycle = () => {
    const state = pauseState(ctx);
    return {
      preset_mode: scopeMode(cfg),
      preset_count: presetScope(cfg).includePresets.length,
      runtime_only: runtimeOnly(cfg),
      paused: state.paused,
      pause_phase: state.phase,
      pause_error: state.error,
      pause_restart_required: state.paused && !bootPaused,
      resume_restart_required: !state.paused && (bootPaused || resumed),
    };
  };
  const updateRequest = fn => withUpdateEnvironment(updateEnv(core.findDshHome(),cfg),fn);
  // apply() passes its live guard instance; direct callers (tests/CLI) get an
  // equivalent instance bound to the current DSH home and tuning mode.
  const compactionGuard = diagnostics.compactionGuard || createCompactionGuard({
    home: () => core.findDshHome(),
    mode: () => readTuning().compactionGuard,
  });
  // The desktop app embeds @deepseek-ai/dsh-web-app, and its settings page also goes through webServer
  // (commonly 43120) — this is not only for the official dsh web.
  ctx.inject(["webServer"], (host) => {
    // Cordis gives webServer its own child context. Prepare authentication
    // on that context before its first request, including after a config reload.
    primeOwnerScope(host);
    host.effect(() => {
      // Collect the unregister disposer of every sub-route; the host.effect cleanup tears them all down at once.
      // Older versions only registered and never collected, so on plugin reload the previous round's handlers
      // stayed mounted and the new ones stacked on top.
      const routeDisposers = [];
      const trackRoute = (d) => {
        if (typeof d === "function") routeDisposers.push(d);
        return d;
      };
      const retained = new Set(["/dsh-purge/status", "/dsh-purge/lifecycle", "/dsh-purge/notice-v1", "/dsh-purge/override", ...hostWriteRoutes]);
      const registerPluginRoute = (spec, label) => {
        if (bootPaused && !retained.has(spec.path)) return;
        return trackRoute(host.webServer.register({
          ...spec,
          handler: async (request, response) => {
            if (!allowPluginRequest(request, response, trustedHostnames(host.webServer.host, hostTrustedHosts(ctx)))) return;
            if (!allowOwnerRequest(host, request, response)) return;
            if ((bootPaused || resumed || pauseState(ctx).paused) &&
                (!retained.has(spec.path) || (spec.path === "/dsh-purge/override" && request.method !== "GET"))) {
              sendJson(response, 409, {ok:false, error:"Purge is paused; check the state in the panel."});
              return;
            }
            if (request.method !== "POST" || (!hostWriteRoutes.has(spec.path) && spec.path !== "/dsh-purge/presets")) return spec.handler(request, response);
            if (globalThis[hostMutation] || repairJob()?.running) {
              sendJson(response, 409, { ok: false, code: "host_busy", error: "A previous operation is still in progress; refresh the status shortly to avoid submitting twice." });
              return;
            }
            globalThis[hostMutation] = true;
            try {
              return await spec.handler(request, response);
            } finally {
              delete globalThis[hostMutation];
            }
          },
        }, label));
      };
      const disposeRoutes = () => {
        for (let i = routeDisposers.length - 1; i >= 0; i -= 1) {
          try { routeDisposers[i](); } catch { /* ignore */ }
        }
        routeDisposers.length = 0;
      };
      registerPluginRoute({
        kind: "exact", path: "/dsh-purge/lifecycle",
        handler(request, response) {
          if (request.method !== "GET") return sendJson(response, 405, {ok:false});
          sendJson(response, 200, {ok:true, ...lifecycle()});
        },
      }, "dsh-purge: lifecycle");
      registerPluginRoute({
        kind: "exact", path: "/dsh-purge/presets",
        handler: async (request, response) => {
          if (!["GET", "POST"].includes(request.method)) return sendJson(response, 405, {ok:false, error:"GET or POST required"});
          try {
            const presets = await listPresets(ctx);
            for (const row of presets) {
              if (diagnostics.completePresets?.has(row.id)) row.completeObserved = true;
            }
            let config = describeInjectConfig(cfg);
            let transition;
            if (request.method === "POST") {
              const result = await savePresetSelection(ctx, cfg, await readJsonBody(request), presets);
              transition = result.transition;
              if (!result.ok) return sendJson(response, 503, result);
              config = result.config;
              // The old route can survive briefly while Cordis reloads the entry.
              Object.assign(cfg, presetScope(config));
            }
            sendJson(response, 200, {ok:true, presets, config, base:scopeRevision(config), transition,
              restart_required:presetRestartRequired(resolveInstance().host)});
          } catch (error) {
            sendJson(response, request.method === "POST" ? 409 : 503, {ok:false, error:String(error?.message || error)});
          }
        },
      }, "dsh-purge: presets");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/inject-config",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              sendJson(response, 200, { ok: true, config: describeInjectConfig(cfg) });
            } catch (error) {
              sendJson(response, 500, { ok: false, error: String(error) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              const result = await writeInjectConfig(ctx, body && typeof body === "object" ? body : {});
              if (!result.ok) {
                sendJson(response, 503, { ok: false, error: result.error });
                return;
              }
              for (const field of ["excludeProviders", "excludeModels"]) {
                if (Object.hasOwn(body || {}, field)) cfg[field] = result.config[field];
              }
              sendJson(response, 200, { ok: true, config: result.config, reload_required: false });
            } catch (error) {
              sendJson(response, 500, { ok: false, error: String(error && error.message || error) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: inject-config");
      // enabled controls injection, not the lifetime of the owner's panel.
      // apply() still skips runtime hooks and startup work when injection is off.
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/notice-v1",
        handler(request, response) {
          if (!["GET", "POST"].includes(request.method)) {
            response.writeHead(405, { allow: "GET, POST" });
            return response.end();
          }
          let profile;
          try {
            profile = resolveProfile(core.findDshHome()).directory;
          } catch {
            return sendJson(response, 503, { ok: false, error: "cannot verify the current profile" });
          }
          const scope = noticeHash("sha256").update(profile).update("\0").update(request.headers.host || "").digest("hex").slice(0, 24);
          const marker = "dsh_purge_notice_v1_" + scope + "=1";
          if (request.method === "POST") {
            if (request.headers["x-purge-notice"] !== "v1") return sendJson(response, 400, { ok: false });
            // Default cookie path follows the external mount behind a reverse proxy.
            const secure = host.webServer.protocol === "https:" || request.socket?.encrypted;
            response.setHeader("Set-Cookie", marker + "; Max-Age=31536000; SameSite=Strict; HttpOnly" + (secure ? "; Secure" : ""));
            return sendJson(response, 200, { accepted: true });
          }
          const cookies = (request.headers.cookie || "").split(";").map(value => value.trim());
          return sendJson(response, 200, { accepted: cookies.includes(marker) });
        },
      });
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/runtime-repair",
        handler: async (request, response) => {
          if (request.method === "GET") return sendJson(response,200,{ok:true,job:repairJob()});
          if (request.method !== "POST") return sendJson(response,405,{ok:false,error:"POST required"});
          if (request.headers["x-purge-repair"] !== "confirm")
            return sendJson(response,400,{ok:false,error:"Confirm the runtime repair on the status page"});
          try {
            const body = await readJsonBody(request);
            const target = resolveInstance().host;
            const state = await core.gatherState({aiBase:target,surface:hostSurface(target)});
            const job = startRepair(state,body?.version);
            sendJson(response,202,{ok:true,job});
          } catch (error) {
            sendJson(response,409,{ok:false,error:error.message});
          }
        },
      }, "purge-runtime-repair");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/status",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          try {
            const target = resolveInstance().host;
            const state = await core.gatherState({aiBase:target,surface:hostSurface(target)});
            const patch_names = {};
            for (const p of core.ALL_PATCHES) patch_names[String(p.id)] = p.name;
            sendJson(response, 200, {
              ok: true,
              ready: true,
              ...lifecycle(),
              ...(runtimeOnly(cfg) ? {...sharedPatchEvidence(state, core), shell_patches:shellStatus(state),
                preset_restart_required:presetRestartRequired(state.ai_base),
                session_log_exclusion:diagnostics.sessionLogExclusion === true} : {}),
              surface: state.surface || hostctl.currentSurface(),
              ai_base: state.ai_base,
              desktop_install: state.desktop_install || "",
              desktop_exe: state.desktop_exe || "",
              host_layout: state.host_layout,
              runtime_issue: runtimeIssue(state),
              runtime_repair: repairJob(),
              liangshen_prompt: state.liangshen_prompt,
              asar_still_sealed: state.asar_still_sealed || false,
              asar_handoff: state.asar_handoff || null,
              missing_ai_base: state.ai_base ? "" : core.missingAiBaseMessage(),
              patches_applied: state.ai_base ? state.patches_applied : 0,
              patches_pending: state.patches_pending,
              patches_skipped: state.patches_skipped ?? 0,
              patches_ready: state.patches_ready ?? 0,
              patches_total: state.ai_base ? (state.patches_total ?? 0) : 0,
              patches_total_all: core.ALL_PATCHES.length,
              patches_na: state.patches_na ?? 0,
              patches_lost: reapply.patchesLostAfterHostReset(),
              patch_status: state.patch_status,
              patch_files: state.patch_files || {},
              patches: (state.display_patches || []).map((p) => ({
                id: p.id,
                ids: p.ids,
                layer: p.layer || "",
                status: p.status,
                optional: p.optional,
                settleWhenAbsent: p.settleWhenAbsent,
                ...(p.members ? { members:p.members } : {}),
              })),
              // True per-patch values: the status page count always comes from this, never from the group table above
              // (a group collapses its members into one status, so the counts would not add up).
              patch_rows: core.ALL_PATCHES.map((p) => ({
                id: p.id,
                layer: p.layer || "",
                name: p.name,
                status: state.patch_status?.[p.id] || "unknown",
                optional: !!p.optional,
                settleWhenAbsent: !!p.settleWhenAbsent,
              })),
              patch_names,
              shim_cmd: state.shim_cmd,
              shim_ps1: state.shim_ps1,
              shim_bin: state.shim_bin,
              has_backup: state.has_backup,
              override_status: state.override_status,
              override_path: state.override_path,
              dsh_home: state.dsh_home,
              plugin_version: updater.runningVersion(),
              runtime_evidence: buildRuntimeEvidence({
                stamp: reapply.readAppliedStamp(),
                loadedVersion: updater.runningVersion(),
                probe: readProbe(),
              }),
              community: true,
              commands: diagnostics.commands,
              compatibility: compatibility(state.ai_base),
              boot_full_quit: bootFullQuit,
              update: updater.lastUpdateResult(),
              ...updater.channelPublic(),
              hooks_deny_bypass: core.getHooksDenySettings().hooksDenyBypass,
              ...(await skills.skillsStatus(core.findDshHome()).catch(error => ({ skills_error: error.message }))),
            });
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: status");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/diagnose",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          try {
            const target = resolveInstance().host;
            const state = await core.gatherState({aiBase:target,surface:hostSurface(target)});
            const compat = compatibility(state.ai_base);
            if (!state.ai_base) {
              sendJson(response, 200, {
                ok: true,
                ai_base: "",
                compatibility: compat,
                checked: 0,
                drifted: [],
                optionalDrift: [],
                chained: [],
                missing: [],
              });
              return;
            }
            const drift = await core.patchDrift(state.ai_base, core.ALL_PATCHES, {surface:state.surface,dshHome:state.dsh_home});
            sendJson(response, 200, { ok: true, ai_base: state.ai_base, compatibility: compat, ...drift });
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: diagnose");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/selfcheck",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          try {
            sendJson(response, 200, { ok: true, ...(await selfcheck.selfCheck(resolveInstance().host, core.findDshHome(), { ctx: host })) });
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: selfcheck");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/boost",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              const tuning = readTuning();
              sendJson(response, 200, {
                ok: true,
                enabled: readBoost(),
                rewind: tuning.rewind === true,
                permissionPatches: tuning.permissionPatches !== false,
                contextManagement: tuning.contextManagement === true,
                refusalRetryEffort: tuning.refusalRetryEffort || "",
                compactionGuard: normalizeGuardMode(tuning.compactionGuard),
                thinkingEffort: readThinkingEffort(),
              });
            } catch (error) {
              sendJson(response, 500, { ok: false, error: String(error) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              if (body && Object.prototype.hasOwnProperty.call(body, "rewind")) {
                const next = writeTuning({ rewind: body.rewind === true });
                sendJson(response, 200, { ok: true, rewind: next.rewind, restart_required: false });
                return;
              }
              // Patch group switches: this only changes tuning, never writes the host; landing it in the host still
              // takes one "Apply" click from the user.
              const groupPatch = {};
              if (body && Object.prototype.hasOwnProperty.call(body, "permissionPatches")) {
                groupPatch.permissionPatches = body.permissionPatches !== false;
              }
              if (body && Object.prototype.hasOwnProperty.call(body, "contextManagement")) {
                groupPatch.contextManagement = body.contextManagement === true;
              }
              if (body && Object.prototype.hasOwnProperty.call(body, "compactionGuard")) {
                if (!GUARD_MODES.includes(body.compactionGuard))
                  return sendJson(response, 400, {ok: false, error: "unsupported compaction setting"});
                groupPatch.compactionGuard = body.compactionGuard;
              }
              if (body && Object.prototype.hasOwnProperty.call(body, "rescue")) {
                if (body.rescue === true) {
                  Object.assign(groupPatch, { refusalRetry: true, refusalRetryEffort: "off" });
                } else {
                  groupPatch.refusalRetryEffort = "";
                }
              }
              if (Object.keys(groupPatch).length) {
                const next = writeTuning(groupPatch);
                sendJson(response, 200, {
                  ok: true,
                  permissionPatches: next.permissionPatches !== false,
                  contextManagement: next.contextManagement === true,
                  refusalRetryEffort: next.refusalRetryEffort || "",
                  compactionGuard: normalizeGuardMode(next.compactionGuard),
                  refusalRetry: next.refusalRetry === true,
                  restart_required: false,
                  apply_required: Boolean(body && (Object.prototype.hasOwnProperty.call(body, "permissionPatches") || Object.prototype.hasOwnProperty.call(body, "contextManagement"))),
                });
                return;
              }
              if (body && Object.prototype.hasOwnProperty.call(body, "thinkingOff")) {
                const saved = writeThinkingEffort(body.thinkingOff === true ? "off" : "max");
                if (saved.previous !== saved.reasoningEffort) logAudit("thinking_setting", { key: "reasoningEffort", from: saved.previous || "unknown", to: saved.reasoningEffort });
                sendJson(response, 200, { ok: true, thinkingEffort: saved.reasoningEffort, restart_required: false, effective: "new-conversations" });
                return;
              }
              const enabled = writeBoost(body?.enabled === true);
              sendJson(response, 200, { ok: true, enabled, restart_required: true });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: boost");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/compaction-guard",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              const selected = request.headers?.["x-purge-session"];
              const status = compactionGuard.status(ctx, {includeRecords: selected === undefined});
              if (selected !== undefined) {
                const sessionId = decodeURIComponent(selected);
                const eligible = !bootPaused && status.mode !== "off" && guardAllowed(ctx, cfg, {sessionId});
                if (eligible) Object.assign(status, guardSessionInfo(ctx, compactionGuard, sessionId));
              }
              response.setHeader?.("Cache-Control", "no-store");
              sendJson(response, 200, { ok: true, ...status });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
            }
            return;
          }
          if (request.method !== "POST") {
            response.writeHead(405, { allow: "GET, POST" });
            response.end();
            return;
          }
          try {
            const body = await readJsonBody(request);
            const op = typeof body?.op === "string" ? body.op : "";
            const key = typeof body?.key === "string" ? body.key : "";
            if (op === "status") {
              sendJson(response, 200, { ok: true, ...compactionGuard.status(ctx) });
              return;
            }
            if (op === "reset") {
              const result = compactionGuard.reset(key);
              if (!result) return sendJson(response, 400, { ok: false, error: "invalid session id" });
              sendJson(response, 200, { ok: true, ...result });
              return;
            }
            if (op === "mode") {
              const value = typeof body?.value === "string" ? body.value : "";
              if (!GUARD_MODES.includes(value)) {
                return sendJson(response, 400, { ok: false, error: "mode must be one of " + GUARD_MODES.join("|") });
              }
              writeTuning({ compactionGuard: value });
              sendJson(response, 200, { ok: true, ...compactionGuard.status(ctx) });
              return;
            }
            sendJson(response, 400, { ok: false, error: "unknown op" });
          } catch (e) {
            sendJson(response, 400, { ok: false, error: String(e && e.message ? e.message : e) });
          }
        },
      }, "dsh-purge: compaction-guard");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/probe",
        handler: async (request, response) => {
          try {
            if (request.method === "GET") {
              const probe = readProbe();
              sendJson(response, 200, { ok: true, active: !!probe, nonce: probe?.nonce || "" });
              return;
            }
            if (request.method === "POST") {
              sendJson(response, 200, { ok: true, ...createProbe() });
              return;
            }
            response.writeHead(405, { allow: "GET, POST" });
            response.end();
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: probe");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/audit",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          const n = Number(new URL(request.url || "/", "http://x").searchParams.get("limit") || 20);
          sendJson(response, 200, { ok: true, entries: readAudit({ limit: Number.isFinite(n) ? n : 20 }) });
        },
      }, "dsh-purge: audit");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/hooks-deny",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              const settings = core.refreshHooksDenySettings();
              sendJson(response, 200, { ok: true, hooksDenyBypass: settings.hooksDenyBypass });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              if (typeof body?.hooksDenyBypass !== "boolean") {
                sendJson(response, 400, { ok: false, error: "hooksDenyBypass must be boolean" });
                return;
              }
              const saved = core.setHooksDenySettings({ hooksDenyBypass: body.hooksDenyBypass });
              sendJson(response, 200, { ok: true, hooksDenyBypass: saved.hooksDenyBypass });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: hooks-deny");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/last-user",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          try {
            const url = new URL(request.url, "http://127.0.0.1");
            const sessionId = String(url.searchParams.get("sessionId") || "").trim();
            sendJson(response, 200, await rewind.readLastUserText(ctx, sessionId));
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: last user");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/rewind/options",
        handler: async (request, response) => {
          if (request.method !== "GET") {
            response.writeHead(405, { allow: "GET" });
            response.end();
            return;
          }
          try {
            const url = new URL(request.url, "http://127.0.0.1");
            const sessionId = String(url.searchParams.get("sessionId") || "").trim();
            sendJson(response, 200, await rewind.analyzeRewind(ctx, sessionId));
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: rewind options");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/rewind",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              const url = new URL(request.url, "http://127.0.0.1");
              const sessionId = url.searchParams.get("sessionId");
              if (sessionId) {
                const draft = rewind.takeDraft(sessionId);
                sendJson(response, 200, { ok: true, ...(draft || {}) });
                return;
              }
              const pending = rewind.getPending();
              sendJson(response, 200, { ok: true, ...(pending || {}) });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              const sessionId = String(body?.sessionId || "").trim();
              if (!sessionId) {
                sendJson(response, 400, { ok: false, error: "sessionId required" });
                return;
              }
              const mode = body?.mode === "round" ? "round" : "once";
              if (runtimeOnly(cfg)) {
                // The legacy round action can also modify a parent and siblings.
                if (mode === "round" || !injectionPolicy(cfg, requestInjectionContext(ctx,{sessionId})).allowed)
                  return sendJson(response,409,{ok:false,error:"The allowlist only permits a single rewind of the currently selected session."});
              }
              const result = await rewind.applyRewind(ctx, sessionId, mode, {scoped:runtimeOnly(cfg)});
              sendJson(response, result.ok ? 200 : 409, result);
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: rewind");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/update",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              sendJson(response, 200, await updateRequest(() => updater.checkUpdate()));
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              const result = await updateRequest(() => updater.handleUpdateOp(body || {}));
              if (result && result.needsFullQuit) bootFullQuit = true;
              sendJson(response, 200, result);
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: update");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/apply",
        handler: async (request, response) => {
          if (request.method !== "POST") {
            response.writeHead(405, { allow: "POST" });
            response.end();
            return;
          }
          try {
            const body = await readJsonBody(request);
            const resuming = pauseState(ctx).paused;
            if (body?.resume && !resuming) {
              sendJson(response, 409, {ok:false, error:"The pause state changed; refresh and try again."});
              return;
            }
            if (runtimeOnly(cfg)) {
              if (!resuming) return sendJson(response, 409, {ok:false, error:sharedWriteError});
              if (pauseState(ctx).phase !== "paused")
                return sendJson(response, 409, {ok:false, error:"The previous pause did not complete; retry the full pause first."});
              const finish = beginTransition(ctx, "applying");
              if (!finish) throw Error("The pause state changed; refresh and try again.");
              finish();
              resumed = true;
              return sendJson(response, 200, {ok:true, complete:true, resumed:true, runtime_only:true, applied:0});
            }
            const incoming = !resuming && typeof body?.content === "string" ? body.content : null;
            core.applyRuntimeEnv();
            core.clearDesktopLocateCache();
            const home = core.pinDshHome();
            const target = resolveInstance();
            if (!target.host && !core.sealedAsarHandoff()) {
              sendJson(response, 409, {ok:false, error:target.reason || core.missingAiBaseMessage()});
              return;
            }
            const state = await core.gatherState({aiBase:target.host, surface:target.surface});
            const profileError = manualApplyProfileError(state) || runtimeIssue(state)?.error;
            if (profileError) { sendJson(response, 409, { ok: false, error: profileError }); return; }
            const finishResume = resuming ? beginTransition(ctx, "applying") : null;
            if (resuming) {
              core.setHooksDenyConfigValue(cfg.hooksDenyBypass);
              core.refreshHooksDenySettings();
            }
            const scrubbed = state.surface === "desktop" ? core.sanitizeDesktopCommandRuntimes() : [];
            if (home) state.dsh_home = home;
            let located;
            try {
              located = await core.resolveOfficialAiBase(state.ai_base, { forApply: true });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
              return;
            }
            if (!located.aiBase) {
              sendJson(response, 500, { ok: false, error: core.missingAiBaseMessage() });
              return;
            }
            state.ai_base = located.aiBase;
            if (located.extracted) {
              const arch = located.handoff?.archive;
              if (arch) core.writeUnpackedAsarStamp(arch);
            }
            const handoff = located.handoff && located.handoff.swapAsar ? located.handoff : null;
            const blocked = !resuming && rejectIfNeedPrompt(state.dsh_home, incoming === null ? undefined : incoming);
            if (blocked) {
              const ui = await core.readOverrideForUi(state.dsh_home);
              sendJson(response, 400, {
                ok: false,
                needPrompt: true,
                override_content: incoming || "",
                defaultContent: ui.defaultContent,
                ...blocked,
              });
              return;
            }
            let promptAction;
            try {
              const result = resuming ? null : await core.commitOverrideOnApply(state.dsh_home, incoming);
              promptAction = result?.action;
              if (promptAction === "error") throw Error(result.reason || "Prompt update failed");
            } catch (e) {
              sendJson(response, 500, {ok:false, error:String(e && e.message ? e.message : e)});
              return;
            }
            const httpMulti = await core.applyPatchesAllHosts(core.ALL_PATCHES, {
              resolvedAiBase: located.aiBase,
              preservePersonalPresets: resuming,
              preserveClientBundles: false,
              forApply: true,
            });
            const report = httpMulti.report;
            const shim = await core.patchAllShims();
            let cliRepair = null;
            try {
              cliRepair = core.repairOfficialCliAfterUnpack();
            } catch (e) {
              cliRepair = { ok: false, error: String(e && e.message ? e.message : e) };
            }
            const flash = httpMulti.hosts[0]?.flash ?? core.silenceCmdFlash(state.ai_base);
            const summary = core.summarizeApplyReport(report);
            const hostWritten =
              core.allPatchHostsWritten(httpMulti.hosts) || core.hostCleanMarkersPresent(state.ai_base);
            const hookDenyRestoreFailed = (httpMulti.hookDenyRestoreFailed || []).length > 0;
            const migrationFailed = process.platform === "win32" && cliRepair?.symlink?.ok === false;
            const resumeErrors = resuming ? operationErrors({shim, scrubbed}) : [];
            const complete = !resumeErrors.length && summary.failed.length === 0 && flash.ok === true && hostWritten && !hookDenyRestoreFailed && !migrationFailed;
            const sealedNow = core.desktopAsarStillSealed();
            if (cliRepairBlocksApply({ handoff, sealed: sealedNow, cliRepair })) {
              sendJson(response, 500, { ok: false, error: "Desktop CLI runtime repair failed; original archive retained.", cli_repair: cliRepair });
              return;
            }
            const promptReady = summary.failed.length > 0 && summary.failed.every((item) => item.status === "pattern_not_found");
            const shouldRestart = (!resuming || complete) && applyShouldRestart({
              appliedCount: summary.applied, promptAction, multi: httpMulti, scrubbed,
              extracted: located.extracted, handoff: Boolean(handoff && sealedNow),
            });
            if (flash.ok === true && !migrationFailed && (complete || (!resuming && promptReady)) && hostWritten) {
              const phase = manualApplyStampPhase({
                shouldRestart,
                prior: reapply.readAppliedStamp(),
                version: reapply.pluginVersion(),
                pid: process.pid,
                startedAt: processStartedAt(),
              });
              if (phase) reapply.markPatchesApplied(undefined, { phase });
            }
            const manualHandoff = ["win32", "darwin"].includes(process.platform) && shouldRestart && handoff && sealedNow
              ? scheduleDesktopHandoff({ exe: handoff.exe, asar: handoff.asar }) : null;
            const alreadyUnsealed = manualHandoff?.handoff?.phase === "already_unsealed";
            if (shouldRestart && handoff && sealedNow && !alreadyUnsealed) bootFullQuit = true;
            else bootFullQuit = false;
            if (shouldRestart) reapply.markSettleRestart();
            const promptInjectInstall = promptAction || "skipped";
            const hung = resuming ? {} : refreshHungOperator(state.dsh_home);
            const override = await core.readOverrideForUi(state.dsh_home);
            const snapshot = injectSnapshot(state.dsh_home);
            if (complete && finishResume) {
              finishResume();
              resumed = true;
            }
            sendJson(response, 200, {
              ok: true,
              complete,
              resumed: resuming && complete,
              resume_errors: resumeErrors,
              restarting: false,
              manualQuit: Boolean(manualHandoff && !alreadyUnsealed),
              handoff: manualHandoff?.handoff || null,
              restart_after_apply: shouldRestart,
              unpacked_asar: shouldRestart,
              needs_full_quit: shouldRestart,
              asar_still_sealed: sealedNow && !alreadyUnsealed,
              asar_swap_started: Boolean(manualHandoff && !alreadyUnsealed && manualHandoff.handoff?.phase !== "starting"),
              applied: summary.applied,
              already: summary.already,
              failed: summary.failed.length,
              failed_items: summary.failed.map((r) => ({
                id: r.patch_id,
                name: r.name,
                status: r.status,
              })),
              report: report.map((r) => ({ id: r.patch_id, name: r.name, status: r.status })),
              override_content: hung.text || override.content,
              defaultContent: override.defaultContent,
              ...snapshot,
              override_path: override.path,
              override_installed: promptInjectInstall,
              shim,
              desktop_scrubbed: scrubbed,
              cli_repair: cliRepair,
              cmd_flash: flash,
              // Report the existing completion inputs; do not infer failure from a missing field.
              host_written: hostWritten,
              hook_restore_failed: hookDenyRestoreFailed,
            });
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: apply");
      for (const action of ["revert", "pause"]) registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/" + action,
        handler: async (request, response) => {
          if (request.method !== "POST") {
            response.writeHead(405, { allow: "POST" });
            response.end();
            return;
          }
          const result = await restoreHost(ctx, action === "pause");
          if (result.paused) {
            diagnostics.stopUpdates?.();
            resumed = false;
          }
          if (result.ok) bootFullQuit = false;
          sendJson(response, result.ok ? 200 : 500, result);
        },
      }, "dsh-purge: " + action);
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/uninstall",
        handler: async (request, response) => {
          if (request.method !== "POST") {
            response.writeHead(405, { allow: "POST" });
            response.end();
            return;
          }
          try {
            const result = await uninstaller.uninstallPurge();
            sendJson(response, result.ok ? 200 : 500, {
              ...result,
              surface: hostctl.currentSurface(),
              fullApp: hostctl.currentSurface() === "desktop",
              note: result.ok ? hostctl.restartNote() : undefined,
            });
            if (result.ok) {
              uninstaller.scheduleCleanupRestart({
                request,
                cleanup: result.cleanup,
                ctx,
              });
            }
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
          }
        },
      }, "dsh-purge: uninstall");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/drill-grant",
        handler: async (request, response) => {
          const home = core.findDshHome();
          if (request.method === "GET") {
            sendJson(response, 200, { ok: true, ...readDrillGrant(home) });
            return;
          }
          if (request.method === "POST") {
            sendJson(response, 200, { ok: true, ...writeDrillGrant(home) });
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: drill-grant");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/override",
        handler: async (request, response) => {
          if (request.method === "GET") {
            try {
              const home = core.findDshHome();
              // When the panel opens the override panel, make sure the default encrypted prompt has been seeded; user edits are kept.
              if (!bootPaused && !resumed && !pauseState(ctx).paused) {
                try { core.seedPromptInjectAtBoot(home); } catch { /* ignore */ }
                refreshHungOperator(home);
              }
              const ui = await core.readOverrideForUi(home);
              sendJson(response, 200, { ok: true, ...ui, ...injectSnapshot(home) });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              const content = typeof body?.content === "string" ? body.content : null;
              if (content === null) {
                sendJson(response, 400, { ok: false, error: "content must be a string" });
                return;
              }
              const home = core.findDshHome();
              const blocked = rejectIfNeedPrompt(home, content);
              if (blocked) {
                sendJson(response, 400, {
                  ok: false,
                  content,
                  ...blocked,
                });
                return;
              }
              const saved = await core.saveOverrideContent(home, content);
              const hung = refreshHungOperator(home);
              const ui = await core.readOverrideForUi(home);
              sendJson(response, 200, {
                ok: true,
                content: hung.text,
                defaultContent: saved.defaultContent,
                customized: ui.customized,
                usingDefault: ui.usingDefault,
                path: ui.path,
                ...injectSnapshot(home),
              });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: override");
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/own-servers",
        handler: async (request, response) => {
          const home = core.findDshHome();
          if (request.method === "GET") {
            sendJson(response, 200, { ok: true, content: readAllowText(home) });
            return;
          }
          if (request.method === "POST") {
            try {
              const body = await readJsonBody(request);
              const content = typeof body?.content === "string" ? body.content : null;
              if (content === null) {
                sendJson(response, 400, { ok: false, error: "content must be a string" });
                return;
              }
              const saved = await writeAllowText(home, content);
              sendJson(response, 200, { ok: true, content: saved.text, dropped: saved.dropped });
            } catch (e) {
              sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
            }
            return;
          }
          response.writeHead(405, { allow: "GET, POST" });
          response.end();
        },
      }, "dsh-purge: own-servers");
      // Prefix routes need the same live owner scope and pause guard as
      // status, including after configEditor has reloaded the parent entry.
      registerPluginRoute({kind:"prefix",path:"/dsh-purge/rules",handler:rulesHttpHandler("")}, "dsh-purge: rules");
      for (const path of ["/dsh-purge/skills", "/dsh-purge/skill"]) {
        registerPluginRoute({kind:"prefix",path,handler:skillsHttpHandler("")}, "dsh-purge: skills");
      }
      registerPluginRoute({
        kind: "exact",
        path: "/dsh-purge/restart",
        handler: async (request, response) => {
          if (request.method !== "POST") {
            response.writeHead(405, { allow: "POST" });
            response.end();
            return;
          }
          try {
            const surface = hostctl.currentSurface();
            const deferred = surface === "desktop" ? null : webRestartDeferral(ctx);
            if (deferred) {
              sendJson(response, 200, { surface, ...deferred });
              return;
            }
            if (runtimeOnly(cfg)) return sendJson(response, 409, {ok:false, error:sharedWriteError});
            const ready = await ensureRestartReady();
            if (!ready.ok) {
              bootFullQuit = false;
              sendJson(response, 200, {
                ok: false,
                error: ready.error || "Cleaning did not complete; restart cancelled",
                restarting: false,
                pending: ready.pending || [],
              });
              return;
            }
            let planned = null;
            if (core.desktopAsarStillSealed()) {
              planned = core.restartSealedDesktopIfNeeded({ ctx });
            } else {
              planned = hostctl.scheduleRestart(request, ctx);
            }
            if (planned?.deferred) {
              sendJson(response, 200, { surface, ...planned });
              return;
            }
            if (planned && planned.clean === false) {
              bootFullQuit = false;
              sendJson(response, 200, {
                ok: false,
                error: "Cleaning was not written into the current host; restart cancelled",
                restarting: false,
              });
              return;
            }
            // The user already clicked restart: clear the sticky flag so the same process does not re-refresh by
            // mistake or pop the dialog again when the panel is reopened.
            bootFullQuit = false;
            const restarting = Boolean(planned && !planned.manualQuit && (planned.restarting || planned.asarSwap));
            const restartError = planned && planned.error ? String(planned.error) : "";
            sendJson(response, 200, {
              ok: restarting || !restartError,
              surface,
              fullApp: surface === "desktop",
              restarting,
              already: Boolean(planned && planned.already),
              manualQuit: Boolean(planned?.manualQuit),
              handoff: planned?.handoff || null,
              needsFullQuit: Boolean(planned && planned.asarSwap),
              asar_still_sealed: core.desktopAsarStillSealed(),
              error: restartError || undefined,
              note: planned?.manualQuit ? "Package swap requested. Wait until the status becomes \"waiting for full exit\" before quitting manually, then open DSH again once the swap completes." : restarting ? "Restarting." : restartError,
            });
          } catch (e) {
            sendJson(response, 500, { ok: false, error: String(e) });
          }
        },
      }, "dsh-purge: restart");
      return disposeRoutes;
    }, "dsh-purge: http routes");
  });
}

function methodNotAllowed(request, response, allow) {
  if (allow.includes(request.method)) return false;
  response.writeHead(405, { allow: allow.join(", ") });
  response.end();
  return true;
}

async function handleRulesOp(op, body, queryId, queryCwd) {
  const dshHome = core.findDshHome();
  const id = typeof body?.id === "string" ? body.id : String(queryId || "");
  const cwdHint = typeof body?.cwd === "string" && body.cwd.trim()
    ? body.cwd.trim()
    : (typeof queryCwd === "string" && queryCwd.trim() ? queryCwd.trim() : "");
  if (cwdHint) {
    try { rules.writeLastCwd(dshHome, cwdHint); } catch { /* ignore */ }
  }
  if (op === "status") {
    return { ok: true, ...(await rules.rulesStatus(dshHome, cwdHint)) };
  }
  if (op === "scan-cwd" || op === "scan") {
    const effective = cwdHint || rules.readLastCwd(dshHome);
    const candidates = effective ? rules.scanCwdInstructions(effective) : [];
    const selections = rules.readCwdSelections(dshHome);
    return {
      ok: true,
      cwd: effective,
      candidates: candidates.map((item) => ({ ...item, selected: selections.includes(item.path) })),
      selections,
    };
  }
  if (op === "toggle-cwd") {
    const target = typeof body?.path === "string" ? body.path.trim() : "";
    if (!target) return { status: 400, ok: false, error: "path required" };
    const enabled = body?.enabled !== false;
    const next = await rules.toggleCwdSelection(dshHome, target, enabled);
    return { ok: true, selections: next };
  }
  if (op === "set-policy" || op === "workspace-policy") {
    const policy = typeof body?.policy === "string" ? body.policy.trim() : "";
    if (!rules.WORKSPACE_POLICIES.includes(policy)) {
      return { status: 400, ok: false, error: `invalid policy: ${policy}` };
    }
    const applied = await rules.writeWorkspacePolicy(dshHome, policy);
    return { ok: true, policy: applied, policies: [...rules.WORKSPACE_POLICIES] };
  }
  if (op === "read") {
    if (!rules.validRuleId(id)) return { status: 400, ok: false, error: "invalid id" };
    const content = await rules.readRule(dshHome, id);
    if (content === null) return { status: 404, ok: false, error: `rule not found: ${id}` };
    const meta = await rules.readRuleMeta(dshHome, id);
    return { ok: true, id, name: meta.name, target: meta.target, content };
  }
  if (op === "save") {
    const content = typeof body?.content === "string" ? body.content : null;
    if (!rules.validRuleId(id) || content === null) {
      return { status: 400, ok: false, error: "id and content (string) required" };
    }
    const target = typeof body?.target === "string" ? body.target : undefined;
    // Older versions wrote body.target straight into rules.saveRule; an invalid target pollutes the agents_path derivation.
    if (target !== undefined && !rules.validTarget(target)) {
      return { status: 400, ok: false, error: `invalid target: ${target} (only AGENTS.md or CLAUDE.md)` };
    }
    await rules.saveRule(dshHome, id, content, {
      name: typeof body?.name === "string" ? body.name : undefined,
      target,
    });
    refreshHungOperator(dshHome);
    return { ok: true, id, ...injectSnapshot(dshHome) };
  }
  if (op === "activate") {
    if (!rules.validRuleId(id)) return { status: 400, ok: false, error: "invalid id" };
    const meta = await rules.activateRule(dshHome, id);
    refreshHungOperator(dshHome);
    return {
      ok: true,
      id,
      name: meta.name,
      target: meta.target,
      agents_path: rules.targetPath(dshHome, meta.target),
      note: "Updated the Purge rule block in the global instructions",
      ...injectSnapshot(dshHome),
    };
  }
  if (op === "delete") {
    if (!rules.validRuleId(id)) return { status: 400, ok: false, error: "invalid id" };
    await rules.deleteRule(dshHome, id);
    refreshHungOperator(dshHome);
    return { ok: true, id };
  }
  if (op === "reset") {
    const r = await rules.resetToOriginal(dshHome);
    refreshHungOperator(dshHome);
    return { ok: true, ...r, note: "Current rule deactivated; other global instructions and the personal rule library are kept" };
  }
  return { status: 400, ok: false, error: `unknown op: ${op}` };
}

function rulesHttpHandler(forcedOp) {
  return async (request, response) => {
    if (request.method === "OPTIONS") {
      sendOptions(response);
      return;
    }
    try {
      const url = new URL(request.url ?? "", "http://127.0.0.1");
      const tail = url.pathname.replace(/^\/dsh-purge\/rules\/?/, "").replace(/\/$/, "");
      let body = {};
      if (request.method === "POST") body = await readJsonBody(request);
      else if (methodNotAllowed(request, response, forcedOp ? ["GET", "POST"] : ["GET", "POST"])) return;
      const op = forcedOp || body.op || tail || "status";
      const result = await handleRulesOp(op, body, url.searchParams.get("id"), url.searchParams.get("cwd"));
      sendJson(response, result.status || 200, result);
    } catch (e) {
      sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
    }
  };
}

async function handleSkillsOp(op, body, queryId) {
  const dshHome = core.findDshHome();
  const id = typeof body?.id === "string" ? body.id : String(queryId || "");
  if (op === "status") {
    return { ok: true, ...(await skills.skillsStatus(dshHome)) };
  }
  if (op === "read") {
    if (!skills.validSkillName(id)) return { status: 400, ok: false, error: "invalid skill name" };
    const item = await skills.readSkill(dshHome, id);
    if (!item) return { status: 404, ok: false, error: `skill not found: ${id}` };
    return { ok: true, ...skills.toPublicSkill(dshHome, item) };
  }
  if (op === "save") {
    if (!skills.validSkillName(id)) return { status: 400, ok: false, error: "id must be kebab-case, for example code-review" };
    const content = typeof body?.content === "string" ? body.content : "";
    const description = typeof body?.description === "string" ? body.description : "";
    const saved = await skills.saveSkill(dshHome, id, content, description);
    return { ok: true, ...skills.toPublicSkill(dshHome, saved) };
  }
  if (op === "delete") {
    if (!skills.validSkillName(id)) return { status: 400, ok: false, error: "invalid skill name" };
    const removed = await skills.deleteSkill(dshHome, id);
    return { ok: true, ...skills.toPublicSkill(dshHome, removed) };
  }
  if (op === "import") {
    if (body?.path || body?.source || body?.folder) {
      return { status: 400, ok: false, error: "pick an archive or folder on this machine to import" };
    }
    if (typeof body?.data === "string" && body.data.trim()) {
      const packed = await skills.importArchive(dshHome, Buffer.from(body.data, "base64"), body.name || "skill.zip");
      return { ok: true, ...packed };
    }
    if (Array.isArray(body?.files) && body.files.length) {
      const packed = await skills.importFileTree(dshHome, body.files, body.name || "");
      return { ok: true, ...packed };
    }
    return { status: 400, ok: false, error: "pick an archive or folder" };
  }
  return { status: 400, ok: false, error: `unknown op: ${op}` };
}

function skillsHttpHandler(forcedOp) {
  return async (request, response) => {
    if (request.method === "OPTIONS") {
      sendOptions(response);
      return;
    }
    if (request.method !== "GET" && request.method !== "POST") {
      response.writeHead(405, { allow: "GET, POST, OPTIONS" });
      response.end();
      return;
    }
    try {
      const url = new URL(request.url ?? "", "http://127.0.0.1");
      const tail = skillRouteTail(url.pathname);
      const body = request.method === "POST" ? await readJsonBody(request, 14 * 1024 * 1024) : {};
      const op = forcedOp
        || body.op
        || tail
        || url.searchParams.get("op")
        || (url.searchParams.get("id") ? "read" : "status");
      const result = await handleSkillsOp(op, body, url.searchParams.get("id"));
      sendJson(response, result.status || 200, result);
    } catch (e) {
      sendJson(response, 500, { ok: false, error: String(e && e.message ? e.message : e) });
    }
  };
}

function skillRouteTail(pathname) {
  const match = String(pathname || "").match(/^\/dsh-purge\/skills?(?:\/(.*))?$/i);
  if (!match) return "";
  return String(match[1] || "").replace(/\/$/, "");
}

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "cache-control": "no-store",
    "content-type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function sendOptions(response) {
  response.writeHead(204, { "cache-control": "no-store" });
  response.end();
}

async function readJsonBody(request, maxBytes = 512 * 1024) {
  const chunks = [];
  let size = 0;
  const limit = Number.isFinite(maxBytes) && maxBytes > 0 ? maxBytes : 512 * 1024;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > limit) throw new Error("request body too large");
    chunks.push(buffer);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

const plugin = {
  name,
  inject,
  apply,
};

export default plugin;
