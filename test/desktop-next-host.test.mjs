// Standalone regression tests for the NEXT host family (the third-party desktop shell dsh-desktop-next).
//
// Covers the automatable part of the four acceptance requirements:
//   - Identity: package evidence only; a bare exe or any other Electron app is rejected
//   - Instance selection: an explicit selector wins; pointing it at the wrong place errors out, it never falls back to another install
//   - Package swap: unpack-aside / leftover cleanup / commit and rollback / a failed commit leaves recover.json
//   - Recovery: a failed patch write never pretends to succeed; both the original text and the backup stay rollback-able
//
// Run: node --test test/desktop-next-host.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { desktopIdentity } from "../lib/desktop-identity.js";
import { isDesktopExecutable, repairOfficialCliAfterUnpack } from "../lib/desktop.js";
import { diagnosticHost, resolveInstance } from "../lib/instance.js";
import { cliRepairBlocksApply } from "../lib/apply-gate.js";
import {
  NEXT_FAMILY,
  isNextPackage,
  nextCliRepairVerdict,
  nextIdentity,
  nextAiBaseCandidates,
} from "../lib/next-host.js";
import * as core from "../lib/core.js";
import {
  extractAsarToSide,
  overlayAsarUnpacked,
  commitExtractedDir,
  renameAsarAside,
  newestPreservedDir,
} from "../lib/extract-asar.js";

// realpath normalization: on macOS os.tmpdir() returns /var/folders/..., while the implementation layer
// (the paths coming back from statSync / readdir) returns /private/var/folders/.... Without normalizing,
// the "expected path vs actual path" assertions fail spuriously on a Mac, independently of the implementation.
const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "dsh-purge-next-")));
const norm = (p) => String(p).split(path.sep).join("/");
const rm = (p) => fs.rmSync(p, { recursive: true, force: true });

function write(file, text = "") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}

/** Build a NEXT install: resources/app/{package.json,lib/main.js} */
function makeNextInstall(root, { name = NEXT_FAMILY.id, main = "lib/main.js", withMain = true, withAiBase = false } = {}) {
  const resources = path.join(root, "resources");
  const app = path.join(resources, "app");
  write(path.join(app, "package.json"), JSON.stringify({ name, version: "2.0.19-next", main }));
  if (withMain) write(path.join(app, main), "// main");
  write(path.join(root, "DSH NEXT.exe"));
  if (withAiBase) {
    for (const pkg of ["dsh-agent-instructions", "dsh-agent-loop", "dsh-system-prompt"]) {
      write(path.join(app, "node_modules", "@deepseek-ai", pkg, "package.json"), JSON.stringify({ name: pkg, version: "0.2.1-rc.2" }));
    }
    write(path.join(app, "node_modules", "@deepseek-ai", "dsh-agent-instructions", "lib", "index.js"), "// host");
  }
  return { root, resources, app, exe: path.join(root, "DSH NEXT.exe") };
}

/** Build an official bundled-host layout: resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host */
function makeOfficialInstall(root) {
  const resources = path.join(root, "resources");
  const host = path.join(resources, "app", "dsh", "node_modules", "@deepseek-ai", "dsh-desktop-host");
  write(path.join(host, "package.json"), JSON.stringify({ name: "@deepseek-ai/dsh-desktop-host", version: "0.2.1-rc.2", main: "lib/cli.js" }));
  write(path.join(host, "lib", "cli.js"), "// cli");
  write(path.join(root, "DSH Desktop.exe"));
  return { root, resources, exe: path.join(root, "DSH Desktop.exe") };
}

