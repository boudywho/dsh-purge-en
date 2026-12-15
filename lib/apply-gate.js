// Keep the 1.7.27 export for existing callers. Manual entry points import
// the guard directly so that an older cached gate cannot omit it.
export { manualApplyProfileError } from "./manual-apply-profile.js";

/**
 * CLI repair gate in front of a package swap.
 *
 * The original implementation treated `ok===true` from `repairOfficialCliAfterUnpack()` as both
 * "repaired" and "nothing to repair", so third-party families could only continue the swap by forging `ok:true`.
 * Here the two meanings are split apart:
 *  - `ok === true`            actually repaired
 *  - `notApplicable === true` explicitly not applicable (we did nothing, and continuing is allowed)
 *  - anything else            failure: keep the archive, abort the swap
 */

export function cliRepairBlocksApply({ handoff = null, sealed = false, cliRepair = null } = {}) {
  if (!handoff || !sealed) return false;
  if (!cliRepair) return true;
  if (cliRepair.ok === true) return false;
  if (cliRepair.notApplicable === true) return false;
  return true;
}

/** Normalized description for the panel/log, so a "skip" is never displayed as a "success". */
export function describeCliRepair(cliRepair = null) {
  if (!cliRepair) return { state: "missing", ok: false, notApplicable: false };
  if (cliRepair.ok === true) return { ...cliRepair, state: "repaired" };
  if (cliRepair.notApplicable === true) return { ...cliRepair, state: "not_applicable" };
  return { ...cliRepair, state: "failed" };
}
