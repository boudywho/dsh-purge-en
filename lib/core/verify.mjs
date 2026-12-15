// [dsh-purge] Patch status verdict cluster: whether this patch counts as done in this file; moved
// verbatim out of core.js, only the export added.
import { patchStateCategory, summarizePatchRows } from "../patch-state.mjs";
import { ALL_PATCHES } from "../patches/index.mjs";
import { adapterFor, detectSurface } from "../surface.js";
import { nativeSteeringRestored } from "../steering.js";
import { asLf, isYamlPath, collapseDuplicateLegacyApplyPath, rewriteStaleLegacyApplyCall, modernSettingsApi, modernSettingsPatch, patchApplied, cloneRegExp, isLayoutSoftPatch, patchReplacements, isBareIdentityNeedle, yamlJsCommentsToHash } from "./shared.mjs";

export function applyReplacementsToText(text, patch, fp = "") {
  let source = text;
  let preChanged = false;
  if (patch?.id === 42 && modernSettingsApi(asLf(source))) return modernSettingsPatch(source, patch);
  if (patch?.id === 42) {
    const collapsed = collapseDuplicateLegacyApplyPath(source);
    if (collapsed !== source) {
      source = collapsed;
      preChanged = true;
    }
    const rewritten = rewriteStaleLegacyApplyCall(source);
    if (rewritten !== source) {
      source = rewritten;
      preChanged = true;
    }
  }
  // Insert-type patch: the anchor is still there, so when a marker exists stop replacing.
  if (patch.skipIfMarked && patchApplied(source, patch)) {
    return { text: source, changed: preChanged };
  }
  const crlf = typeof source === "string" && source.includes("\r\n");
  const yaml = isYamlPath(fp);
  let out = asLf(source);
  let changed = false;
  for (const rep of patchReplacements(patch)) {
    const { pattern, replace } = rep;
    if (!pattern || typeof replace !== "string") continue;
    // YAML block scalar lines are indented; a bare identity+\n\n would leave 6 spaces that then
    // merge with the next block into 12.
    if (yaml && isBareIdentityNeedle(pattern)) continue;
    const written = yaml ? yamlJsCommentsToHash(asLf(replace)) : asLf(replace);
    // RegExp pattern: used for self-matching replacements (the output contains the original
    // pattern, e.g. appending 0 to timeoutMs).
    if (pattern instanceof RegExp) {
      // The hit-count contract applies to regexes too: when upstream copies the same snippet
      // twice, the regex would change both places at once.
      if (typeof rep.expect === "number") {
        const hits = (out.match(cloneRegExp(pattern, true)) || []).length;
        if (hits !== rep.expect) {
          return { text: source, changed: preChanged, hitMismatch: { patch_id: patch?.id, expected: rep.expect, actual: hits, file: fp } };
        }
      }
      const re = cloneRegExp(pattern, true);
      re.lastIndex = 0;
      if (!re.test(out)) continue;
      re.lastIndex = 0;
      // Call it in string form: that keeps the $1..$9 expansion (callback form would write "$1"
      // into the file literally).
      const next = out.replace(re, written);
      if (next === out) continue;
      out = next;
      changed = true;
      continue;
    }
    const needle = asLf(pattern);
    // Hit-count contract: when expect is declared, the hit count must match exactly before
    // anything is written; 0 hits also counts as a mismatch.
    // It doubles as an "upstream changed again" probe — one extra or one missing hit shows up
    // immediately instead of an unrelated second occurrence being rewritten along with it.
    if (typeof rep.expect === "number") {
      const hits = needle ? out.split(needle).length - 1 : 0;
      if (hits !== rep.expect) {
        return { text: source, changed: preChanged, hitMismatch: { patch_id: patch?.id, expected: rep.expect, actual: hits, file: fp } };
      }
    }
    if (!out.includes(needle)) continue;
    const next = out.split(needle).join(written);
    if (next === out) continue;
    out = next;
    changed = true;
  }
  // A stale reanchor override changes only the pattern. Its older #74
  // replacement would remove the IDs needed by dsh-go's inbox.settle().
  if (patch?.id === 74 && changed) {
    const ids = "const claimedIds = claimed.map((message) => message.id);";
    const expected = source.split(ids).length - 1;
    const actual = out.split(ids).length - 1;
    if (actual !== expected) {
      return { text: source, changed: false, hitMismatch: { patch_id: 74, expected, actual, file: fp, reason: "claimedIds" } };
    }
  }
  // Do not partially migrate an unrecognized steering implementation.
  if (patch?.id === 90 && changed && !nativeSteeringRestored(out)) {
    // Silently dropping it would leave the panel showing pending forever, with no sign that only
    // part of the anchor matched.
    console.warn(
      `[dsh-purge] #90 steering migration abandoned: ${fp || "unknown file"} only matched a partial rewrite, the original text is unchanged`,
    );
    return { text, changed: false };
  }
  // Preserve the existing host backup on repeated apply: otherwise the generic
  // upgrade detector treats a fully restored file as new vendor code.
  if (patch?.id === 90 && changed && !out.includes("// [dsh-purge] native steering restored (#90)")) {
    out = "// [dsh-purge] native steering restored (#90)\n" + out;
  }
  if (crlf) out = out.replace(/\n/g, "\r\n");
  return { text: out, changed: changed || preChanged };
}