test("NEXT family: recognized only with complete package evidence, a different name or a missing entry point is rejected", () => {
  const good = makeNextInstall(path.join(TMP, "good"));
  const wrongName = makeNextInstall(path.join(TMP, "wrong-name"), { name: "some-other-electron-app" });
  const noMain = makeNextInstall(path.join(TMP, "no-main"), { withMain: false });

  assert.equal(desktopIdentity(good.resources).kind, "next");
  assert.equal(desktopIdentity(wrongName.resources), null);
  assert.equal(desktopIdentity(noMain.resources), null);
  assert.equal(isNextPackage({ name: NEXT_FAMILY.id }), true);
  assert.equal(nextIdentity({ name: NEXT_FAMILY.id, version: "2.0.19-next" }).product, "DSH NEXT");
  assert.equal(nextIdentity({ name: "@deepseek-ai/dsh-desktop-host" }), null);
});

test("the official bundled-host identity is unaffected by NEXT support", () => {
  const official = makeOfficialInstall(path.join(TMP, "official"));
  const found = desktopIdentity(official.resources);
  assert.equal(found.kind, "bundled-host");
  assert.equal(found.package, "@deepseek-ai/dsh-desktop-host");
});

test("isDesktopExecutable: package evidence only, a bare exe or another app is rejected", () => {
  const next = makeNextInstall(path.join(TMP, "exe-next"));
  const bare = path.join(TMP, "exe-bare");
  write(path.join(bare, "DSH NEXT.exe"));
  fs.mkdirSync(path.join(bare, "resources"), { recursive: true });
  const other = makeNextInstall(path.join(TMP, "exe-other"), { name: "some-other-electron-app" });

  assert.equal(isDesktopExecutable(next.exe), true);
  assert.equal(isDesktopExecutable(path.join(bare, "DSH NEXT.exe")), false);
  assert.equal(isDesktopExecutable(other.exe), false);
});

test("resolveInstance: an explicit selector wins, a wrong target errors out with no fallback", () => {
  const next = makeNextInstall(path.join(TMP, "resolve"), { withAiBase: true });
  const aiBase = path.join(next.app, "node_modules", "@deepseek-ai");

  const byEnv = resolveInstance({ env: { DSH_BASE: aiBase }, resourcesPath: next.resources, electron: "44.7.0", argv: [] });
  assert.equal(byEnv.resolved, true);
  assert.equal(byEnv.source, "DSH_BASE");
  assert.equal(norm(byEnv.host), norm(aiBase));

  const decoy = makeNextInstall(path.join(TMP, "resolve-decoy"));
  const bad = resolveInstance({ env: { DSH_BASE: decoy.root }, resourcesPath: next.resources, electron: "44.7.0", argv: [] });
  assert.equal(bad.resolved, false);
  assert.equal(norm(bad.host), norm(decoy.root));
  assert.equal(bad.source, "DSH_BASE");
  assert.notEqual(norm(bad.host), norm(aiBase));
  assert.match(bad.reason, /not a valid plugin root/);

  assert.throws(
    () => resolveInstance({ env: { PURGE_DSH_CLI: path.join(TMP, "nope", "dsh") }, argv: [] }),
    /PURGE_DSH_CLI/,
  );

  const byEntry = resolveInstance({ env: {}, resourcesPath: next.resources, electron: "44.7.0", argv: [] });
  assert.equal(byEntry.source, "process-entry");
  assert.equal(norm(byEntry.host), norm(aiBase));
  assert.equal(byEntry.family, "next");
});

test("diagnosticHost: with only a partial app.asar.unpacked it returns the expected path instead of treating a half-built tree as the host", () => {
  const next = makeNextInstall(path.join(TMP, "partial"));
  fs.mkdirSync(path.join(next.resources, "app.asar.unpacked", "node_modules", "@deepseek-ai", "dsh-agent-preset"), { recursive: true });
  const host = diagnosticHost({ resourcesPath: next.resources, electron: "44.7.0", env: {}, argv: [] });
  assert.equal(norm(host), norm(path.join(next.app, "node_modules", "@deepseek-ai")));
});

