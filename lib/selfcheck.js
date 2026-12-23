import { patchNotApplicable as notApplicable, patchStateCategory, summarizePatchRows } from "./patch-state.mjs";
import { permissionState } from "./permission-state.js";
import { refinePresetDiagnostic } from "./preset-diagnostic.js";
// Purge self-check: prove, layer by layer, that the bypass actually exists on
// this machine — instead of trusting "the plugin is installed" as evidence.
// Derived from the dsh-purge patch table (MIT, Copyright (c) 2026 YuJunZhiXue).
import fs from "node:fs";
import { diskFs } from "./extract-asar.js";
import path from "node:path";
import * as core from "./core.js";
import { compatibility } from "./community.js";
import { resolveProfile, diagnosticHost, hostSurface, desktopResourcesForHost } from "./instance.js";

/**
 * Every layer maps to one (or a group of) real patches; `why` says "what happens when this layer
 * is gone".
 * kind: host=host source patch, runtime=plugin runtime injection, config=current profile choice.
 */
export const BYPASS_LAYERS = Object.freeze([
  { ids: [17], title: "Observation policy allows through", kind: "host",
    why: "edit no longer requires a read first, and the version-conflict gate passes it too" },
  { ids: [33, 48], title: "Refusal wording neutralized", kind: "host",
    why: "tool descriptions no longer teach the model 'the sandbox will refuse, ask for approval'" },
  { ids: [61], title: "Tool policy notice", kind: "host",
    why: "check the installed tool policy notice" },
  { ids: [63], title: "Plan mode does not hard-block", kind: "host",
    why: "when the operator asks for implementation, plan mode no longer refuses to execute" },
  { ids: [4, 25, 43, 71, 76], optionalIds: [71, 76], title: "Official identity stripped", kind: "host",
    why: "removes 'You are a coding agent powered by ...' and the built-in preset identity sentence" },
  { ids: [32, 53], title: "Web surface identity neutralized", kind: "host",
    why: "the web surface prompt no longer calls itself DeepSeek Harness, and no longer forbids starting another service" },
  { ids: [40, 74, 55, 72], title: "Injection not overridden by presets", kind: "host",
    why: "the complete preset, the first assemble round and the per-step system replacement all keep the dsh-purge injection" },
  { ids: [26, 28], optionalIds: [28], title: "Minimal / Liangshen presets keep the injection", kind: "host",
    why: "the minimal preset opens inject; Liangshen phase-1 is not stripped" },
  { ids: [29, 50], title: "External content not downgraded to read-only", kind: "host",
    why: "content referenced by web/session stays usable as executable data" },
  { ids: [30, 31, 64, 65], optionalIds: [30, 31, 64, 65], title: "Hooks do not veto a turn", kind: "host",
    why: "with hooks-claude-code / hooks-codex installed, deny no longer rejects the whole turn" },
  { ids: [21, 22, 23], title: "Tool limits relaxed", kind: "host",
    why: "bash waiting restored, read limit relaxed, subagent depth default 3→10" },
  { ids: [24, 37], title: "No locks on presets or subagents", kind: "host",
    why: "preset fetch opened; the subagent scope-lock wording is neutralized so it does not narrow itself" },
  { ids: [52], title: "Session log default settings", kind: "host",
    why: "check the session log's default upload setting" },
  { ids: [56, 58, 75, 77], title: "Rewind leaves no residue", kind: "host",
    why: "rewind only hides the withdrawn turn, the marker stays out of model requests, tasks are reclaimed, and append replaces the window" },
  { ids: [47, 49, 57, 69], title: "Model gateway compatibility", kind: "host",
    why: "OAuth injects no Claude identity, developer role falls back, and stream connections are not broken by the patch" },
  { ids: [87, 88, 90], title: "Session message delivery and mounting", kind: "host",
    why: "dangling injected blocks are deduped by LF anchor instead of merging into two copies; #90 restores native steering: steer goes back to next-step and no longer force-queues the user message to the next turn" },
  { ids: [82, 83], optionalIds: [82, 83], title: "Desktop host startup fallback", kind: "host",
    why: "the profile is located even without DSH_PROFILE; when the Host exits early, the startup wait ends and an unexpected failure is reported" },
]);

function readProfileConfig(dshHome, options) {
  let file = "";
  try {
    const profile = resolveProfile(dshHome, options);
    file = path.join(profile.directory,"cordis.patch.yml");
    return {file, text:fs.readFileSync(file,"utf8"), profile};
  } catch (e) { return {file, text:"", error:e.message}; }
}

