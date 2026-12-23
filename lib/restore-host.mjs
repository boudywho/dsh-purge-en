import { resolveInstance } from "./instance.js";
import * as core from "./core.js";
import { manualApplyProfileError } from "./manual-apply-profile.js";
import { beginTransition, pauseState } from "./pause-state.mjs";

// Old launchers report strings, Desktop returns a list of cleanup outcomes,
// and individual files can carry their own error alongside a successful peer.
export function operationErrors(value, label = "") {
  if (typeof value === "string") {
    return /^(?:error(?:_\w+)?|\w+_failed|external_bak_stale|kept_in_bin_bak)(?:$|:)/i.test(
      value,
    )
      ? [label + " · " + value]
      : [];
  }
  if (!value || typeof value !== "object") return [];
  const here = value.file || value.dir || label;
  const details = Object.entries(value).flatMap(([key, item]) => {
    if (key === "error" && item) return [here + " · " + item];
    if (["file", "dir"].includes(key)) return [];
    return operationErrors(item, here ? here + "/" + key : key);
  });
  if (!details.length && value.ok === false) details.push(here + " · operation failed");
  return details;
}

export async function restoreHost(ctx, pause = false, io = core) {
  const failed = [];
  let restored = 0,
    shim,
    flash;
  try {
    // Use the same target the owner sees on the status page. In particular,
    // do not fall back to another desktop when a selected host is incomplete.
    const target = resolveInstance();
    if (!target.resolved)
      throw Error(target.reason || io.missingAiBaseMessage());
    const state = await io.gatherState({
      aiBase: target.host,
      surface: target.surface,
    });
    const guard = manualApplyProfileError(state);
    if (guard) throw Error(guard);
    if (!state.ai_base) throw Error(io.missingAiBaseMessage());
    const finish = pause ? beginTransition(ctx, "restoring") : null;
    const result = await io.revertAll(state.ai_base, { verifyRestore: true });
    restored = result.reverted.length;
    for (const [file, error] of result.errors)
      failed.push(file + " · " + error);
    shim = await io.revertAllShims();
    failed.push(...operationErrors(shim, "launcher"));
    if (pause) {
      flash = io.revertCmdFlash(state.ai_base, state.dsh_home);
      failed.push(...operationErrors(flash, "startup helper files"));
    }
    if (!failed.length) finish?.();
  } catch (e) {
    failed.push(e.message || String(e));
  }
  const ok = failed.length === 0;
  const note = pause
    ? "Host restore complete. Quit completely and reopen DSH to stop the running features. Personal configuration was kept."
    : "Quit completely and reopen DSH to load the restored files. The plugin is still enabled; personal configuration was kept.";
  const error =
    (pause ? "Full disable did not finish" : "Restore did not finish") +
    "; restored " +
    restored +
    " files.\n" +
    failed.join("\n");
  return {
    ok,
    complete: ok,
    paused: pauseState(ctx).paused,
    reverted: restored,
    errors: failed.length,
    failed,
    shim,
    flash,
    ...(ok ? { note } : { error }),
  };
}
