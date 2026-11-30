/**
 * DSH NEXT host family (the third-party desktop shell `dsh-desktop-next`).
 *
 * Design constraints (from review feedback):
 *  1. Trust package evidence only: the root `package.json` must have `name` + `main`; never
 *     look at the exe filename;
 *  2. Kept entirely separate from the official `@deepseek-ai/dsh-desktop-host` family, so it
 *     never enters `QUALIFIED_HOST_VERSIONS` qualification and never changes the failure
 *     semantics of the official path;
 *  3. Layout differences are documented here: in NEXT, `@deepseek-ai` lives in the app root
 *     `node_modules/`, with no official-style `dsh/node_modules/` prefix.
 */
import path from "node:path";

export const NEXT_FAMILY = Object.freeze({
  id: "dsh-desktop-next",
  product: "DSH NEXT",
  // Separate family: its patch anchors have no per-entry regression, so it skips official
  // qualified classification
  qualified: false,
});

/** Whether that package.json belongs to the NEXT family (third-party desktop shell). */
export function isNextPackage(meta) {
  return Boolean(meta) && meta.name === NEXT_FAMILY.id;
}

/** Turn the root package.json into an identity object; same return shape as the official identity. */
export function nextIdentity(meta) {
  if (!isNextPackage(meta)) return null;
  return {
    kind: "next",
    family: NEXT_FAMILY.id,
    product: NEXT_FAMILY.product,
    package: meta.name,
    version: typeof meta.version === "string" ? meta.version : "",
  };
}

/** NEXT's @deepseek-ai can only sit in these two places (the unpacked dir wins over the archive bypass). */
export function nextAiBaseCandidates(resources) {
  if (!resources) return [];
  return [
    path.join(resources, "app", "node_modules", "@deepseek-ai"),
    path.join(resources, "app.asar.unpacked", "node_modules", "@deepseek-ai"),
  ];
}

/** Where NEXT's official CLI repair would live (used to decide whether "repair really does not apply"). */
export function nextCliShim(resources) {
  return resources ? path.join(resources, "runtime", "cli", "bin", "dsh") : "";
}

/**
 * CLI repair verdict. NEXT has no official-style `runtime/cli/bin/dsh` shim:
 *  - no shim → explicitly notApplicable, `ok` stays false (we truly did not repair or verify it);
 *  - a shim that is there anyway → unknown variant, treat as failure and let the caller stop and
 *    swap the package.
 * Never return `ok: true` to express "skipped".
 */
export function nextCliRepairVerdict({ shimExists = false } = {}) {
  if (shimExists) {
    return {
      ok: false,
      notApplicable: false,
      status: "unsupported_family",
      reason: "next_family_cli_shim_present_but_unsupported",
    };
  }
  return {
    ok: false,
    notApplicable: true,
    status: "not_applicable",
    reason: "next_family_has_no_runtime_cli",
  };
}
