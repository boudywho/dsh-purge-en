// 1.7.18: permission patches and context management moved from "opt in one by one" to "two group switches".
//
// Changes on this branch: the permission / sandbox / approval patches (#6 #7 #8 #9 #10 #13 #14 #15
// #16 #35 #51 #59 #60 #62) have been removed wholesale — their effect is fully achievable with
// DSH's native danger-full-access + approval policy: never, so there is no need to rewrite host
// source. This file therefore keeps only the assertions for the **context management** switch;
// the `permissionPatches` field still exists in tuning as a compatibility field, but it no longer
// affects any patch.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ALL_PATCHES, patchEnabled } from "../lib/core.js";
import { TUNING_DEFAULTS, readTuning, writeTuning } from "../lib/tuning.js";
import { removeTreeNoFollowSync } from "../lib/remove-tree.js";

const patch = (id) => ALL_PATCHES.find((p) => p.id === id);

function home() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "purge-gate-"));
  fs.mkdirSync(path.join(root, "dsh-purge"), { recursive: true });
  return { root, close: () => removeTreeNoFollowSync(root) };
}

test("permission patches are gone: none of the 14 permission patches is in ALL_PATCHES", () => {
  for (const id of [6, 7, 8, 9, 10, 13, 14, 15, 16, 35, 51, 59, 60, 62]) {
    assert.equal(patch(id), undefined, `#${id} should have been removed`);
  }
  assert.equal(
    ALL_PATCHES.filter((p) => p && p.permissionOverride).length,
    0,
    "there should be no permissionOverride patch left",
  );
});

test("default: context management is off", () => {
  assert.equal(TUNING_DEFAULTS.contextManagement, false);
  assert.equal(patchEnabled(patch(18), { contextManagement: false }), false);
  assert.equal(patchEnabled(patch(19), { contextManagement: false }), false);
});

test("the context management switch works independently of permissionPatches", () => {
  const permOff = { permissionPatches: false, contextManagement: false };
  assert.equal(patchEnabled(patch(17), permOff), true, "a non-permission patch is unaffected by the permission switch");
  assert.equal(patchEnabled(patch(18), permOff), false);

  const permOnCtxOff = { permissionPatches: true, contextManagement: false };
  assert.equal(patchEnabled(patch(18), permOnCtxOff), false);

  const both = { permissionPatches: true, contextManagement: true };
  assert.equal(patchEnabled(patch(18), both), true);
  assert.equal(patchEnabled(patch(19), both), true);
});

test("the legacy form (an array list) keeps its semantics, so the CLI and old tests still work", () => {
  assert.equal(patchEnabled(patch(18), []), false);
  assert.equal(patchEnabled(patch(18), [18]), true);
});

test("readTuning migrates the old extraPatches #18/#19 to contextManagement=true", () => {
  const h = home();
  try {
    fs.writeFileSync(
      path.join(h.root, "dsh-purge", "tuning.json"),
      JSON.stringify({ refusalRetry: true, extraPatches: [19] }),
    );
    const tuning = readTuning(h.root);
    assert.equal(tuning.contextManagement, true);
    assert.deepEqual(tuning.extraPatches, [19], "the list itself is not emptied, the CLI can still read it");
  } finally {
    h.close();
  }
});

test("permissionPatches is readable and writable as a compatibility field, but no longer affects patch decisions", () => {
  const h = home();
  try {
    writeTuning({ permissionPatches: false, contextManagement: true }, h.root);
    const tuning = readTuning(h.root);
    assert.equal(tuning.permissionPatches, false);
    assert.equal(tuning.contextManagement, true);
    assert.equal(tuning.boost, true);

    writeTuning({ permissionPatches: true }, h.root);
    const back = readTuning(h.root);
    assert.equal(back.permissionPatches, true);
    assert.equal(back.contextManagement, true, "fields that are not passed keep their current value");
  } finally {
    h.close();
  }
});

test("disabling extraPatches #18/#19 from the CLI and disabling contextManagement from the panel both really turn them off", () => {
  const h1 = home();
  try {
    writeTuning({ extraPatches: [18, 19] }, h1.root);
    assert.equal(readTuning(h1.root).contextManagement, true);

    const afterCliDisable = writeTuning({ extraPatches: [] }, h1.root);
    assert.equal(afterCliDisable.contextManagement, false);
    assert.deepEqual(afterCliDisable.extraPatches, []);
    assert.equal(patchEnabled(patch(18), afterCliDisable), false);
    assert.equal(patchEnabled(patch(19), afterCliDisable), false);
  } finally {
    h1.close();
  }

  const h2 = home();
  try {
    fs.writeFileSync(
      path.join(h2.root, "dsh-purge", "tuning.json"),
      JSON.stringify({ refusalRetry: true, extraPatches: [18, 19, 99] }),
    );
    const afterUiOff = writeTuning({ contextManagement: false }, h2.root);
    assert.equal(afterUiOff.contextManagement, false);
    assert.deepEqual(afterUiOff.extraPatches, [99], "strip only #18/#19 and keep other opt-in ids");
    assert.equal(patchEnabled(patch(18), afterUiOff), false);
    assert.equal(patchEnabled(patch(19), afterUiOff), false);
  } finally {
    h2.close();
  }
});
