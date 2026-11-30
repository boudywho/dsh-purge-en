// Covers the three code problems raised by the owner's 2026-11-01 "Changes requested" on PR #102:
//   1. NEXT eligibility never entered the decision chain (compatibility only looked at the inner
//      version → qualified:true)
//   2. A preferred app that lost its components was masked by the app.asar.unpacked bypass
//   3. usableAiBase's catch-all downgraded EACCES/EIO to "invalid directory"
//
// Cross-platform note: on macOS os.tmpdir() returns /var/... while realpath returns /private/var/...,
// so every path comparison goes through realpath first, otherwise the fixtures themselves would
// fail spuriously on mac CI.
//
// Run: node --test test/owner-review-fixes.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inst = await import(pathToFileURL(PLUGIN + "/lib/instance.js").href);
const { compatibility } = await import(pathToFileURL(PLUGIN + "/lib/community.js").href);

const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "purge-owner-")));
/** Cross-platform path comparison: run both sides through realpath to erase /var ↔ /private/var.
 *  The expected path may legitimately not exist (that is exactly the case under assertion), so
 *  fall back to resolve when realpath fails. */
const realOr = (p) => {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
};
const same = (a, b) => realOr(a) === realOr(b);
const norm = (p) => String(p).split(path.sep).join("/");

function write(file, text = "") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}
function buildAsar(target, entries) {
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
  const json = Buffer.from(JSON.stringify({ files }), "utf8");
  const headerSize = json.length + 10;
  const pre = Buffer.alloc(16);
  pre.writeUInt32LE(4, 0);
  pre.writeUInt32LE(headerSize, 4);
  pre.writeUInt32LE(json.length + 6, 8);
  pre.writeUInt32LE(json.length, 12);
  fs.writeFileSync(
    target,
    Buffer.concat([pre, json, Buffer.alloc(8 + headerSize - 16 - json.length), ...blobs]),
  );
}

/** Install a host package: write package.json for several components under @deepseek-ai */
function seedHost(base, { version = "0.2.1-rc.2", withLib = true } = {}) {
  for (const pkg of ["dsh-agent-instructions", "dsh-agent-loop", "dsh-system-prompt"]) {
    write(path.join(base, pkg, "package.json"), JSON.stringify({ name: pkg, version }));
  }
  if (withLib) write(path.join(base, "dsh-agent-instructions", "lib", "index.js"), "// host");
  return base;
}

/** NEXT desktop layout: resources/app.asar carrying NEXT package evidence */
function makeResources(root, { identity = "next" } = {}) {
  const resources = path.join(root, "resources");
  buildAsar(path.join(resources, "app.asar"), {
    "package.json": JSON.stringify({
      name: identity === "next" ? "dsh-desktop-next" : "@deepseek-ai/dsh-desktop-host",
      version: "2.0.21-next",
      main: "lib/main.js",
    }),
    "lib/main.js": "// main",
  });
  return resources;
}

/* ---------------- 1. Eligibility: kernel layer vs family layer ---------------- */

test("NEXT + rc.2: the kernel has been regressed, but the whole install is not qualified", () => {
  const resources = makeResources(path.join(TMP, "c-next"));
  const base = seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"));

  const compat = compatibility(base);
  assert.equal(compat.host_family, "next");
  assert.equal(compat.kernel.qualified, true, "rc.2 is in the kernel list, so the kernel layer must be true");
  assert.equal(compat.family_qualified, false, "the NEXT family as a whole is unverified");
  assert.equal(compat.qualified, false, "both layers must pass for the install to be qualified");
  assert.equal(compat.level, "kernel-verified", "it must not report qualified, and must not report a blanket unverified either");
  assert.match(compat.message, /kernel version has been regressed patch by patch/);
  assert.match(compat.message, /is not verified/);
});

test("official bundled-host + rc.2: still qualified (the regression is unaffected)", () => {
  const resources = makeResources(path.join(TMP, "c-official"), { identity: "official" });
  const base = seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"));

  const compat = compatibility(base);
  assert.equal(compat.family_qualified, true);
  assert.equal(compat.kernel.qualified, true);
  assert.equal(compat.qualified, true);
  assert.equal(compat.level, "qualified");
});

test("official bundled-host + 0.2.2-rc.2: qualified once it enters the verified list", () => {
  const resources = makeResources(path.join(TMP, "c-official-022rc2"), { identity: "official" });
  const base = seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"), { version: "0.2.2-rc.2" });
  const compat = compatibility(base);
  assert.equal(compat.kernel.qualified, true, "0.2.2-rc.2 must be in the verified list");
  assert.equal(compat.family_qualified, true);
  assert.equal(compat.qualified, true);
  assert.equal(compat.level, "qualified");
});

test("non-desktop path (npm global install): the family layer does not block, the kernel decides", () => {
  const base = seedHost(path.join(TMP, "c-npm", "node_modules", "@deepseek-ai"));
  const compat = compatibility(base);
  assert.equal(compat.host_family, "unknown");
  assert.equal(compat.kernel.qualified, true);
  assert.equal(compat.qualified, true);
});

test("NEXT + a version outside the list: neither layer qualifies", () => {
  const resources = makeResources(path.join(TMP, "c-next-old"));
  const base = seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"), { version: "0.2.0" });
  const compat = compatibility(base);
  assert.equal(compat.kernel.qualified, false);
  assert.equal(compat.qualified, false);
  assert.equal(compat.level, "unverified");
});

/* ---------------- 2. A missing preferred app is not masked by the bypass ---------------- */

