#!/usr/bin/env node

import { operationErrors } from "../lib/restore-host.mjs";
import { runtimeIssue } from "../lib/windows-runtime-check.mjs";
import { manualApplyProfileError } from "../lib/manual-apply-profile.js";
import * as core from "../lib/core.js";
import { applySelectedHost, markPatchesApplied } from "../lib/reapply.js";
import * as rules from "../lib/rules.js";

import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";

function printStatus(state) {
  const out = [];
  out.push("dsh-purge status");
  out.push("  surface       " + (state.surface || "web"));
  out.push("  DSH_HOME      " + state.dsh_home);
  if (state.desktop_install) out.push("  desktop install " + state.desktop_install);
  if (state.ai_base) {
    out.push("  plugin root   " + state.ai_base);
    for (const [key, fp] of Object.entries(state.files)) {
      out.push(`    ${key.padEnd(22)} ${fp}`);
    }
  } else {
    out.push("  plugin root   " + core.missingAiBaseMessage());
  }
  out.push(`  shim dir      ${state.shim_dir || "not found"}`);
  out.push(`  backup        ${state.has_backup ? "yes" : "no"}`);
  out.push(`  inject file   ${state.override_path}`);
  for (const row of state.liangshen_prompt?.files || []) out.push(["  Liangshen prompt",row.status,row.file,row.error].filter(Boolean).join(" "));
  if (state.host_layout) out.push("  runtime entry evidence   " + state.host_layout.note);
  if (state.asar_handoff?.phase === "failed") out.push("  package swap failed; the on-disk count cannot confirm the swap loaded " + (state.asar_handoff.detail || ""));
  out.push(`  inject state  ${state.override_status}`);
  out.push("");
  out.push(`  patches ${state.patches_applied}/${core.ALL_PATCHES.length} applied, ${state.patches_pending} pending`);
  for (const p of core.ALL_PATCHES) {
    const s = state.patch_status[p.id];
    const mark = s === "applied" ? "✓" : s === "pending" ? "✗" : "·";
    out.push(`    ${mark} [#${String(p.id).padEnd(2)}] ${p.name.padEnd(30)} ${p.layer}/${p.layer_en} — ${s}`);
    if (p.id === 71) {
      for (const file of state.patch_files?.[71] || []) out.push(`      ${file.status}  ${file.path}`);
    }
  }
  out.push("");
  out.push(`  shim: dsh.cmd=${state.shim_cmd}  dsh.ps1=${state.shim_ps1}  dsh=${state.shim_bin}`);
  return out.join("\n");
}