test("CLI repair: NEXT is notApplicable, while an official failure is still a failure", () => {
  const next = makeNextInstall(path.join(TMP, "cli"));
  const verdict = repairOfficialCliAfterUnpack(next.exe);
  assert.equal(verdict.ok, false);
  assert.equal(verdict.notApplicable, true);
  assert.equal(verdict.status, "not_applicable");

  const bareExe = path.join(TMP, "cli-bare", "DSH Desktop.exe");
  write(bareExe);
  const official = repairOfficialCliAfterUnpack(bareExe);
  assert.equal(official.ok, false);
  assert.notEqual(official.notApplicable, true);

  assert.equal(nextCliRepairVerdict({ shimExists: true }).status, "unsupported_family");
  assert.deepEqual(nextAiBaseCandidates(next.resources).length, 2);
});

test("swap gate: only notApplicable / a real repair / an unsealed package gets through", () => {
  const nextVerdict = { ok: false, notApplicable: true };
  assert.equal(cliRepairBlocksApply({ handoff: {}, sealed: true, cliRepair: nextVerdict }), false);
  assert.equal(cliRepairBlocksApply({ handoff: {}, sealed: true, cliRepair: { ok: true } }), false);
  assert.equal(cliRepairBlocksApply({ handoff: {}, sealed: true, cliRepair: { ok: false, reason: "not_official" } }), true);
  assert.equal(cliRepairBlocksApply({ handoff: {}, sealed: true, cliRepair: null }), true);
  assert.equal(cliRepairBlocksApply({ handoff: {}, sealed: false, cliRepair: null }), false);
});

/* ---------------- Package swap / recovery ---------------- */
function buildAsar(target, entries, unpacked = {}) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const files = {};
  const blobs = [];
  let offset = 0;
  const insert = (rel, info) => {
    const parts = rel.split("/");
    let node = { files };
    for (let i = 0; i < parts.length - 1; i++) {
      node.files[parts[i]] ??= { files: {} };
      node = node.files[parts[i]];
    }
    node.files[parts.at(-1)] = info;
  };
  for (const [rel, text] of Object.entries(entries)) {
    const buf = Buffer.from(text, "utf8");
    insert(rel, { size: buf.length, offset });
    blobs.push(buf);
    offset += buf.length;
  }
  for (const [rel, buf] of Object.entries(unpacked)) insert(rel, { size: buf.length, unpacked: true });
  const json = Buffer.from(JSON.stringify({ files }), "utf8");
  const headerSize = json.length + 10;
  const pre = Buffer.alloc(16);
  pre.writeUInt32LE(4, 0);
  pre.writeUInt32LE(headerSize, 4);
  pre.writeUInt32LE(json.length + 6, 8);
  pre.writeUInt32LE(json.length, 12);
  fs.writeFileSync(target, Buffer.concat([pre, json, Buffer.alloc(8 + headerSize - 16 - json.length), ...blobs]));
  for (const [rel, buf] of Object.entries(unpacked)) write(path.join(target + ".unpacked", rel), buf);
}

test("swap: unpack-aside / leftover cleanup / overlay / commit keeps the old directory", () => {
  const root = path.join(TMP, "swap");
  const asar = path.join(root, "app.asar");
  buildAsar(
    asar,
    { "package.json": JSON.stringify({ name: NEXT_FAMILY.id, main: "lib/main.js" }), "lib/main.js": "// m" },
    { "native/thing.node": Buffer.from("NATIVE") },
  );
  const dest = path.join(root, "resources", "app");
  write(path.join(dest, "package.json"), JSON.stringify({ version: "OLD" }));

  const side = extractAsarToSide(asar, dest);
  assert.ok(fs.existsSync(path.join(side.next, "lib/main.js")));
  assert.equal(fs.existsSync(path.join(side.next, "native/thing.node")), false);
  overlayAsarUnpacked(asar, side.next);
  assert.equal(fs.readFileSync(path.join(side.next, "native/thing.node"), "utf8"), "NATIVE");

  write(path.join(side.next, "stale.txt"), "junk");
  const side2 = extractAsarToSide(asar, dest);
  assert.equal(fs.existsSync(path.join(side2.next, "stale.txt")), false);

  const committed = commitExtractedDir(dest, side2.next);
  assert.ok(fs.existsSync(path.join(dest, "lib/main.js")));
  assert.match(fs.readFileSync(path.join(committed.prev, "package.json"), "utf8"), /OLD/);
});