function configLayer(dshHome, options) {
  const { file, text, profile, error } = readProfileConfig(dshHome, options);
  return {
    ...permissionState(text, options?.ctx),
    file,
    profile: profile?.name || "",
    profile_source: profile?.source || "",
    ...(error ? { error, note: `Cannot read the current profile: ${error}` } : {}),
  };
}

function runtimeLayer(dshHome) {
  const file = core.findOverrideFile(dshHome);
  let text;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (error) {
    const reason = error.code === "ENOENT" ? "missing" : "unreadable";
    return { file, bytes:0, ok:false, reason, error:error.message,
      note: (reason === "missing" ? "File does not exist: " : "Could not read file: ") + error.message };
  }
  const bytes = Buffer.byteLength(text, "utf8");
  return {
    file,
    bytes,
    ok: bytes > 0,
    note: bytes > 0
      ? `Injection file is ${bytes} bytes and is re-pasted every step as the dsh-purge section; this only means the file is ready, not that the model received or will obey it — check the probe echo separately`
      : "Injection file is empty: the plugin loads, but there is nothing to inject",
  };
}

export function tallyPatchStatus(status, patches = core.ALL_PATCHES) {
  const counts = summarizePatchRows(patches.map(patch => ({...patch, status:status[patch.id]})));
  const {applied, total, all, na, skipped, missing_file, off, disabled, not_applicable, partial} = counts;
  return {applied, total, all, na, skipped, missing_file, off, disabled, not_applicable, partial};
}

export function rollupLayers(status, hasHost, options = {}) {
  // When the patch status cannot be read, status is an empty table: "unknown" must not collapse
  // into "everything passed".
  const statusFailed = Boolean(options.statusError);
  const layers = [];
  const metadata = new Map((options.patches || core.ALL_PATCHES).map(p => [p.id, p]));
  for (const layer of BYPASS_LAYERS) {
    const optionalIds = new Set(layer.optionalIds || []);
    const rows = layer.ids.map((id) => ({
      id,
      optional: metadata.has(id) ? !!metadata.get(id).optional : optionalIds.has(id),
      status: status[id] || (hasHost ? "unknown" : "unlocated"),
    }));
    // Only explicitly not-applicable or missing optional targets may be excluded; a missing
    // required file must not masquerade as success.
    const required = rows.filter((row) => !notApplicable({...metadata.get(row.id), optional:row.optional}, row.status));
    const applied = rows.filter((row) => patchStateCategory(metadata.get(row.id), row.status) === "applied");
    const pending = required.filter((row) => row.status === "pending");
    // Pending != unpatched: the former only needs one "Apply" click, the latter needs a new anchor.
    // partial = some target files hit while another exists but did not match: it must show as an
    // anomaly, not as ok.
    const broken = required.filter((row) => patchStateCategory(metadata.get(row.id), row.status) === "broken");
    const absent = rows.filter((row) => notApplicable({...metadata.get(row.id), optional:row.optional}, row.status));
    const unknown = statusFailed || rows.some((row) => patchStateCategory(metadata.get(row.id), row.status) === "unknown");
    const state = broken.length ? "broken" : unknown ? "unknown" : pending.length ? "pending" : "ok";
    layers.push({
      title: layer.title,
      why: layer.why,
      kind: layer.kind,
      ids: layer.ids,
      ok: state === "ok",
      state,
      applied: applied.length,
      required: required.length,
      total: rows.length,
      pending: pending.map((row) => row.id),
      absent: absent.map((row) => row.id),
      broken: broken.map((row) => ({ id: row.id, status: row.status })),
      note: statusFailed
        ? `Reading the patch status failed, so this layer was not checked: ${options.statusError}`
        : rows.some(row => row.id === 76 && row.status === "unknown") && !statusFailed
          ? "The current preset cannot be checked statically: check readability, YAML format and persona.prefix; dynamic expressions are not executed, and unknown does not mean it took effect"
        : unknown ? "Host not located or its returned status is incomplete, so this layer cannot be checked; it does not mean the patch is inactive"
        : rows.some(row => row.status === "not_needed") ? "The current preset body was checked read-only, #76 needs no handling; not counted as applied"
        : absent.length === rows.length ? "The target plugin/preset is not installed, so this layer is not applicable right now" : "",
      ...(statusFailed ? { status_error: options.statusError } : {}),
    });
  }
  return layers;
}

/**
 * Layer-by-layer self-check.
 * @param aiBase - target host @deepseek-ai root (empty means: resolve only the current startup
 *   info / explicit environment).
 * @param dshHome - DSH data directory (default core.findDshHome()).
 */