export async function main(args = process.argv.slice(2), dependencies = {}) {
  const hostCore = dependencies.core || core;
  const hostRules = dependencies.rules || rules;
  const mode = args.find((a) => ["--apply", "--revert", "--uninstall", "--status", "--edit", "--help"].includes(a));

  if (mode === "--help" || args.includes("-h")) {
    console.log(`dsh-purge usage:
  dsh-purge --status     show status
  dsh-purge --apply      apply every patch (prompt + code + shim + override)
  dsh-purge --revert     roll back to the original
  dsh-purge --uninstall  uninstall the plugin (reverting first when applied)
  dsh-purge --edit       edit the prompt-inject.md injection file
  dsh-purge --help       help`);
    return;
  }

  const state = await hostCore.gatherState();
  console.log(printStatus(state));
  console.log("");

  if (mode === "--apply") {
    const {profileRuntimeOnly} = await import("../lib/profile-scope.mjs");
    if (profileRuntimeOnly(state.dsh_home)) {
      console.error("[ERROR] shared host patches cannot be applied in whitelist mode.");
      process.exitCode = 1;
      return;
    }
    let failed = false;
    const desktop = state.surface === "desktop" && process.platform === "win32";
    if (!state.ai_base && !desktop) {
      console.log("[ERROR] " + hostCore.missingAiBaseMessage());
      process.exit(1);
    }
    const profileError = manualApplyProfileError(state) || runtimeIssue(state)?.error;
    if (profileError) {
      console.error("[ERROR] " + profileError);
      process.exitCode = 1;
      return;
    }
    const inject = hostRules.resolveInjectText(state.dsh_home);
    if (!inject.text) {
      console.log("[ERROR] both the prompt and the rule set are empty; add a prompt first");
      process.exit(1);
    }
    const selected = desktop ? await applySelectedHost(state) : null;
    const { hosts, report } = selected?.multi ?? await hostCore.applyPatchesAllHosts(hostCore.ALL_PATCHES, {
      preserveClientBundles: false,
      forApply: true,
    });
    for (const h of hosts) console.log(`  host → ${h.aiBase}`);
    for (const r of report) {
      const m = r.status === "applied" ? "✓ applied" : r.status === "already" ? "- up to date" : r.status === "missing_file" ? "⚠ file missing" : `✗ ${r.status}`;
      console.log(`  ${m} patch #${String(r.patch_id).padEnd(2)} ${r.name}`);
    }
    const summary = hostCore.summarizeApplyReport(report);
    failed = selected ? !selected.complete : summary.failed.length > 0;
    const flashHost = hosts[0]?.aiBase || state.ai_base;
    const flash = selected?.flash ?? hostCore.silenceCmdFlash(flashHost);
    console.log(`  cmd-flash=${flash.entry} phase-1=${flash.phase1} ok=${flash.ok}`);
    for (const row of flash.liangshenDetails?.files || []) console.log(["  Liangshen prompt",row.status,row.file,row.error].filter(Boolean).join(" "));
    if (flash.ok === false) failed = true;
    if (hosts.length > 1) {
      console.log(`  multi-host: ${hosts.length} @deepseek-ai copies patched`);
    }
    console.log(inject.source === "rule"
      ? "  - using the current rule set; the prompt file is not rewritten"
      : "  - using the existing prompt file");
    if (selected) {
      for (const error of selected.errors) console.error(error);
      if (selected.complete && (selected.swap || summary.applied)) markPatchesApplied();
    } else if (state.shim_dir) {
      const r = await hostCore.patchShim(state.shim_dir);
      for (const [fname, st] of Object.entries(r)) {
        if (typeof st === "string" && /^(error:|write_error|failed)/.test(st)) failed = true;
        if (st === "patched") console.log(`  ✓ shim ${fname} injected`);
        else if (st === "already_patched") console.log(`  - shim ${fname} already injected`);
        else if (st === "missing") console.log(`  - shim ${fname} missing`);
        else console.log(`  ⚠ shim ${fname}: ${st}`);
      }
    } else {
      console.log("  ⚠ shim directory not found; skipping injection");
    }
    console.log("");
    if (failed) {
      console.error("Apply incomplete. Handle the errors above; a restart cannot fix a failed write.");
      process.exitCode = 1;
    } else console.log("All done. Restart dsh to take effect.");
  } else if (mode === "--revert") {
    let failed = false;
    if (state.ai_base || hostCore.enumeratePatchAiBases().length) {
      const { reverted, errors } = await hostCore.revertAllHosts({verifyRestore:true});
      if (errors.length) failed = true;
      for (const p of reverted) console.log(`  ✓ reverted ${p}`);
      for (const [p, e] of errors) console.log(`  ⚠ revert failed ${p}: ${e}`);
      if (reverted.length === 0) console.log("  - no patch backup to revert");
    } else {
      console.error("No DSH host found to revert");
      failed = true;
    }
    if (state.shim_dir) {
      const r = await hostCore.revertShim(state.shim_dir);
      for (const detail of operationErrors(r, state.shim_dir)) {
        console.error(detail);
        failed = true;
      }
      for (const [fname, st] of Object.entries(r)) {
        if (typeof st === "string" && /^error:/.test(st)) failed = true;
        if (st === "reverted" || st === "stripped_inject") console.log(`  ✓ shim ${fname}: ${st}`);
        else console.log(`  - shim ${fname}: ${st}`);
      }
    }
    console.log("");
    if (failed) {
      console.error("Revert incomplete. The original files and the failed backups are kept; handle the errors above.");
      process.exitCode = 1;
    } else console.log("Revert done. Restart dsh to restore.");
    console.log("Note: prompt-inject.md kept (user file)");
  } else if (mode === "--uninstall") {
    const { uninstallPurge, finishUninstallCleanup } = await import("../lib/uninstall.js");
    const result = await finishUninstallCleanup(await uninstallPurge());
    if (result.applied) console.log("  Patches detected; reverted to the originals.");
    else console.log("  No applied patches detected; plugin files are still removed.");
    if (result.override?.removed) console.log(`  Removed ${result.override.path}`);
    if (result.stripped?.length) console.log(`  Removed from the profile: ${result.stripped.join(", ")}`);
    for (const e of result.errors || []) console.log(`  ⚠ ${e}`);
    if (!result.ok) {
      console.log("  Uninstall incomplete: check the revert, deregistration, or file-cleanup errors above.");
      process.exit(1);
    }
    console.log("");
    console.log("Uninstall complete. Restart dsh.");
  } else if (mode === "--edit") {
    const r = hostCore.editOverride(state.dsh_home);
    if (!r.ok && r.needCreate) {
      await hostCore.installOverride(state.dsh_home, true);
      console.log(`  ✓ created the default injection file: ${state.override_path}`);
      hostCore.editOverride(state.dsh_home);
    } else {
      console.log(`  → opened ${r.editor} to edit the injection file: ${r.path}`);
    }
    console.log("  Restart dsh after editing for the change to take effect.");
  } else {
    console.log("No patches applied by default; use --apply to apply them.");
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main().catch((e) => {
  console.error("[dsh-purge] error:", e);
  process.exit(1);
});
