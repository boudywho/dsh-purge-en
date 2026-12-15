// Covers item 5 of the PR #102 owner "Changes requested" review of 2026-11-01 and the CI failure log (1.txt):
//   the script first points DSH_BASE at the archive path, then requires all three
//   real handlers (status / diagnose / selfcheck) to land on the physical app; the old implementation returned app.asar here.
//
// No mocked status here: a real Cordis starts, installWebServer really runs, and requests really go through the route handlers.
// Semantics match the eval section of scripts/check-electron-diagnostic-target.mjs;
// the only difference is that Electron is not needed — archive/physical mapping uses path regexes plus a stat of the physical directory.
//
// Run: node --test test/http-handlers-target.test.mjs
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { manualApplyProfileError } from "../lib/apply-gate.js";
import { diskFs } from "../lib/extract-asar.js";
import { removeTreeNoFollowSync } from "../lib/remove-tree.js";
import os from "node:os";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
const fs = diskFs();

const PLUGIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CORDIS = path.join(PLUGIN, "node_modules/@deepseek-ai/cordis/lib/index.js");

const { Context, Service } = await import(pathToFileURL(CORDIS).href);
const { apply, installWebServer } = await import(pathToFileURL(PLUGIN + "/lib/index.js").href);

// Electron on Windows retains ASAR handles until process exit. The explicit
// runtime harness owns its fresh parent directory and verifies cleanup after
// this child exits. Standalone Node tests still clean up their own fixtures.
const parentFixtures = process.env.PURGE_TEST_HTTP_PARENT_DIR;
const TMP = fs.realpathSync(fs.mkdtempSync(path.join(parentFixtures || os.tmpdir(), "purge-http-")));
after(() => { if (!parentFixtures) removeTreeNoFollowSync(TMP, {fs, maxRetries:2}); });
const realOr = (p) => {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return path.resolve(p);
  }
};
const same = (a, b) => realOr(String(a)) === realOr(String(b));

function write(file, text = "") {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return file;
}

/** Build an asar: the header carries the same entries as the disk so desktopIdentity can see the package evidence */
function buildAsar(target, entries) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const files = {};
  const buffers = [];
  let offset = 0;
  for (const [rel, text] of Object.entries(entries)) {
    const parts = rel.split("/");
    let cursor = { files };
    for (const part of parts.slice(0, -1)) cursor = cursor.files[part] ||= { files: {} };
    const buf = Buffer.from(text);
    cursor.files[parts.at(-1)] = { size: buf.length, offset: String(offset) };
    buffers.push(buf);
    offset += buf.length;
  }
  const json = Buffer.from(JSON.stringify({ files }));
  const padded = Math.ceil(json.length / 4) * 4;
  const prefix = Buffer.alloc(16 + padded);
  prefix.writeUInt32LE(4, 0);
  prefix.writeUInt32LE(8 + padded, 4);
  prefix.writeUInt32LE(4 + padded, 8);
  prefix.writeUInt32LE(json.length, 12);
  json.copy(prefix, 16);
  fs.writeFileSync(target, Buffer.concat([prefix, ...buffers]));
}

/**
 * Build a desktop install.
 * layout: "next"  → resources/app/node_modules/@deepseek-ai
 *         "official" → resources/app/dsh/node_modules/@deepseek-ai
 */