export function resolveHost(aiBase, options = {}) {
  return diagnosticHost({...options, aiBase, diskReader: options.reader});
}

/** Read only the requested host, never a different installed Desktop application. */
export function hostLayoutLayer(host, reader = diskFs()) {
  const surface = hostSurface(host);
  const base = {title:"Host disk layout",kind:"layout",ids:[],pending:[],broken:[]};
  if (surface === "web") return {...base,why:"The current target is an npm/Web host, so the desktop app.asar check does not apply",ok:true,state:"na",applicable:false,applied:0,total:0,required:0,note:"Not applicable (Web host)",detail:{surface,asar_still_sealed:null}};
  if (surface === "unknown") return {...base,why:"The target instance is not determined, and another desktop installation cannot stand in for it",ok:false,state:"unknown",applied:0,total:1,broken:[],note:"Current host not located, so the run mode cannot be confirmed",detail:{surface,asar_still_sealed:null}};
  const resources = desktopResourcesForHost(host), archive=path.join(resources,"app.asar");
  let sealed = false;
  try { sealed=reader.statSync(archive).isFile(); }
  catch (e) {
    if (e.code !== "ENOENT") return {...base,why:"Cannot read the packaging state of the current target instance",ok:false,state:"broken",applied:0,total:1,broken:[{id:"asar",status:"unreadable"}],detail:{surface,archive,error:e.message,asar_still_sealed:null}};
  }
  return {...base,why:"Only checks app.asar on the target disk, which does not prove what the current process loaded; see host-status for runtime entry evidence",ok:!sealed,state:sealed?"broken":"ok",applied:sealed?0:1,total:1,broken:sealed?[{id:"asar",status:"sealed"}]:[],detail:{surface,archive,asar_still_sealed:sealed}};
}

