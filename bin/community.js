#!/usr/bin/env node
import path from "node:path";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { Maintenance, compatibility, ROOT, PACKAGE } from "../lib/community.js";
import { findDshHome, liangshenStatusForHost, patchDrift } from "../lib/core.js";
import { currentHost, diagnosticHost, hostSurface } from "../lib/instance.js";
import { readOverrides, writeOverride, clearOverride } from "../lib/anchors.js";
import { logAudit, readAudit } from "../lib/audit.js";
import { readFileSync, writeFileSync } from "node:fs";
import { installPreset, presetStatus } from "../lib/presets.js";
import { readBoost, writeBoost } from "../lib/boost.js";
import { readThinkingEffort, readTuning, writeThinkingEffort, writeTuning } from "../lib/tuning.js";
import { createProbe, readProbe } from "../lib/probe.js";
const rawArgs = process.argv.slice(2);
// Every original CLI action (apply/revert/uninstall/edit/status) is kept as-is;
// purge-community only forwards, so the two implementations cannot drift.
const LEGACY = { apply: "--apply", revert: "--revert", uninstall: "--uninstall", edit: "--edit", "legacy-status": "--status" };
const [op = "status", argument, argument2] = rawArgs,
  home = process.env.DSH_HOME || findDshHome();
// Resolve the running/explicit installation, not another machine-wide Desktop.
const aiBase = currentHost();
// Lazily constructed: status / diagnose / selfcheck must not crash just because the profile directory is temporarily unavailable.
const maintenance = () => new Maintenance({
  home,
  profile: process.env.PURGE_PROFILE_DIR,
  aiBase,
});
if (LEGACY[op]) {
  const run = spawnSync(process.execPath, [path.join(ROOT, "bin", "dsh-purge.js"), LEGACY[op], ...rawArgs.slice(1)], { stdio: "inherit" });
  process.exitCode = run.status === null ? 1 : run.status;
} else try {
  let result;
  if (op === "audit") {
    const n = rawArgs.includes("--limit") ? Number(rawArgs[rawArgs.indexOf("--limit") + 1]) : 20;
    result = { ok: true, entries: readAudit({ limit: Number.isFinite(n) ? n : 20, home }) };
  } else if (op === "reanchor") {
    const sub = argument || "list";
    const host = aiBase || currentHost();
    const drift = await patchDrift(host);
    const rows = [...drift.drifted, ...drift.optionalDrift];
    const byId = (id) => rows.find((r) => r.id === Number(id));
    if (sub === "list") {
      result = {
        host: drift.host,
        overrides: readOverrides(),
        drifted: rows.map((r) => ({
          id: r.id,
          name: r.name,
          optional: r.optional,
          anchors: r.anchors.map((a) => ({ index: a.index, file: a.file, line: a.suggestion?.line })),
        })),
      };
    } else if (sub === "show") {
      const row = byId(argument2);
      if (!row) throw Error(`no drifting patch #${argument2}`);
      result = row;
    } else if (sub === "clear") {
      const idx = rawArgs.indexOf("--index");
      const wanted = idx >= 0 ? Number(rawArgs[idx + 1]) : undefined;
      if (idx >= 0 && !Number.isInteger(wanted)) throw Error("--index needs an integer");
      result = { cleared: true, overrides: clearOverride(home, argument2, wanted) };
    } else if (sub === "apply") {
      const row = byId(argument2);
      if (!row) throw Error(`no drifting patch #${argument2}`);
      const idxFlag = rawArgs.indexOf("--index");
      const wanted = idxFlag >= 0 ? Number(rawArgs[idxFlag + 1]) : NaN;
      if (idxFlag >= 0 && !Number.isInteger(wanted)) throw Error("--index needs an integer");
      const target = idxFlag >= 0 ? row.anchors.find((a) => a.index === wanted) : row.anchors[0];
      if (!target) throw Error("no matching anchor found (select one with --index)");
      const text = readFileSync(target.file, "utf8").replace(/\r\n/g, "\n");
      const lines = text.split("\n");
      const oldCount = String(target.head || "").split("\n").length;
      const linesFlag = rawArgs.indexOf("--lines");
      let from;
      let to;
      if (linesFlag >= 0) {
        const [a, b] = String(rawArgs[linesFlag + 1]).split("-").map(Number);
        if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < a) throw Error("--lines needs a form like 120-132");
        from = a - 1;
        to = b;
      } else {
        const center = (target.suggestion?.line || 1) - 1;
        const span = Math.max(1, Math.min(oldCount || 3, 40));
        from = Math.max(0, center - Math.floor(span / 2));
        to = Math.min(lines.length, from + span);
      }
      const candidate = lines.slice(from, to).join("\n");
      if (!candidate.trim()) throw Error("the extracted snippet is empty; give a range with --lines");
      const occurrences = text.split(candidate).length - 1;
      if (occurrences !== 1) throw Error(`the candidate snippet appears ${occurrences} times in the file and must be unique; narrow the range with --lines`);
      const preview = {
        patch: row.id,
        name: row.name,
        index: target.index,
        file: target.file,
        lines: `${from + 1}-${to}`,
        candidate: candidate.slice(0, 800),
        applies: (await import("../lib/core.js")).applyReplacementsToText(
          text,
          { ...row, replacements: [{ pattern: candidate, replace: "x" }], markers: ["__never__"] },
          target.file,
        ).changed,
      };
      if (!rawArgs.includes("--yes")) {
        result = { dryRun: true, ...preview, hint: "once verified, add --yes to write the local re-anchor override" };
      } else {
        writeOverride(home, row.id, target.index, candidate, { host: drift.host });
        logAudit("reanchor", { patch: row.id, index: target.index, host: drift.host }, home);
        const core = await import("../lib/core.js");
        core.refreshAnchorOverrides();
        result = { written: true, ...preview, status: (await core.patchStatus(host))[row.id] };
      }
    } else {
      throw Error("usage: purge-community reanchor list | show <id> | apply <id> [--index n] [--lines a-b] [--yes] | clear <id>");
    }
  } else if (op === "patches") {
    const sub = (argument || "list").toLowerCase();
    const current = readTuning(home).extraPatches || [];
    const ids = String(argument2 || "").split(",").map(Number).filter((n) => Number.isInteger(n) && n > 0);
    const optIn = (await import("../lib/core.js")).ALL_PATCHES.filter((p) => p.disabledByDefault).map((p) => p.id);
    if (sub === "enable" || sub === "disable") {
      if (!ids.length) throw Error(`usage: purge-community patches ${sub} ${optIn.join(",") || "<id,id>"}`);
      const known = new Set(optIn);
      const unknown = ids.filter((id) => !known.has(id));
      if (unknown.length) throw Error(`only patches that are off by default can be toggled by hand: ${[...known].join(",")} (unknown: ${unknown.join(",")})`);
      const next = sub === "enable"
        ? [...new Set([...current, ...ids])].sort((a, b) => a - b)
        : current.filter((id) => !ids.includes(id));
      // A panel-only enable has no legacy IDs to remove from the list.
      const disableGroup = sub === "disable" && ids.includes(18) && ids.includes(19);
      const saved = writeTuning({ extraPatches: next, ...(disableGroup && {contextManagement: false}) }, home);
      logAudit("patches_setting", { action: sub, ids: ids.join(","), effective: saved.extraPatches.join(",") }, home);
      result = { ok: true, extraPatches: saved.extraPatches, restart_required: false, hint: sub === "enable" ? "click Apply once to write it into the host, then quit and reopen" : "disabling only affects later Apply runs; to remove it from the host, click Restore once" };
    } else {
      result = {
        ok: true,
        optIn,
        extraPatches: current,
        hint: "purge-community patches enable 18,19 | disable 18,19",
        note: "Off by default: enabling removes the repeat-call reminder and tool-result pruning, so long sessions use more context",
      };
    }
  } else if (op === "retry") {
    const sub = (argument || "status").toLowerCase();
    if (sub === "on" || sub === "off") {
      const next = writeTuning({ refusalRetry: sub === "on" });
      result = { ok: true, refusalRetry: next.refusalRetry, restart_required: false, effective: "next-turn" };
    } else if (sub === "decompose") {
      const mode = (argument2 || "status").toLowerCase();
      if (mode === "on" || mode === "off") {
        const next = writeTuning({ refusalDecompose: mode === "on" });
        result = { ok: true, refusalDecompose: next.refusalDecompose, restart_required: false, effective: "next-turn" };
      } else {
        result = { ok: true, refusalDecompose: readTuning(home).refusalDecompose !== false, hint: "purge-community retry decompose on|off" };
      }
    } else if (sub === "rescue") {
      const mode = (argument2 || "status").toLowerCase();
      if (mode === "on" || mode === "off") {
        const next = writeTuning(mode === "on"
          ? { refusalRetry: true, refusalRetryEffort: "off" }
          : { refusalRetryEffort: "" }, home);
        result = { ok: true, refusalRetry: next.refusalRetry === true, refusalRetryEffort: next.refusalRetryEffort || "inherit", restart_required: false, effective: "next-turn" };
      } else {
        const t = readTuning(home);
        result = { ok: true, refusalRetry: t.refusalRetry === true, refusalRetryEffort: t.refusalRetryEffort || "inherit", hint: "purge-community retry rescue on|off (plain-text retry only after a refusal; the first request keeps its tier)" };
      }
    } else {
      const tuning = readTuning(home);
      result = {
        ok: true,
        refusalRetry: tuning.refusalRetry === true,
        refusalDecompose: tuning.refusalDecompose !== false,
        refusalRetryEffort: tuning.refusalRetryEffort || "inherit",
        hint: "purge-community retry on|off | retry decompose on|off | retry rescue on|off",
      };
    }
  } else if (op === "thinking") {
    const mode = (argument || "status").toLowerCase();
    if (["off", "low", "high", "max"].includes(mode)) {
      const saved = writeThinkingEffort(mode, home);
      if (saved.previous !== mode) logAudit("thinking_setting", { key: "reasoningEffort", from: saved.previous || "unknown", to: mode }, home);
      result = { ok: true, reasoningEffort: mode, scope: "new-conversation default tier", effective: "new-conversations", existingConversations: "unchanged", note: "Does not change the plugin's current conversation; DSH may hot-reload the default, restart if it does not take effect" };
    } else {
      const current = readThinkingEffort(home);
      if (!current) throw Error("no agent-default-model.reasoningEffort in the profile; pick a model once in the UI first");
      result = { ok: true, reasoningEffort: current, hint: "purge-community thinking off|low|high|max (changes the new-conversation default tier only, not the current conversation)" };
    }
  } else if (op === "rewind") {
    const sub = (argument || "status").toLowerCase();
    if (sub === "on" || sub === "off") {
      const next = writeTuning({ rewind: sub === "on" });
      result = { ok: true, rewind: next.rewind, restart_required: false, effective: "page-refresh" };
    } else {
      result = { ok: true, rewind: readTuning(home).rewind === true, hint: "purge-community rewind on|off" };
    }
  } else if (op === "inject") {
    // Inject position: head / tail / both. Changes take effect on the next turn (the section re-reads tuning every turn),
    // no restart needed; the panel's displayed position refreshes on the next read.
    const sub = (argument || "status").toLowerCase();
    const allowed = ["head", "tail", "both"];
    if (allowed.includes(sub)) {
      const next = writeTuning({ injectPosition: sub });
      logAudit("tuning_setting", { setting: "injectPosition", value: next.injectPosition }, home);
      result = { ok: true, injectPosition: next.injectPosition, restart_required: false };
    } else if (sub === "status" || !argument) {
      result = { ok: true, injectPosition: readTuning(home).injectPosition || "head", hint: "purge-community inject head|tail|both" };
    } else {
      result = { ok: false, error: "injectPosition only accepts head / tail / both", value: sub };
      process.exitCode = 2;
    }
  } else if (op === "probe") {
    if (argument === "new" || argument === "create") {
      const probe = createProbe();
      logAudit("probe", { nonce: probe.nonce }, home);
      result = { ok: true, ...probe };
    } else {
      const probe = readProbe();
      result = { ok: true, active: !!probe, nonce: probe?.nonce || "", hint: "purge-community probe new" };
    }
  } else if (op === "preset") {
    const sub = argument || "status";
    if (sub === "install" || sub === "update") {
      result = installPreset({ force: rawArgs.includes("--force") });
      logAudit("preset", { action: result.action, dir: result.dir }, home);
    } else if (sub === "status" || sub === "path") {
      result = presetStatus(home);
    } else {
      throw Error("usage: purge-community preset [status|install [--force]]");
    }
  } else if (op === "boost") {
    if (argument === "on" || argument === "off") result = { enabled: writeBoost(argument === "on") };
    else result = { enabled: readBoost(), hint: "purge-community boost on|off" };
  } else if (op === "doctor") {
    const { selfCheck } = await import("../lib/selfcheck.js");
    const report = await selfCheck(aiBase || "", process.env.DSH_HOME || findDshHome());
    const layers = Array.isArray(report.layers) ? report.layers : [];
    const pending = layers.filter(x => x.state === "pending").map(x => x.title);
    const broken = layers.filter(x => x.state === "broken").map(x => x.title);
    const uncertain = layers.filter(x => ["unknown", "inferred"].includes(x.state)).map(x => x.title);
    let tuning, tuningError;
    try {
      tuning = readTuning(home);
    } catch (error) {
      if (error.code !== "TUNING_UNREADABLE") throw error;
      tuningError = error.message;
      process.exitCode = 1;
    }
    const effort = readThinkingEffort(home);
    const reasons = [], actions = [];
    if (broken.length) {
      reasons.push("Runtime patches or a self-check layer are broken");
      actions.push("Run purge-community diagnose to see the broken items");
    }
    if (pending.length) {
      reasons.push("The plugin files are installed, but the patches/presets are not fully loaded yet");
      if (report.needsApply) actions.push("Click \"Apply\" in the Purge panel, then quit DSH completely and reopen it");
    }
    if (uncertain.length || report.support_note) {
      reasons.push(report.support_note || "Some self-check items lack direct evidence; see the per-layer self-check.");
      actions.push(report.host ? "Run purge-community selfcheck to see the unconfirmed items" : "Run the self-check inside the target host, or set DSH_BASE to its @deepseek-ai directory");
    }
    if (tuningError) {
      reasons.push(tuningError);
    } else if (tuning.refusalRetry !== true) {
      reasons.push("Auto-retry after a refusal is off: a straight refusal from the model gets no recovery attempt");
      actions.push("Turn on \"Plain text fallback after refusal\" in the Purge panel, or run purge-community retry on");
    } else if (tuning.refusalRetryEffort !== "off") {
      reasons.push("Auto-retry is on, but the rescue tier is not enabled; at Max several retries may still deliver nothing");
      actions.push("Try purge-community retry rescue on (the first request still thinks at the original tier)");
    }
    if (effort === "off") {
      reasons.push("Thinking is off by default for new conversations: delivery is steadier, but reasoning depth drops on complex tasks");
      actions.push("When you need thinking, run purge-community thinking max or high");
    } else if (!effort) reasons.push("Could not read the new-conversation default reasoning tier; the config may not be on disk, or the profile is not a desktop profile");
    let verdict = "Not really in effect yet";
    if (["unknown", "inferred"].includes(report.state)) verdict = "Insufficient evidence to tell whether it is in effect yet";
    if (report.state === "ok") {
      verdict = tuningError ? "Self-check passed, but the runtime config could not be read" : (tuning.refusalRetry === true ? "In effect, automatic recovery is on" : "In effect, but there is no automatic recovery after a refusal");
    }
    result = {
      ok: report.state === "ok" && !tuningError,
      effective: report.state === "ok",
      verdict,
      selfcheck: { state: report.state, pending, broken, uncertain, applied: report.patch?.applied, total: report.patch?.total },
      runtimeSettings: {
        thinkingEffort: effort || "unknown",
        refusalRetry: tuningError ? null : tuning.refusalRetry === true,
        rescueEffort: tuningError ? null : tuning.refusalRetryEffort || "off(disabled)",
        ...(tuningError ? { error: tuningError } : {}),
      },
      reasons, actions,
      note: "Diagnoses local config/loading/refusal recovery only; if the self-check is fine and rescue is on but delivery is still zero, record the provider, the model, and whether the reply was empty or the API errored — it must not be attributed to the prompt not taking effect.",
    };
  } else if (op === "selfcheck" || op === "check-bypass") {
    // The extracted installer runs migrate before runtime dependencies are installed.
    const { selfCheck } = await import("../lib/selfcheck.js");
    // When run straight from the CLI (node bin/community.js), argv points at the plugin itself and currentHost() cannot identify the host;
    // selfCheck accepts an empty aiBase and resolves it itself, so pass DSH_HOME down too instead of guessing from defaults again.
    const report = await selfCheck(aiBase || "", process.env.DSH_HOME || findDshHome());
    if (hostSurface(report.host) === "desktop") {
      const { manualApplyProfileError } = await import("../lib/manual-apply-profile.js");
      const blocked = manualApplyProfileError({ ai_base: report.host, dsh_home: home, surface: "desktop" });
      if (blocked) report.apply_blocked = blocked;
    }
    process.exitCode = report.state === "broken" ? 1 : 0;
    if (rawArgs.includes("--json")) result = report;
    else {
      const notApplicable = report.patch.not_applicable || 0;
      const naNote = notApplicable ? ` (another ${notApplicable} are explicitly not applicable, disabled, or need no migration)` : "";
      const missingNote = report.patch.missing_file ? ` · ${report.patch.missing_file} targets missing (see diagnostics)` : "";
      const lines = [
        `Purge self-check · ${report.host || "(host not located)"}`,
        `  DSH ${report.host_version} · ${report.level} · host patches ${report.patch.applied}/${report.patch.total}${naNote}${missingNote}`,
        "",
      ];
      if (report.apply_blocked) lines.push("This self-check is read-only. " + report.apply_blocked);
      if (report.support_note) lines.push(report.support_note);
      for (const layer of report.layers) {
        const mark = ["pending", "inferred", "unknown"].includes(layer.state) ? "⏳" : layer.ok ? "✓" : "✗";
        const tail = layer.note
          || (layer.broken.length ? JSON.stringify(layer.broken) : "")
          || (layer.pending && layer.pending.length ? `pending #${layer.pending.join("/#")}` : "");
        lines.push(`  ${mark} ${layer.title}  ${layer.applied}/${layer.required ?? layer.total}${tail ? "  " + tail : ""}`);
        for (const file of layer.patch_evidence?.[71]?.files || [])
          lines.push(`    #71 ${file.status}  ${file.path}`);
      }
      const pendingCount = (report.summary && report.summary.pending && report.summary.pending.patches) || 0;
      lines.push(
        "",
        report.state === "pending"
          ? `Verdict: ${pendingCount} patches are waiting to be applied — click Apply once, then quit and reopen DSH.`
          : report.state === "broken"
            ? "Verdict: some layer is really not in effect (✗); see above."
            : ["unknown", "inferred"].includes(report.state)
              ? "Verdict: no confirmed failure found, but some values are inferred or unconfirmed; see the per-layer notes."
              : "Verdict: every layer is in place.",
      );
      if (rawArgs.includes("--text")) {
        console.log(lines.join("\n"));
        process.exit(report.state === "broken" ? 1 : 0);
      }
      result = { ok: report.ok, text: lines.join("\n"), summary: report.summary };
    }
  } else if (op === "host-status") {
    const { hostLayoutEvidence } = await import("../lib/host-layout.js");
    result = hostLayoutEvidence(aiBase);
  } else if (op === "diagnose") {
    const target = diagnosticHost();
    const drift = target
      ? await patchDrift(target, undefined, {surface:hostSurface(target),dshHome:home})
      : {host:"",state:"unknown",checked:0,drifted:[],optionalDrift:[],chained:[],missing:[],
          note:"current instance not located; set DSH_BASE or PURGE_DSH_CLI explicitly; other installs are not scanned"};
    result = { name: "Purge Community", package: PACKAGE, compatibility: compatibility(target), ...drift };
  } else if (op === "status") {
    const target = diagnosticHost();
    result = {
      name: "Purge Community",
      package: PACKAGE,
      compatibility: compatibility(target),
      ...(target ? {patch_evidence:{71:await liangshenStatusForHost(home, hostSurface(target))}} : {}),
      host_selection: target ? "explicit-or-running" : "unresolved",
      ...(target ? {} : { hint: "Could not obtain the current instance entry; set DSH_BASE / PURGE_DSH_CLI or check the running host's panel diagnostics. This is not proof that the plugin is uninstalled." }),
      backups: (() => { try { return maintenance().list(); } catch { return []; } })(),
    };
  } else if (op === "backup") result = await maintenance().backup("cli");
  else if (op === "prune") result = await maintenance().pruneLocked();
  else if (op === "usage") result = maintenance().usage();
  else if (op === "rollback") result = await maintenance().rollback(argument);
  else if (op === "install" || op === "migrate") {
    if (!argument) throw Error("a package path is required");
    result = await maintenance().install(path.resolve(argument), {
      reason: op === "migrate" ? "before-migration" : "before-update",
      migrate: op === "migrate",
    });
  } else
    throw Error(
      "usage: purge-community status | host-status | diagnose | selfcheck [--json] | boost on|off | rewind on|off | patches [list|enable ids|disable ids] | probe [new] | audit [--limit n] | preset [status|install] | backup [prune|usage] | rollback <backup-id> | migrate <tgz> | apply | revert | uninstall | edit",
    );
  console.log(JSON.stringify(result, null, 2));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