test("app exists but the whole @deepseek-ai is missing: report the expected app path, do not take the unpacked copy", () => {
  const resources = makeResources(path.join(TMP, "s-scope-missing"));
  // The preferred app directory exists, but it has no @deepseek-ai
  fs.mkdirSync(path.join(resources, "app"), { recursive: true });
  // The bypass holds a usable copy (the owner's reproduction case)
  seedHost(path.join(resources, "app.asar.unpacked", "node_modules", "@deepseek-ai"));

  const host = inst.diagnosticHost({
    env: {},
    reader: fs,
    diskReader: fs,
    resourcesPath: resources,
    electron: "44.7.0",
    argv: [],
  });
  assert.equal(
    same(host, path.join(resources, "app", "node_modules", "@deepseek-ai")),
    true,
    "it must stop at the expected path of the preferred app",
  );
  assert.ok(!norm(host).includes("app.asar.unpacked"), "it must not fall back to the bypass directory");
});

test("app's @deepseek-ai exists but lacks lib: pin that one, do not swap in unpacked", () => {
  const resources = makeResources(path.join(TMP, "s-partial"));
  seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"), { withLib: false });
  seedHost(path.join(resources, "app.asar.unpacked", "node_modules", "@deepseek-ai"));

  const host = inst.diagnosticHost({
    env: {},
    reader: fs,
    diskReader: fs,
    resourcesPath: resources,
    electron: "44.7.0",
    argv: [],
  });
  assert.equal(same(host, path.join(resources, "app", "node_modules", "@deepseek-ai")), true);
  assert.ok(!norm(host).includes("app.asar.unpacked"));

  const compat = compatibility(host);
  assert.equal(compat.layout_found, false, "a missing lib must be reported as a missing layout");
  assert.equal(compat.level, "no-host");
});

test("a complete app returns the physical app as usual", () => {
  const resources = makeResources(path.join(TMP, "s-full"));
  const base = seedHost(path.join(resources, "app", "node_modules", "@deepseek-ai"));
  const host = inst.diagnosticHost({
    env: {},
    reader: fs,
    diskReader: fs,
    resourcesPath: resources,
    electron: "44.7.0",
    argv: [],
  });
  assert.equal(same(host, base), true);
});

/* ---------------- 3. Read errors keep their reason ---------------- */

test("probeAiBase: EACCES is kept as unreadable + error code, not downgraded to missing", () => {
  const fake = {
    statSync() {
      const error = new Error("EAccess denied");
      error.code = "EACCES";
      throw error;
    },
  };
  const probe = inst.probeAiBase("/some/host", fake);
  assert.equal(probe.usable, false);
  assert.equal(probe.reason, "unreadable");
  assert.equal(probe.code, "EACCES");
  assert.match(probe.error, /denied/);
});

test("probeAiBase: only ENOENT is missing", () => {
  const fake = {
    statSync() {
      const error = new Error("no such file");
      error.code = "ENOENT";
      throw error;
    },
  };
  const probe = inst.probeAiBase("/some/host", fake);
  assert.equal(probe.reason, "missing");
  assert.equal(probe.code, "ENOENT");
});

test("resolveInstance: an unreadable DSH_BASE gives the concrete error, not \"not a valid plugin root\"", () => {
  const base = seedHost(path.join(TMP, "r-eacces"));
  const real = fs;
  const reader = {
    ...real,
    statSync(target, ...rest) {
      if (String(target).includes("dsh-agent-instructions")) {
        const error = new Error("EIO while reading");
        error.code = "EIO";
        throw error;
      }
      return real.statSync(target, ...rest);
    },
  };
  const resolved = inst.resolveInstance({ env: { DSH_BASE: base }, reader, argv: [] });
  assert.equal(resolved.resolved, false);
  assert.equal(resolved.probe.reason, "unreadable");
  assert.equal(resolved.probe.code, "EIO");
  assert.match(resolved.reason, /unreadable plugin root/);
  assert.match(resolved.reason, /EIO/);
});

/* ---------------- 4. Write-failure injection (cross-platform, no chmod) ---------------- */

test("the write-failure case does not depend on chmod: replace the target with a directory and the status must not be applied", async () => {
  const core = await import(pathToFileURL(PLUGIN + "/lib/core.js").href);
  const home = path.join(TMP, "w-home");
  write(path.join(home, "profiles", "desktop", "package.json"), JSON.stringify({ name: "dsh-profile-desktop" }));
  const savedHome = process.env.DSH_HOME;
  const savedBase = process.env.DSH_BASE;
  process.env.DSH_HOME = home;
  try {
    const aiBase = seedHost(path.join(TMP, "w-host", "node_modules", "@deepseek-ai"));
    const patch = core.ALL_PATCHES.find((p) => p.id === 1);
    const target = path.join(aiBase, "dsh-agent-instructions", "lib", "index.js");
    const original = patch.replacements[0].pattern + ";";
    write(target, original);
    // Inject the failure: a file cannot be written as a directory, so swapping in a directory of
    // the same name produces a write failure on every platform
    fs.rmSync(target);
    fs.mkdirSync(target);
    process.env.DSH_BASE = aiBase;

    let status = null;
    try {
      const run = await core.applyPatchesAllHosts([patch], {});
      status = run.report[0].status;
    } catch (error) {
      status = "throw:" + (error.code || error.message);
    }
    assert.notEqual(status, "applied", "a failed write must not be reported as applied");
    assert.equal(fs.statSync(target).isDirectory(), true, "the target stays as it was when the write fails");
  } finally {
    if (savedHome === undefined) delete process.env.DSH_HOME; else process.env.DSH_HOME = savedHome;
    if (savedBase === undefined) delete process.env.DSH_BASE; else process.env.DSH_BASE = savedBase;
  }
});
