// Regression: when an explicit DSH_BASE points at the archive, it must resolve to the physical app target of the same instance.
// Corresponds to PR #102 owner review feedback on 2026-11-01
// (the Mac installer's check-electron-diagnostic-target.mjs failed).
//
// Run: node --test test/resolve-instance-target.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const inst = await import(pathToFileURL(PLUGIN + "/lib/instance.js").href);

const norm = (p) => String(p).split(path.sep).join("/");
const ai = (root) => path.join(root, "node_modules", "@deepseek-ai");
const TMP = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "purge-resolve-")));

/** Minimal valid ASAR: package.json + main in the header, satisfying desktopIdentity's package evidence check */
function buildAsar(target, entries) {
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

/** Build a NEXT desktop layout of "valid archive + optionally an already unpacked app" */
function makeInstall(root, { withApp = true, complete = true } = {}) {
  const resources = path.join(root, "resources");
  const asar = path.join(resources, "app.asar");
  fs.mkdirSync(resources, { recursive: true });
  buildAsar(asar, {
    "package.json": JSON.stringify({ name: "dsh-desktop-next", version: "2.0.21-next", main: "lib/main.js" }),
    "lib/main.js": "// main",
  });
  const app = path.join(resources, "app");
  if (!withApp) return { resources, asar, app };
  const base = ai(app);
  for (const pkg of ["dsh-agent-instructions", "dsh-agent-loop", "dsh-system-prompt"]) {
    fs.mkdirSync(path.join(base, pkg), { recursive: true });
    fs.writeFileSync(path.join(base, pkg, "package.json"), JSON.stringify({ name: pkg }));
  }
  if (complete) {
    fs.mkdirSync(path.join(base, "dsh-agent-instructions", "lib"), { recursive: true });
    fs.writeFileSync(path.join(base, "dsh-agent-instructions", "lib", "index.js"), "// host");
  }
  return { resources, asar, app, base };
}

test("DSH_BASE points at the archive + an app already on disk: resolve to the physical app, do not stay inside the asar", () => {
  const fx = makeInstall(path.join(TMP, "mapped"));
  const asarBase = path.join(fx.asar, "node_modules", "@deepseek-ai");

  const resolved = inst.resolveInstance({ env: { DSH_BASE: asarBase }, reader: fs, argv: [] });
  assert.equal(resolved.resolved, true, "a complete physical app must resolve successfully");
  assert.equal(resolved.source, "DSH_BASE");
  assert.equal(norm(resolved.host), norm(fx.base), "host must land on the physical app");
  assert.ok(!norm(resolved.host).includes("app.asar/"), "host must not stay inside the archive");
  assert.notEqual(norm(resolved.host), norm(asarBase), "the old form (describe directly) produced exactly this value");
});

test("same target as diagnosticHost: status / diagnose and selfcheck share one source", () => {
  const fx = makeInstall(path.join(TMP, "agree"));
  const asarBase = path.join(fx.asar, "node_modules", "@deepseek-ai");

  const viaInstance = inst.resolveInstance({ env: { DSH_BASE: asarBase }, reader: fs, argv: [] });
  const viaDiagnostic = inst.diagnosticHost({ env: {}, reader: fs, diskReader: fs, aiBase: asarBase });
  const viaProcess = inst.diagnosticHost({
    env: {},
    reader: fs,
    diskReader: fs,
    resourcesPath: fx.resources,
    electron: "44.7.0",
    argv: [],
  });

  assert.equal(norm(viaInstance.host), norm(viaDiagnostic), "resolveInstance and diagnosticHost must agree on the target");
  assert.equal(norm(viaDiagnostic), norm(viaProcess), "archive mapping and process-entry resolution must agree on the target");
  assert.equal(norm(viaInstance.host), norm(fx.base));
});

test("physical app missing: report this installation's expected path with resolved:false", () => {
  const fx = makeInstall(path.join(TMP, "no-app"), { withApp: false });
  const asarBase = path.join(fx.asar, "node_modules", "@deepseek-ai");

  const resolved = inst.resolveInstance({ env: { DSH_BASE: asarBase }, reader: fs, argv: [] });
  assert.equal(resolved.resolved, false);
  assert.equal(resolved.host, "");
  assert.equal(norm(resolved.candidate), norm(ai(fx.app)), "candidate must be the expected physical path");
  assert.ok(!norm(resolved.candidate).includes("app.asar"));
});

test("app directory exists but components are incomplete: recognize it as this installation's target, do not switch to another install", () => {
  const fx = makeInstall(path.join(TMP, "partial"), { complete: false });
  const asarBase = path.join(fx.asar, "node_modules", "@deepseek-ai");

  const resolved = inst.resolveInstance({ env: { DSH_BASE: asarBase }, reader: fs, argv: [] });
  assert.equal(resolved.resolved, false);
  assert.ok(!norm(resolved.candidate).includes("app.asar"));
  assert.equal(norm(resolved.candidate), norm(ai(fx.app)));
});

test("pointing at the wrong instance is still refused, with no fallback from the mapping", () => {
  const good = makeInstall(path.join(TMP, "good"));
  const decoy = path.join(TMP, "decoy-deep");
  fs.mkdirSync(decoy, { recursive: true });

  const resolved = inst.resolveInstance({ env: { DSH_BASE: decoy }, reader: fs, argv: [] });
  assert.equal(resolved.resolved, false, "an instance pointed at the wrong path must be judged unusable");
  // source keeps the user's choice (so they learn which selector was wrong); resolved is the availability verdict
  assert.equal(resolved.source, "DSH_BASE");
  assert.equal(resolved.probe.reason, "missing");
  assert.ok(!norm(resolved.host).includes("good"), "it must not fall back to another installation");
});

test("a physical path passed straight through (the post-unpack NEXT case) stays as is", () => {
  const fx = makeInstall(path.join(TMP, "physical"));
  const resolved = inst.resolveInstance({ env: { DSH_BASE: fx.base }, reader: fs, argv: [] });
  assert.equal(resolved.resolved, true);
  assert.equal(norm(resolved.host), norm(fx.base));
});

test("PURGE_DSH_CLI pointing at a physical root stays as is and introduces no archive mapping", () => {
  const fx = makeInstall(path.join(TMP, "cli"));
  const pkgRoot = path.join(fx.base, "dsh");
  fs.mkdirSync(path.join(pkgRoot, "lib"), { recursive: true });
  fs.writeFileSync(
    path.join(pkgRoot, "package.json"),
    JSON.stringify({ name: "@deepseek-ai/dsh", bin: { dsh: "lib/bin.js" } }),
  );
  fs.writeFileSync(path.join(pkgRoot, "lib", "bin.js"), "// cli");

  const resolved = inst.resolveInstance({
    env: { PURGE_DSH_CLI: path.join(pkgRoot, "lib", "bin.js") },
    reader: fs,
    argv: [],
  });
  assert.equal(resolved.source, "PURGE_DSH_CLI");
  assert.equal(resolved.resolved, true);
  assert.equal(norm(resolved.host), norm(fx.base));
});

test("a missing PURGE_DSH_CLI still throws", () => {
  assert.throws(
    () => inst.resolveInstance({ env: { PURGE_DSH_CLI: path.join(TMP, "nope", "dsh") }, reader: fs, argv: [] }),
    /PURGE_DSH_CLI/,
  );
});

test('sealed rc.3 distinguishes the nested component scope from the shell tools and native sidecar', async () => {
  const {compatibility} = await import('../lib/community.js');
  const fx = makeInstall(path.join(TMP,'rc3-nested'), {withApp:false});
  const nested = 'dsh/node_modules/@deepseek-ai';
  const version = '0.2.2-rc.3';
  buildAsar(fx.asar, {
    'package.json':JSON.stringify({name:'@deepseek-ai/dsh-desktop',main:'lib/main.js'}),
    'lib/main.js':'// fixture',
    'node_modules/@deepseek-ai/dsh-shell-tool/package.json':'{}',
    [nested+'/dsh-desktop-host/package.json']:JSON.stringify({name:'@deepseek-ai/dsh-desktop-host',version}),
    [nested+'/dsh-desktop-host/lib/cli.js']:'// fixture',
    [nested+'/dsh-agent-instructions/package.json']:'{}',
    [nested+'/dsh-agent-loop/package.json']:JSON.stringify({version}),
    [nested+'/dsh-system-prompt/package.json']:JSON.stringify({version}),
  });
  fs.mkdirSync(ai(fx.asar+'.unpacked'),{recursive:true});
  const selected = inst.diagnosticHost({aiBase:ai(fx.asar),env:{},argv:[]});
  assert.equal(selected,path.join(fx.app,nested));
  const report = compatibility(selected);
  assert.equal(report.sealed_component_path,path.join(fx.asar,nested));
  assert.equal(report.host_version,version);
  assert.equal(report.patch_writes_allowed,false);
  assert.equal(fs.existsSync(fx.app),false);
  fs.mkdirSync(fx.app);
  assert.equal(inst.diagnosticHost({aiBase:ai(fx.asar),env:{},argv:[]}),ai(fx.app));
});