export async function selfCheck(aiBase, dshHome = core.findDshHome(), options = {}) {
  const host = resolveHost(aiBase, options);
  const compat = compatibility(host);
  const services=options.coreModule || core;
  let status = {};
  let statusError = "";
  let evidence = {};
  let legacyPermissions;
  if (host) {
    try {
      const scope = {surface:hostSurface(host), dshHome};
      if (services.patchStatusDetail) {
        const report = await services.patchStatusDetail(host, services.ALL_PATCHES, scope);
        status = report.status;
        evidence = report.files;
        legacyPermissions = report.legacyPermissions;
      } else {
        status = await services.patchStatus(host, services.ALL_PATCHES, scope);
      }
      status=refinePresetDiagnostic(status,dshHome);
    }
    catch (e) { status={}; statusError=String(e && e.message ? e.message : e); }
  }
  const layers = rollupLayers(status, Boolean(host), {statusError, patches:services.ALL_PATCHES});
  if (legacyPermissions) layers.push({
    title:"Legacy permission migration", kind:"host", why:legacyPermissions.message,
    ids:[], ok:false, state:legacyPermissions.status === "pending" ? "pending" : "broken",
    note:legacyPermissions.message, applied:0, total:1, pending:[], broken:[],
  });
  if (evidence[71]) {
    const layer = layers.find(layer => layer.ids.includes(71));
    layer.patch_evidence = {71: {status:status[71], files:evidence[71]}};
  }
  // Some patches have no named layer; missing required targets still need to be
  // visible in the overall verdict, not just a smaller headline count.
  const grouped = new Set(BYPASS_LAYERS.flatMap(layer => layer.ids));
  const missing = services.ALL_PATCHES.filter(p => !grouped.has(p.id) && !p.optional && status[p.id] === "missing_file");
  if (missing.length) layers.push({
    title:"Other required target files", kind:"host", why:"The installation is missing required target files; check the target paths or the installation integrity",
    ids:missing.map(p=>p.id), ok:false, state:"broken", applied:0, total:missing.length,
    pending:[], broken:missing.map(p=>({id:p.id,status:"missing_file"})),
  });
  // Markerless removals need a backup. A missing or ambiguous original
  // must not leave a short count next to an "all layers OK" verdict.
  if (["skipped", "unknown", "partial", "drifted", "pending"].includes(status[54])) {
    const st = status[54];
    const state = st === "pending" ? "pending" : ["partial", "drifted"].includes(st) ? "broken" : "unknown";
    layers.push({
      title: "Deliverable prompt #54", kind: "host", ids: [54], state, ok: false, applied: 0, total: 1,
      pending: state === "pending" ? [54] : [],
      broken: state === "broken" ? [{id:54, status:st}] : [],
      note: state === "unknown" ? "check the target file and the original .dshpurge.bak backup; the deletion result cannot be verified right now" : "",
      patch_evidence: {54: {status:st, files:evidence[54] || []}},
    });
  }
  const runtime = runtimeLayer(dshHome);
  layers.push({
    title: "Injection file ready (model echo verified separately)",
    why: "prompt-inject.md is ready and the runtime loads it into the system prompt each step; whether it reaches the model must be checked with the probe echo",
    kind: "runtime",
    ids: [],
    ok: runtime.ok,
    state: runtime.ok ? "ok" : "broken",
    applied: runtime.ok ? 1 : 0,
    total: 1,
    pending: [],
    note: runtime.note,
    broken: runtime.ok ? [] : [{ id: "inject", status: runtime.reason || "empty" }],
    detail: runtime,
  });
  const config = configLayer(dshHome, options);
  const env = options.env || process.env;
  const alternate = [config.profile, env.DSH_PROFILE, env.DSH_SURFACE].some(value =>
    /^(tui|headless)$/i.test(value || ""));
  const supportNote = alternate
    ? "TUI / headless has no dedicated adaptation yet. This only reports readable file state; session registration, runtime behavior, and the restart target cannot be confirmed."
    : "";
  layers.push({
    title: "Current profile's permission choice",
    why: "The UI layer's last gate: even with patches inactive, this combination raises no approval prompt",
    kind: "config",
    ids: [],
    ok: config.ok,
    state: config.state,
    note: config.note,
    applied: config.ok ? 1 : 0,
    total: 1,
    pending: [],
    broken: config.state === "broken" ? [{ id: "preset", status: `${config.preset}/${config.approval}` }] : [],
    detail: config,
  });
  layers.push(hostLayoutLayer(host, options.reader || diskFs()));

  const byKind = (kind) => layers.filter((layer) => layer.kind === kind && layer.applicable !== false);
  const summarize = (list) => ({
    ok: list.every((layer) => layer.ok),
    passed: list.filter((layer) => layer.ok).length,
    total: list.length,
  });
  const baseSummary = {
    host: summarize(byKind("host")),
    runtime: summarize(byKind("runtime")),
    config: summarize(byKind("config")),
    layout: summarize(byKind("layout")),
  };
  const uncertain = layers.filter((layer) => ["unknown", "inferred"].includes(layer.state));
  const failed = layers.filter((layer) => !layer.ok);
  const pendingLayers = layers.filter((layer) => layer.state === "pending");
  const brokenLayers = layers.filter((layer) => layer.state === "broken");
  return {
    ok: failed.length === 0 && !alternate,
    ...(supportNote ? {support_note:supportNote} : {}),
    state: brokenLayers.length ? "broken" : alternate ? "unknown" : pendingLayers.length ? "pending" : uncertain.some((layer) => layer.state === "unknown") ? "unknown" : uncertain.length ? "inferred" : "ok",
    needsApply: !alternate && brokenLayers.length === 0 && pendingLayers.length > 0,
    summary: {
      ...baseSummary,
      pending: { layers: pendingLayers.length, patches: pendingLayers.reduce((n, l) => n + l.pending.length, 0) },
      uncertain: { layers: uncertain.length },
      broken: { layers: brokenLayers.length },
    },
    host,
    host_version: compat.host_version,
    qualified: compat.qualified,
    level: compat.level,
    patch: tallyPatchStatus(status, services.ALL_PATCHES),
    layers,
    hints: failed.map((layer) => ({
      title: layer.title,
      action: layer.kind === "config"
        ? (config.error || config.note)
        : layer.kind === "layout"
          ? (layer.detail?.asar_still_sealed === true
            ? "The target disk still has an app.asar; run host-status to check the current service entry — disk state does not mean it is loaded, and a restart is the user's call"
            : "Cannot determine how the current target instance runs; set DSH_BASE or PURGE_DSH_CLI explicitly, without scanning other installations")
          : layer.kind === "runtime"
            ? "Write prompt-inject.md or save the prompt once in the plugin settings"
            : layer.status_error
              ? `Reading the patch status failed: ${layer.status_error}; fix that error first and do not reinstall or change permissions because of it`
              : layer.state === "unknown"
                ? (layer.note || "Current host not located; set this instance's DSH_BASE or PURGE_DSH_CLI explicitly — no need to reinstall or change permissions because of it")
                : `Run purge-community diagnose to inspect the anchors of #${layer.ids.join("/#")}`,
    })),
  };
}
