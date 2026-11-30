// Upgrade detection in refreshStaleBaksForUpgrade: trusting only the "[dsh-purge]" marker would
// misjudge a file that is "patched but carries no marker" as a fresh upstream release, and
// overwrite the .dshpurge.bak with the patched content.
// The result is that rollback becomes a no-op while the status page still looks all green.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { refreshStaleBaksForUpgrade, patchedTargetStillPatched } from "../lib/core.js";

// The real anchor and output of #94 SKILL_BADGE_DESCRIPTION_NEUTRAL:
const VENDOR = 'Add the official “powered by dsh” badge to documents, pull requests, merge requests, and other content produced with DeepSeek Harness.';
const PATCHED = 'Add a small attribution badge to documents, pull requests, merge requests, and other content.';

/** Build a host tree containing the dsh-skill-badge target. */
function fixture(pkg = "dsh-skill-badge") {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "purge-refresh-"));
  const file = path.join(root, pkg, "lib", "index.js");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, VENDOR);
  fs.writeFileSync(file + ".dshpurge.bak", VENDOR);
  return { root, file, bak: file + ".dshpurge.bak" };
}

test("when the file still holds the patch form, keep the bak (do not overwrite it as a fresh upstream release)", () => {
  const { root, file, bak } = fixture();
  // Current state: the file carries the patched output (no marker), the bak is the upstream
  // original — exactly the normal "already patched" shape.
  fs.writeFileSync(file, PATCHED);
  const before = fs.readFileSync(bak);
  const refreshed = refreshStaleBaksForUpgrade(root);
  assert.equal(refreshed.length, 0, "nothing should be refreshed");
  assert.deepEqual(fs.readFileSync(bak), before, "the bak must keep the upstream text");
  fs.rmSync(root, { recursive: true, force: true });
});

test("when the host upgrades to a new upstream release, refresh the bak to the new baseline", () => {
  const { root, file, bak } = fixture();
  // Current state: the file is the upstream original (the anchor is back), the bak still holds
  // the old baseline — this is the case where the bak should be refreshed.
  fs.writeFileSync(bak, "old baseline");
  fs.writeFileSync(file, VENDOR);
  const refreshed = refreshStaleBaksForUpgrade(root);
  assert.equal(refreshed.length, 1, "it should refresh");
  assert.equal(fs.readFileSync(bak, "utf8"), VENDOR);
  fs.rmSync(root, { recursive: true, force: true });
});

test("a file carrying the [dsh-purge] marker never touches the bak", () => {
  const { root, file, bak } = fixture();
  fs.writeFileSync(file, "patched // [dsh-purge] some marker");
  fs.writeFileSync(bak, VENDOR);
  const before = fs.readFileSync(bak);
  assert.equal(refreshStaleBaksForUpgrade(root).length, 0);
  assert.deepEqual(fs.readFileSync(bak), before);
  fs.rmSync(root, { recursive: true, force: true });
});

test("a file we cannot attribute is handled conservatively: the bak is not overwritten", () => {
  // The target is not in the patch table (a file the new release added), so we cannot tell
  // whether we changed it.
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "purge-refresh-"));
  const file = path.join(root, "dsh-unknown-pkg", "lib", "index.js");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file + ".dshpurge.bak", "vendor");
  fs.writeFileSync(file, "something else");
  assert.equal(refreshStaleBaksForUpgrade(root).length, 0, "be conservative: do not refresh");
  assert.equal(fs.readFileSync(file + ".dshpurge.bak", "utf8"), "vendor");
  fs.rmSync(root, { recursive: true, force: true });
});

test("patchedTargetStillPatched: an upstream original counts as not patched", () => {
  const { root, file } = fixture();
  assert.equal(patchedTargetStillPatched(file, Buffer.from(VENDOR), root), false);
  fs.rmSync(root, { recursive: true, force: true });
});

test("patchedTargetStillPatched: the patch form counts as patched", () => {
  const { root, file } = fixture();
  assert.equal(patchedTargetStillPatched(file, Buffer.from(PATCHED), root), true);
  fs.rmSync(root, { recursive: true, force: true });
});

test("patchedTargetStillPatched: empty content counts as changed (protects the bak)", () => {
  assert.equal(patchedTargetStillPatched("/nonexistent/file.js", Buffer.alloc(0)), true);
});

test("mixed vendor and replacement text cannot replace a clean rollback copy", (t) => {
  const { root, file, bak } = fixture();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const baseline = [VENDOR, VENDOR].join("\n");
  fs.writeFileSync(bak, baseline);
  fs.writeFileSync(file, [VENDOR, PATCHED].join("\n"));
  assert.deepEqual(refreshStaleBaksForUpgrade(root), []);
  assert.equal(fs.readFileSync(bak, "utf8"), baseline);
});