test("swap: a failed commit leaves recover.json, the old directory survives and the new one can be retried", (t) => {
  const otherVolume = ["D:/", "E:/"].find((d) => fs.existsSync(d));
  if (!otherVolume) return t.skip("a second volume is required to produce EXDEV");
  const root = path.join(TMP, "commit-fail");
  const dest = path.join(root, "resources", "app");
  write(path.join(dest, "keep.txt"), "original");
  const nextDir = fs.mkdtempSync(path.join(otherVolume, "dsh-purge-next-"));
  write(path.join(nextDir, "package.json"), "{}");

  assert.throws(() => commitExtractedDir(dest, nextDir), /commitExtractedDir failed/);
  const recover = dest + ".dshpurge-recover.json";
  assert.ok(fs.existsSync(recover));
  const record = JSON.parse(fs.readFileSync(recover, "utf8"));
  assert.ok(record.error);
  assert.equal(fs.readFileSync(path.join(dest, "keep.txt"), "utf8"), "original");
  assert.ok(fs.existsSync(path.join(nextDir, "package.json")));
  rm(nextDir);
});

test("swap: an interrupted swap restores from .dshpurge-prev", () => {
  const app = path.join(TMP, "restore", "app");
  const prev = app + ".dshpurge-prev";
  write(path.join(prev, "package.json"), JSON.stringify({ version: "PREV" }));
  assert.equal(norm(newestPreservedDir(app)), norm(prev));
  core.restoreSealedExtract(app, prev);
  assert.match(fs.readFileSync(path.join(app, "package.json"), "utf8"), /PREV/);
});

test("swap: renaming the archive aside keeps app.asar.bak", () => {
  const asar = path.join(TMP, "rename", "app.asar");
  write(asar, "ARCHIVE");
  const moved = renameAsarAside(asar);
  assert.equal(moved.renamed, true);
  assert.equal(fs.existsSync(asar), false);
  assert.equal(fs.readFileSync(moved.bak, "utf8"), "ARCHIVE");
});