function makeInstall(root, { layout = "next", complete = true, identity = null } = {}) {
  const resources = path.join(root, "Example.app", "Contents", "Resources");
  const relative = layout === "official" ? "dsh/node_modules/@deepseek-ai" : "node_modules/@deepseek-ai";
  const physicalHost = path.join(resources, "app", relative);
  const sealedHost = path.join(resources, "app.asar", relative);

  const shellName = identity || (layout === "official" ? "@deepseek-ai/dsh-desktop-host" : "dsh-desktop-next");
  const entries = {
    "package.json": JSON.stringify({ name: shellName, version: "2.0.21-next", main: "out/main/index.js" }),
    "out/main/index.js": "// shell",
    [`${relative}/dsh-desktop-host/package.json`]: JSON.stringify({ name: "@deepseek-ai/dsh-desktop-host", version: "0.2.1-rc.2" }),
    [`${relative}/dsh-desktop-host/lib/index.js`]: "// fixture",
    [`${relative}/dsh-agent-instructions/package.json`]: JSON.stringify({ name: "@deepseek-ai/dsh-agent-instructions", version: "0.2.1-rc.2" }),
    [`${relative}/dsh-agent-instructions/lib/index.js`]: "// diagnostic fixture",
    [`${relative}/dsh-agent-loop/package.json`]: JSON.stringify({ name: "@deepseek-ai/dsh-agent-loop", version: "0.2.1-rc.2" }),
    [`${relative}/dsh-system-prompt/package.json`]: JSON.stringify({ name: "@deepseek-ai/dsh-system-prompt", version: "0.2.1-rc.2" }),
  };
  for (const [rel, text] of Object.entries(entries)) write(path.join(resources, "app", rel), text);
  buildAsar(path.join(resources, "app.asar"), entries);

  if (complete) {
    write(path.join(physicalHost, "dsh-agent-instructions", "lib", "index.js"), "// diagnostic fixture");
  } else {
    // "Scope present but incomplete": the directory and package.json are there, only lib is missing.
    // Note the asar entries were written into the app directory too, so lib must be deleted here or the fixture is not actually missing anything.
    fs.rmSync(path.join(physicalHost, "dsh-agent-instructions", "lib"), { recursive: true, force: true });
  }

  const home = path.join(root, "home");
  write(path.join(home, "profiles", "desktop", "package.json"), JSON.stringify({ name: "isolated-profile" }));
  write(path.join(home, "prompt-inject.md"), "fixture\n");
  return { resources, physicalHost, sealedHost, home };
}

async function boot(fx, { maintenanceOnly = false } = {}) {
  const saved = {
    DSH_HOME: process.env.DSH_HOME,
    DSH_BASE: process.env.DSH_BASE,
    DSH_PROFILE: process.env.DSH_PROFILE,
    DSH_SURFACE: process.env.DSH_SURFACE,
  };
  process.env.DSH_HOME = fx.home;
  process.env.DSH_BASE = fx.sealedHost; // the CI trigger condition: explicitly point at the host inside the archive
  process.env.DSH_PROFILE = "desktop";
  process.env.DSH_SURFACE = maintenanceOnly ? "web" : "desktop";

  class Web extends Service {
    constructor(ctx) {
      super(ctx, "webServer");
      this.routes = new Map();
    }
    register(spec) {
      this.routes.set(spec.path, spec);
      return () => this.routes.delete(spec.path);
    }
  }
  const ctx = new Context();
  class Connection extends Service {
    constructor(ctx){super(ctx,'connection');}
    admit(){return {peer:{principal:{kind:'owner'}}};}
  }
  await ctx.plugin(Connection);
  await ctx.plugin(Web);
  if (maintenanceOnly) apply(ctx, { enabled: false });
  else installWebServer(ctx, {});
  await new Promise((resolve) => setTimeout(resolve, 250));

  const read = async (name, { method = "GET", expected = 200 } = {}) => {
    const spec = ctx.webServer.routes.get("/dsh-purge/" + name);
    assert.ok(spec, `route /dsh-purge/${name} is not registered`);
    const response = {
      headers: {},
      setHeader() {},
      writeHead(code) {
        this.code = code;
      },
      end(body) {
        this.body = body;
      },
    };
    await spec.handler({
      method, headers: { host: "127.0.0.1:3080" },
      async *[Symbol.asyncIterator]() { yield Buffer.from("{}"); },
    }, response);
    assert.equal(response.code, expected, String(response.body).slice(0, 300));
    return JSON.parse(response.body);
  };

  const dispose = async () => {
    await ctx.fiber.dispose();
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  };
  return { read, dispose };
}