export function rollupPatchStatus({ applied, already, missing, notFound, lastError, keyCount, layoutSoft, strictFiles, requireAllTargets }) {
  if (strictFiles && lastError) return lastError;
  if (strictFiles && notFound > 0) return "pattern_not_found";
  if (requireAllTargets && missing > 0 && missing < keyCount) return "partial";
  if (applied > 0) return "applied";
  if (already > 0 && (notFound === 0 || layoutSoft)) return "already";
  if (missing === keyCount) return "missing_file";
  if (lastError) return lastError;
  // The file exists but this original text is not in it: that was already a skip in the list, so
  // it must not fail the whole apply.
  if (notFound === 0) return "skipped";
  return "pattern_not_found";
}

export const ALWAYS_SOFT_STATUSES = new Set(["applied", "already", "missing_file", "skipped", "na", "off", "disabled"]);

export function patchAppliesHere(patch, surface = detectSurface(), family) {
  if ((family === "next" || family === "community-cli") && patch?.officialShellOnly) return false;
  const want = patch?.surfaces;
  if (!Array.isArray(want) || want.length === 0) return true;
  const adapter = adapterFor(surface);
  return want.includes(adapter) || want.includes(surface);
}

export function isPatchResultSoftOk(row, patch = null) {
  if (!row) return false;
  if (ALWAYS_SOFT_STATUSES.has(row.status)) return true;
  const p = patch || ALL_PATCHES.find((x) => x.id === row.patch_id || x.id === row.id);
  if (p?.id === 76 && row.status === "not_needed") return true;
  if (p?.strictFiles && row.status === "pattern_not_found") return false;
  if (p?.optional && row.status === "pattern_not_found") return true;
  if (isLayoutSoftPatch(p) && row.status === "pattern_not_found") return true;
  return false;
}

export function summarizeApplyReport(report, patches = ALL_PATCHES) {
  const byId = new Map(patches.map((p) => [p.id, p]));
  const failed = [];
  const soft = [];
  for (const row of report) {
    const patch = byId.get(row.patch_id) || byId.get(row.id);
    if (isPatchResultSoftOk(row, patch)) soft.push(row);
    else failed.push(row);
  }
  return {
    failed,
    soft,
    applied: report.filter((r) => r.status === "applied").length,
    already: report.filter((r) => r.status === "already").length,
  };
}

export const DISPLAY_GROUP_BY_ID = new Map();

export function rollupDisplayStatus(statuses) {
  const list = (statuses || []).map(status => status || "unknown");
  if (!list.length) return "unknown";
  if (list.every(status => status === list[0])) return list[0];
  for (const state of ["unreadable", "unknown", "unlocated", "partial", "missing_file", "unmatched", "drifted"])
    if (list.includes(state)) return state;
  if (list.includes("pending")) return "pending";
  // Unknown future states and unsupported skips must remain visible.
  const unresolved = list.find(status => patchStateCategory(null, status) === "broken");
  if (unresolved) return unresolved;
  if (list.some(status => status === "applied" || status === "already")) return "applied";
  return "na";
}

export function groupPatchesForDisplay(patches = ALL_PATCHES, patch_status = {}, surface) {
  const buckets = new Map();
  for (const p of patches) {
    if (!patchAppliesHere(p, surface)) continue;
    const st = patch_status[p.id] || "unknown";
    if (st === "na") continue;
    const key = DISPLAY_GROUP_BY_ID.get(p.id) || `solo:${p.id}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { lead: p, ids: [], statuses: [], members: [] };
      buckets.set(key, bucket);
    }
    bucket.ids.push(p.id);
    bucket.statuses.push(st);
    bucket.members.push({ id:p.id, status:st, optional:!!p.optional, settleWhenAbsent:!!p.settleWhenAbsent });
    if (p.id < bucket.lead.id) bucket.lead = p;
  }
  return [...buckets.values()]
    .sort((a, b) => a.lead.id - b.lead.id)
    .map((bucket) => ({
      id: bucket.lead.id,
      ids: bucket.ids,
      layer: bucket.lead.layer || "",
      status: rollupDisplayStatus(bucket.statuses),
      optional: !!bucket.lead.optional,
      settleWhenAbsent: !!bucket.lead.settleWhenAbsent,
      ...(bucket.ids.length > 1 ? { members: bucket.members } : {}),
    }));
}

export function tallyDisplayPatches(rows) {
  const counts = summarizePatchRows((rows || []).flatMap(row => row.members || [row]));
  return {
    applied: counts.applied, pending: counts.pending,
    unmatched: counts.broken + counts.unknown,
    skipped: counts.skipped, total: counts.total, ready: counts.applied,
  };
}

export function patchStatusReady(status, patch = null) {
  const category = patchStateCategory(patch, status);
  return category === "applied" || category === "inactive";
}
