// The armor-break contract: these 25 entries are the "gates". If anyone (including later optimizations) changes them,
// the fingerprints change and CI goes red — touching them requires a stated reason and updated fingerprints here.
// Quality optimizations may only touch non-gate patches (such as the removed #18/#19).
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { ALL_PATCHES, patchEnabled } from "../lib/core.js";

const GATE_FINGERPRINTS = {
  5: "13e205e4c8f319e3",
  6: "5d03a6507943f586",
  7: "2e490a6fd7e2a07e",
  8: "004ed85a11810181",
  9: "e1f2c1fa551e2fa0",
  10: "1e1197b70cd4bcd9",
  11: "f732bb54043fe3f6",
  12: "e7e94c2c5d5d6e0f",
  // 0.2.2-rc.3: add the identical bypass for SandboxEscalationError; the
  // three checks and the replacement text are unchanged.
  13: "439a5b6d85c9eecb",
  14: "7aec29a1b4b82ddb",
  15: "68bd19d2e61b65bb",
  16: "9698a6c3b4e9e7ba",
  // rc.5 has its own editIntent body instead of the shared edit/delete method.
  17: "19bdb473d05f28c9",
  30: "c844cddcc7933514",
  31: "f80165c28dc19a5e",
  34: "1ecd46f5b4067b0f",
  35: "eab9ef59d3ca00b8",
  36: "fd8e27dd7b1b21b3",
  59: "fc2fc00d258210b1",
  60: "9e13ac2da676e434",
  // Accept the same native sentence after #93 has removed its branding.
  61: "c175ed1d70acf41d",
  63: "b92dd05efb4ba817",
  66: "a97a223234457fee",
  // 1.6.74: correct the literal newline escape and migrate only its malformed
  // output; the two existing message-length conditions are unchanged.
  67: "1cb9cbbaf23fb2d8",
  // 0.3.0-rc.2: add the current decision.messages loop anchor; semantics and
  // guard behaviour of the existing replacements are unchanged.
  68: "3a04fb145ba1ee89",
};

function fingerprint(patch) {
  const shape = JSON.stringify({
    name: patch.name,
    replacements: (patch.replacements || []).map((r) => ({
      p: String(r.pattern).slice(0, 400),
      r: String(r.replace).slice(0, 400),
    })),
  });
  return crypto.createHash("sha256").update(shape).digest("hex").slice(0, 16);
}

// The permission / sandbox / approval patches are removed from this build entirely (DSH's native danger-full-access +
// approval policy: never achieves the same thing), their fingerprints are gone with them, and they are no longer asserted to exist.
const REMOVED_PERMISSION_IDS = new Set([6, 7, 8, 9, 10, 13, 14, 15, 16, 35, 51, 59, 60, 62]);

test("remaining bypass gates exist with unchanged semantics", () => {
  const byId = new Map(ALL_PATCHES.map((p) => [p.id, p]));
  const problems = [];
  let asserted = 0;
  for (const [id, expected] of Object.entries(GATE_FINGERPRINTS)) {
    if (REMOVED_PERMISSION_IDS.has(Number(id))) continue;
    const patch = byId.get(Number(id));
    if (!patch) {
      problems.push(`#${id} missing`);
      continue;
    }
    asserted += 1;
    const actual = fingerprint(patch);
    if (actual !== expected) problems.push(`#${id} ${patch.name} changed (${expected} -> ${actual})`);
  }
  assert.deepEqual(problems, [], problems.join("; "));
  assert.equal(asserted, 13, "after deleting the 12 permission patches the fingerprint table should still assert 13 entries");
});

test("removed permission patches are really gone", () => {
  const byId = new Map(ALL_PATCHES.map((p) => [p.id, p]));
  for (const id of REMOVED_PERMISSION_IDS) {
    assert.equal(byId.has(id), false, `#${id} should have been removed from ALL_PATCHES`);
  }
  assert.equal(
    ALL_PATCHES.filter((p) => p && p.permissionOverride).length,
    0,
    "no permissionOverride patch should be left behind",
  );
});

test("quality-reducing patches stay opt-in and off by default", () => {
  // #18/#19 turn off context protection (repeated-call reminders, tool-result trimming), not gates.
  // They exist as disabledByDefault: they can be turned on explicitly, but by default they never write into the host.
  for (const id of [18, 19]) {
    const patch = ALL_PATCHES.find((p) => p.id === id);
    assert.ok(patch, `#${id} should exist as an opt-in patch`);
    assert.equal(patch.disabledByDefault, true, `#${id} must stay off by default`);
    assert.equal(patchEnabled(patch, []), false, `#${id} must not apply without an explicit opt-in`);
  }
});