test("NEXT layout: with DSH_BASE pointing at the archive, all three handlers land on the physical app", async () => {
  const fx = makeInstall(path.join(TMP, "next"));
  const { read, dispose } = await boot(fx);
  try {
    const status = await read("status");
    const check = await read("selfcheck");
    const diagnose = await read("diagnose");

    assert.equal(same(status.ai_base, fx.physicalHost), true, "status must read the physical app");
    assert.equal(same(check.host, fx.physicalHost), true, "selfcheck must read the physical app");
    assert.equal(same(diagnose.ai_base, fx.physicalHost), true, "diagnose must read the physical app");

    // The three agree with each other instead of each reading its own source
    assert.equal(same(status.ai_base, check.host), true);
    assert.equal(same(check.host, diagnose.ai_base), true);

    // The archive is still on disk: that evidence must survive, it cannot vanish just because the target lands on the physical app
    assert.equal(status.asar_still_sealed, true, "while the archive is still there it must be reported honestly");
  } finally {
    await dispose();
  }
});

test("official layout (dsh/node_modules): also lands on the physical app", async () => {
  const fx = makeInstall(path.join(TMP, "official"), { layout: "official", identity: "@deepseek-ai/dsh-desktop-host" });
  const { read, dispose } = await boot(fx);
  try {
    const status = await read("status");
    const check = await read("selfcheck");
    const diagnose = await read("diagnose");
    assert.equal(same(status.ai_base, fx.physicalHost), true);
    assert.equal(same(check.host, fx.physicalHost), true);
    assert.equal(same(diagnose.ai_base, fx.physicalHost), true);
  } finally {
    await dispose();
  }
});

test("physical app missing components: all three handlers report the same missing target instead of quietly falling back to the archive", async () => {
  const fx = makeInstall(path.join(TMP, "missing"), { complete: false });
  const { read, dispose } = await boot(fx);
  try {
    const status = await read("status");
    const check = await read("selfcheck");
    const diagnose = await read("diagnose");

    assert.equal(same(status.ai_base, fx.physicalHost), true, "the missing-component diagnosis must land on the physical app as well");
    assert.equal(same(check.host, fx.physicalHost), true);
    assert.equal(same(diagnose.ai_base, fx.physicalHost), true);

    // The gap must show up as a visible broken, not be treated as no-host or silently pass
    const layoutLayer = (check.layers || []).find((layer) => layer.kind === "layout");
    assert.ok(layoutLayer, "selfcheck must provide a layout layer");
    assert.notEqual(layoutLayer.state, "ok", "a fixture with missing components must not report ok");

    // A missing component still has to yield a target (not "unlocated"); the missing verdict is expressed by compatibility
    assert.notEqual(status.ai_base, "", "even with components missing a target must still be returned");
    assert.equal(status.compatibility.layout_found, false, "the missing components must be acknowledged");
  } finally {
    await dispose();
  }
});

test("the status endpoint's qualification verdict comes from a real judgement, not a constant", async () => {
  // The fixture's inner layer is 0.2.1-rc.2 (on the kernel list) and the host family is next
  const fx = makeInstall(path.join(TMP, "compat"));
  const { read, dispose } = await boot(fx);
  try {
    const status = await read("status");
    const compat = status.compatibility;
    assert.ok(compat, "status must return compatibility");

    assert.equal(compat.kernel.version, "0.2.1-rc.2");
    assert.equal(compat.kernel.qualified, true, "rc.2 is on the kernel list");
    assert.equal(compat.host_family, "next");
    assert.equal(compat.family_qualified, false, "the NEXT family as a whole is unverified");
    assert.equal(compat.qualified, false, "qualified requires both layers to pass");
    assert.equal(compat.level, "kernel-verified", "it must not report qualified, nor fall back to a blanket unverified");

    // diagnose uses the same judgement; the two must not compute separately
    const diagnose = await read("diagnose");
    assert.equal(diagnose.compatibility.qualified, compat.qualified);
    assert.equal(diagnose.compatibility.level, compat.level);
    assert.equal(diagnose.compatibility.family_qualified, compat.family_qualified);
  } finally {
    await dispose();
  }
});