/* ---------------- Patch failure recovery ---------------- */
test("patch: a write failure errors out explicitly, original text and backup both stay rollback-able, and a retry succeeds after recovery", async () => {
  const home = path.join(TMP, "home");
  write(path.join(home, "profiles", "desktop", "package.json"), JSON.stringify({ name: "dsh-profile-desktop" }));
  const savedHome = process.env.DSH_HOME;
  const savedBase = process.env.DSH_BASE;
  process.env.DSH_HOME = home;

  const aiBase = path.join(TMP, "patch-host", "node_modules", "@deepseek-ai");
  for (const pkg of ["dsh-agent-instructions", "dsh-agent-loop", "dsh-system-prompt"]) {
    write(path.join(aiBase, pkg, "package.json"), JSON.stringify({ name: pkg, version: "0.2.1-rc.2" }));
  }
  const patch1 = core.ALL_PATCHES.find((p) => p.id === 1);
  const target = path.join(aiBase, "dsh-agent-instructions", "lib", "index.js");
  const original = patch1.replacements[0].pattern + ";";
  write(target, original);
  process.env.DSH_BASE = aiBase;
  try {
    const applied = await core.applyPatchesAllHosts([patch1], {});
    assert.equal(applied.report[0].status, "applied");
    assert.ok(fs.existsSync(target + ".dshpurge.bak"));
    assert.equal(fs.readFileSync(target + ".dshpurge.bak", "utf8"), original);
    assert.notEqual(fs.readFileSync(target, "utf8"), original);

    const reverted = await core.revertAll(aiBase);
    assert.equal((reverted.errors || []).length, 0);
    assert.equal(fs.readFileSync(target, "utf8"), original);

    // Force the patch write to fail: replace the target file with a directory of the same name.
    // chmod(0o444) is not enough — under POSIX rename only looks at directory permissions, so file bits cannot block the replacement,
    // the patch would then actually return applied, which is a broken fixture rather than a loose assertion.
    // revertAll clears the backup when it rolls back, so apply once more first to recreate a rollback-able original.
    await core.applyPatchesAllHosts([patch1], {});
    assert.ok(fs.existsSync(target + ".dshpurge.bak"), "a rollback-able backup must already exist before the injection fails");
    fs.rmSync(target);
    fs.mkdirSync(target);
    let failed = null;
    try {
      const run = await core.applyPatchesAllHosts([patch1], {});
      failed = run.report[0];
    } catch (error) {
      failed = { status: "throw:" + (error.code || error.message) };
    }
    assert.notEqual(failed.status, "applied");
    assert.equal(fs.statSync(target).isDirectory(), true, "a failed write must not alter the target's current state");
    assert.equal(fs.readFileSync(target + ".dshpurge.bak", "utf8"), original, "the backup must be the rollback-able original text");

    // Put it back into the unapplied state; the retry must really write (not report already)
    fs.rmdirSync(target);
    fs.writeFileSync(target, original);
    const retried = await core.applyPatchesAllHosts([patch1], {});
    assert.equal(retried.report[0].status, "applied");
  } finally {
    if (savedHome === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = savedHome;
    if (savedBase === undefined) delete process.env.DSH_BASE; else process.env.DSH_BASE = savedBase;
  }
});

test("a valid DSH_BASE never gets advice to set the directory again", () => {
  const base = path.join(TMP, "validated-base", "@deepseek-ai");
  fs.mkdirSync(path.join(base, "dsh-agent-instructions", "lib"), { recursive: true });
  const before = { DSH_BASE: process.env.DSH_BASE, DSH_SURFACE: process.env.DSH_SURFACE };
  try {
    process.env.DSH_BASE = base;
    process.env.DSH_SURFACE = "web";
    const message = core.missingAiBaseMessage();
    assert.match(message, /passed validation/);
    assert.match(message, /web/);
    assert.doesNotMatch(message, /set DSH_BASE/);
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

// ---------------------------------------------------------------------------
// Regression: a real NEXT archive also ships @deepseek-ai/dsh (the kernel).
// The makeNextInstall above does not write that package by default, so identity() never hit the bundled-cli branch
// and the suite stayed green — which is exactly why the defect survived for so long.
// ---------------------------------------------------------------------------

/** Add the kernel package to an existing install: node_modules/@deepseek-ai/dsh (bin points at a real file) */
function withKernelPackage(install) {
  const dshRoot = path.join(install.app, "node_modules", "@deepseek-ai", "dsh");
  write(path.join(dshRoot, "package.json"), JSON.stringify({
    name: "@deepseek-ai/dsh",
    version: "0.2.2-rc.3",
    bin: { dsh: "lib/bin.js" },
  }));
  write(path.join(dshRoot, "lib", "bin.js"), "// kernel bin");
  return install;
}

test("NEXT: an archive that also carries the kernel package is still classified as next instead of being taken over by bundled-cli", () => {
  const inst = withKernelPackage(makeNextInstall(path.join(TMP, "next-kernel")));
  // Fails before the fix: the bundled-cli branch matches first and kind becomes "bundled-cli".
  assert.equal(desktopIdentity(inst.resources).kind, "next");
});

test("official bundled-host: an archive that also carries the kernel package is still classified as bundled-host", () => {
  // Review asked for coverage of "an official shell that also ships the CLI": moving the NEXT check earlier must not steal the official shell.
  const inst = makeOfficialInstall(path.join(TMP, "official-kernel"));
  withKernelPackage({ app: path.join(inst.resources, "app") });
  const found = desktopIdentity(inst.resources);
  assert.equal(found.kind, "bundled-host");
  assert.equal(found.package, "@deepseek-ai/dsh-desktop-host");
});

test("unknown shell: it carries the kernel package but its identity is not a known family, so it is still classified as bundled-cli", () => {
  // Review asked for coverage of "unknown shell": the ordering change only moves NEXT earlier, every other shell's verdict must stay the same.
  const inst = makeNextInstall(path.join(TMP, "unknown-shell"), { name: "some-other-electron-app" });
  withKernelPackage(inst);
  assert.equal(desktopIdentity(inst.resources).kind, "bundled-cli");
});

test("unknown shell: with neither a known identity nor the kernel package it still returns null", () => {
  const inst = makeNextInstall(path.join(TMP, "unknown-bare"), { name: "some-other-electron-app" });
  assert.equal(desktopIdentity(inst.resources), null);
});

test("NEXT: with the kernel package present the CLI gate must not block the swap", () => {
  const inst = withKernelPackage(makeNextInstall(path.join(TMP, "next-gate")));
  const verdict = repairOfficialCliAfterUnpack(inst.exe);
  assert.equal(verdict.notApplicable, true, "NEXT has no official runtime/cli shim, so it should report notApplicable");
  assert.equal(verdict.reason, "next_family_has_no_runtime_cli");
  // With a sealed package + handoff, notApplicable must let it through; before the fix a not_official verdict returned true.
  assert.equal(
    cliRepairBlocksApply({
      handoff: { exe: inst.exe, asar: path.join(inst.resources, "app.asar"), swapAsar: true },
      sealed: true,
      cliRepair: verdict,
    }),
    false,
  );
});

test("the family probe directory and the patch write directory must be the same place", () => {
  // Review requirement: the target instance must match the current resources directory.
  // The probe may fall back to process.resourcesPath, but writing patches on the official path must not reuse it.
  const inst = withKernelPackage(makeNextInstall(path.join(TMP, "probe-same")));
  const before = process.resourcesPath;
  try {
    // Point process.resourcesPath at a completely unrelated directory:
    // if the implementation leaks the probe directory into the write path, this is where it would write to the wrong place.
    Object.defineProperty(process, "resourcesPath", {
      value: path.join(TMP, "decoy-resources"),
      configurable: true,
    });
    const verdict = repairOfficialCliAfterUnpack(inst.exe);
    // The NEXT family takes the notApplicable path and writes no shim; the verdict must come from inst itself.
    assert.equal(verdict.notApplicable, true);
    assert.equal(verdict.reason, "next_family_has_no_runtime_cli");
    // And the decoy directory must neither be created nor written.
    assert.equal(fs.existsSync(path.join(TMP, "decoy-resources")), false);
  } finally {
    Object.defineProperty(process, "resourcesPath", { value: before, configurable: true });
  }
});

test("only positively identified community shells skip the official Desktop operations", async () => {
  const core = await import('../lib/core.js');
  const shell = core.ALL_PATCHES.filter(p=>p.officialShellOnly);
  assert.ok(shell.some(p=>p.id===83));
  for (const name of ["dsh-desktop","unrecognized-app"]) {
    const inst = withKernelPackage(makeNextInstall(path.join(TMP,"cli-"+name), {name,withAiBase:true,main:"./lib/main.js"}));
    const base = path.join(inst.app,"node_modules/@deepseek-ai");
    const report = await core.patchStatus(base,shell,{surface:"desktop",dshHome:TMP});
    assert.equal(desktopIdentity(inst.resources).kind,"bundled-cli");
    assert.equal(shell.every(p => report[p.id]==="na"), name==="dsh-desktop");
    const shared = core.ALL_PATCHES.filter(p=>[82,92].includes(p.id));
    assert.equal((await core.patchDrift(base,shared,{surface:"desktop",dshHome:TMP})).checked,2);
  }
});