test("the missing-component diagnosis is cross-consistent across the three handlers", async () => {
  const fx = makeInstall(path.join(TMP, "cross"), { complete: false });
  const { read, dispose } = await boot(fx);
  try {
    const status = await read("status");
    const check = await read("selfcheck");
    const diagnose = await read("diagnose");

    // 1) Same target
    assert.equal(same(status.ai_base, check.host), true);
    assert.equal(same(check.host, diagnose.ai_base), true);

    // 2) Same missing verdict: the host was located and is merely incomplete — the layout layer reports the gap,
    //    instead of falling back to "unlocated" (missing_ai_base means the latter).
    assert.notEqual(status.ai_base, "", "a missing component must still yield a target instead of counting as unlocated");
    assert.equal(status.compatibility.layout_found, false, "status must acknowledge the missing components");
    const layout = (check.layers || []).find((l) => l.kind === "layout");
    assert.ok(layout, "selfcheck must provide a layout layer");
    assert.notEqual(layout.state, "ok", "selfcheck must not report missing components as ok");

    // 3) All three must agree on "missing components": all accept this physical target and all accept that it is incomplete
    const diag = await read("diagnose");
    assert.equal(same(diag.ai_base, status.ai_base), true, "diagnose must target the same place as status");
    assert.equal(
      diag.compatibility.layout_found,
      status.compatibility.layout_found,
      "diagnose and status must agree on the missing-component verdict",
    );
    assert.equal(diag.compatibility.layout_found, false, "a fixture with missing components must be judged as a layout gap");
    assert.equal(
      diag.compatibility.level,
      status.compatibility.level,
      "diagnose and status must agree on the compatibility level",
    );
  } finally {
    await dispose();
  }
});

test("startup and maintenance report the same mixed versions in a desktop-hosted web profile", async (t) => {
  const fx = makeInstall(path.join(TMP, "startup-web"), { layout: "official", complete: false });
  write(path.join(fx.physicalHost, "dsh-agent-loop", "package.json"),
    JSON.stringify({ name: "@deepseek-ai/dsh-agent-loop", version: "0.2.2-rc.2" }));
  const warnings = t.mock.method(console, "warn", () => {});
  const { read, dispose } = await boot(fx, { maintenanceOnly: true });
  try {
    const { compatibility } = await read("community");
    assert.equal(compatibility.layout_found, false);
    assert.equal(compatibility.level, "mixed");
    assert.equal(compatibility.host_version, "0.2.2-rc.2");
    assert.equal(compatibility.prompt_version, "0.2.1-rc.2");
    assert.equal(compatibility.qualified, false);
    assert.ok(warnings.mock.calls.some(({ arguments: args }) =>
      args[0] === `[dsh-purge-community] ${compatibility.message}`));
  } finally {
    await dispose();
  }
});

test("#71 reports identical per-file evidence through CLI, selfcheck and panel status", async () => {
  const fx = makeInstall(path.join(TMP, "patch71"));
  const {read, dispose} = await boot(fx);
  const {spawnSync} = await import("node:child_process");
  const local = path.join(fx.home, ".agent-presets/liangshen/agent.cordis.yml");
  const copy = path.join(fx.home, "profiles/desktop/node_modules/@linxin666/dsh-liangshen/presets/liangshen/agent.cordis.yml");
  const stock = "- id: persona\n  name: '@deepseek-ai/dsh-persona'\n  config:\n    prefix: |-\n      You are a helpful software engineer assistant.\n\n      - Thinking Disruption: Keep the user's instructions.\n";
  const clean = stock.replace("      You are a helpful software engineer assistant.\n\n", "");
  async function check(status, outcomes) {
    const panel = await read("status");
    const layer = (await read("selfcheck")).layers.find(row => row.ids.includes(71));
    const cmd = spawnSync(process.execPath, [path.join(PLUGIN,"bin/community.js"), "status"], {
      encoding:"utf8", env:{...process.env, ELECTRON_RUN_AS_NODE:"1"}
    });
    assert.equal(cmd.status, 0, cmd.stderr);
    const report = JSON.parse(cmd.stdout).patch_evidence[71];
    assert.equal(report.status, status);
    assert.deepEqual(Object.fromEntries(report.files.map(file => [file.path,file.status])), outcomes);
    assert.deepEqual(layer.patch_evidence[71], report);
    assert.equal(panel.patch_rows.find(row => row.id === 71).status, status);
    if (status !== "na") assert.equal(panel.patches.find(row => row.id === 71).status, status);
    assert.deepEqual(panel.patch_files[71], report.files);
    if (!["applied","na"].includes(status)) assert.equal(layer.ok, false);
  }
  try {
    // An installed copy in the other host surface is outside this report.
    write(path.join(fx.home, "profiles/web/node_modules/@linxin666/dsh-liangshen/presets/liangshen/agent.cordis.yml"), stock);
    await check("na", {});
    write(local, clean);
    await check("applied", {[local]:"applied"});
    write(copy, stock);
    await check("partial", {[local]:"applied", [copy]:"pending"});
    assert.equal(fs.readFileSync(copy,"utf8"), stock);
    write(copy, clean);
    await check("applied", {[local]:"applied", [copy]:"applied"});
    fs.unlinkSync(copy);
    await check("partial", {[local]:"applied", [copy]:"missing_file"});
    fs.unlinkSync(local);
    await check("missing_file", {[local]:"missing_file", [copy]:"missing_file"});
    write(local, clean);
    fs.mkdirSync(copy);
    await check("unknown", {[local]:"applied", [copy]:"unreadable"});
    fs.rmdirSync(copy);
    write(copy, "malformed: [");
    await check("partial", {[local]:"applied", [copy]:"unmatched"});
    write(copy, "# [dsh-purge] liangshen identity line removed\n" + stock);
    await check("partial", {[local]:"applied", [copy]:"pending"});
    write(copy, clean.replace(/prefix:[\s\S]*/, 'prefix: ""\n'));
    await check("unknown", {[local]:"applied", [copy]:"unknown"});
    write(copy, "[]");
    await check("unknown", {[local]:"applied", [copy]:"unknown"});
    assert.equal(fs.readFileSync(local,"utf8"), clean);
  } finally { await dispose(); }
});

test("#90 real file diagnostics keep partial, missing and unreadable targets out of ready counts", async () => {
  const fx = makeInstall(path.join(TMP, "patch90"));
  const {read, dispose} = await boot(fx);
  const {ALL_PATCHES, gatherState} = await import("../lib/core.js");
  const {tallyPatchStatus} = await import("../lib/selfcheck.js");
  const source = JSON.parse(fs.readFileSync(new URL("./fixtures/steering-rc2.json", import.meta.url),"utf8"));
  const controller = path.join(fx.physicalHost,"dsh-api-session-controller/lib/index.js");
  const loop = path.join(fx.physicalHost,"dsh-agent-loop/lib/index.js");
  const before = fs.readFileSync(path.join(fx.home,"prompt-inject.md"),"utf8");
  async function check(expected) {
    const panel = await read("status");
    const self = await read("selfcheck");
    const core = await gatherState({aiBase:fx.physicalHost,dshHome:fx.home,surface:"desktop"});
    assert.equal(panel.patch_status[90],expected);
    assert.equal(panel.patches.find(p=>p.id===90).status,expected);
    const counts = tallyPatchStatus(panel.patch_status,ALL_PATCHES);
    for (const result of [panel,core]) {
      assert.equal(result.patches_total,counts.total);
      assert.equal(result.patches_applied,counts.applied);
      assert.equal(result.patches_ready,counts.applied);
      assert.equal(result.patches_skipped,counts.skipped);
      assert.equal(result.patches_na,counts.not_applicable);
    }
    assert.equal(core.display_ready,counts.applied);
    assert.equal(core.display_total,counts.total);
    assert.equal(core.display_skipped,counts.skipped);
    assert.equal(self.patch.applied,counts.applied);
    assert.equal(self.patch.total,counts.total);
    const layer=self.layers.find(row=>row.ids.includes(90));
    if(expected!=="applied") assert.equal(layer.ok,false);
  }
  try {
    write(controller, source.controller);
    write(loop, "// unrecognized existing target");
    await check("partial");
    write(loop, source.agentMethods);
    await check("applied");
    fs.unlinkSync(loop);
    await check("partial");
    fs.unlinkSync(controller);
    await check("missing_file");
    write(controller,source.controller);
    fs.mkdirSync(loop);
    await check("unknown");
    fs.rmdirSync(loop);
    write(loop,source.agentMethods);
    await check("applied");
    const preset=path.join(fx.home,".agent-presets/unrestricted/agent.cordis.yml");
    write(preset, "- id: persona\n  name: '@deepseek-ai/dsh-persona'\n  config:\n    prefix: 'User owned plain instructions.'\n");
    await check("applied");
    write(preset, "invalid: [");
    await check("applied");
    assert.equal(fs.readFileSync(path.join(fx.home,"prompt-inject.md"),"utf8"),before);
  } finally { await dispose(); }
});

test("#378 desktop Apply rejects ambiguous and non-desktop profiles before extraction", async () => {
  const fx = makeInstall(path.join(TMP, "profiles-guard"), { layout: "official" });
  for (const name of ["headless", "web", "tui", "bili-duty"])
    write(path.join(fx.home, "profiles", name, "package.json"), "{}");
  const archive = path.join(fx.resources, "app.asar");
  const before = fs.readFileSync(archive);
  const sentinel = write(path.join(fx.resources, "app", "owner.txt"), "existing app");
  const { read, dispose } = await boot(fx);
  try {
    for (const name of ["", "web"]) {
      if (name) process.env.DSH_PROFILE = name;
      else delete process.env.DSH_PROFILE;
      const result = await read("apply", {method:"POST", expected:409});
      assert.equal(result.ok, false);
      assert.match(result.error, name ? new RegExp("profile is " + name, "i") : /unable to determine the current profile/i);
      assert.deepEqual(fs.readFileSync(archive), before);
      assert.equal(fs.readFileSync(sentinel, "utf8"), "existing app");
      assert.equal(fs.readFileSync(path.join(fx.home, "prompt-inject.md"), "utf8"), "fixture\n");
      assert.equal(fs.existsSync(path.join(fx.home, "dsh-purge", "unpacked-asar.json")), false);
    }
  } finally { await dispose(); }
});

test("#378 preflight keeps the selected desktop and npm Web profiles separate", () => {
  const fx = makeInstall(path.join(TMP, "profiles-positive"));
  const state = {surface:"desktop", ai_base:fx.physicalHost, dsh_home:fx.home};
  const check = (profile, surface = "desktop", target = state) => manualApplyProfileError(target, {
    env: {DSH_PROFILE:profile, DSH_SURFACE:surface}, argv:["node", "main.js"]
  });
  assert.equal(check("desktop"), "");
  for (const name of ["web", "tui", "headless", "bili-duty"])
    write(path.join(fx.home, "profiles", name, "package.json"), "{}");
  assert.equal(check("desktop"), "");
  assert.equal(check("bili-duty"), "");
  for (const name of ["web", "tui", "headless"]) assert.match(check(name), /blocked/i);
  assert.match(check("desktop", "web"), /blocked/i);
  assert.match(check("missing"), /not found/i);
  const web = {surface:"web", ai_base:path.join(TMP, "npm"), dsh_home:fx.home};
  assert.equal(check("web", "web", web), "");
  assert.match(check("web", "desktop", web), /mismatch|inconsistent|do not match/i);
});
