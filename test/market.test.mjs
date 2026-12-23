import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMarket } from "../scripts/build-market.mjs";
const release = (version, extra = {}) => ({ tag_name: `v${version}`, published_at: "2026-10-18T00:00:00Z", assets: [{ name: `dsh-purge-community-${version}.tgz` }], ...extra });
const git = (args) => args[0] === "show" ? JSON.stringify({ name: "dsh-purge-community", version: args[1].split(":")[0].slice(1), dsh: { bundle: { patch: "./cordis.patch.yml" } } }) : "a".repeat(40);
test("market includes only published stable qualified bundles, pinned to complete commits", () => {
  const index = buildMarket([release("1.6.5"), release("1.6.4"), release("1.6.6", { draft: true }), release("1.6.7", { prerelease: true }), release("1.6.8", { assets: [] })], git);
  assert.equal(index.format, 1); assert.equal(index.plugins[0].versions.length, 1);
  assert.equal(index.plugins[0].versions[0].version, "1.6.5");
  assert.equal(index.plugins[0].versions[0].source.commit, "a".repeat(40));
  assert.equal(index.plugins[0].versions[0].publishTimestamp, 1792281600);
});
test("market fails rather than publishing an empty index, mismatched package or invalid commit", () => {
  assert.throws(() => buildMarket([], git), /No published/);
  assert.throws(() => buildMarket([release("1.6.5")], () => "{}"), /Invalid bundle/);
  assert.throws(() => buildMarket([release("1.6.5")], (args) => args[0] === "show" ? git(args) : "master"), /identity/);
});
test('each release uses its own declared compatibility; historical absence keeps narrow fallback',()=>{
 const read=args=>args[0]==='show'?JSON.stringify({name:'dsh-purge-community',version:args[1].split(':')[0].slice(1),dsh:{bundle:{},...(args[1].startsWith('v1.6.74:')?{compatibility:{dsh:'>=0.2.1-rc.1 <0.3.0'}}:{})}}):'b'.repeat(40);
 const versions=buildMarket([release('1.6.74'),release('1.6.5')],read).plugins[0].versions;
 assert.equal(versions.find(v=>v.version==='1.6.74').engines.dsh,'>=0.2.1-rc.1 <0.3.0');
 assert.equal(versions.find(v=>v.version==='1.6.5').engines.dsh,'>=0.2.1-rc.1 <0.2.2-0');
});

test("legacy releases without marketSource resolve to their Git tag commit", () => {
  const commit = "d".repeat(40);
  const calls = [];
  const read = (args) => {
    calls.push(args);
    if (args[0] === "show") return JSON.stringify({ name: "dsh-purge-community", version: args[1].split(":")[0].slice(1), dsh: { bundle: { patch: "./cordis.patch.yml" } } });
    if (args[0] === "rev-parse") {
      assert.equal(args[1], "v1.8.3^{commit}");
      return commit;
    }
    throw new Error("unexpected git call: " + args.join(" "));
  };
  const index = buildMarket([release("1.8.3")], read);
  assert.equal(index.plugins[0].versions[0].version, "1.8.3");
  assert.equal(index.plugins[0].versions[0].source.commit, commit);
  assert.equal(calls.some((args) => args.includes("refs/remotes/origin/market-packages")), false);
});

test("marketSource release resolves to the verified market-packages snapshot by digest", () => {
  const digest = "sha256:" + "c".repeat(64);
  const snapshot = "e".repeat(40);
  const calls = [];
  const read = (args) => {
    calls.push(args);
    if (args[0] === "show" && args[1] === "v1.8.23:package.json")
      return JSON.stringify({ name: "dsh-purge-community", version: "1.8.23", dsh: { bundle: { patch: "./cordis.patch.yml" }, install: { marketSource: "release" } } });
    if (args[0] === "log") return snapshot;
    if (args[0] === "show" && args[1] === `${snapshot}:package.json`)
      return JSON.stringify({ name: "dsh-purge-community", version: "1.8.23" });
    throw new Error("unexpected git call: " + args.join(" "));
  };
  const item = release("1.8.23", { assets: [{ name: "dsh-purge-community-1.8.23.tgz", digest }] });
  const index = buildMarket([item], read);
  const version = index.plugins[0].versions[0];
  assert.equal(version.version, "1.8.23");
  assert.equal(version.source.commit, snapshot);
  assert.deepEqual(calls.find((args) => args[0] === "log"), [
    "log", "-1", "--first-parent", "--format=%H", "--fixed-strings",
    `--grep=v1.8.23 ${digest}`, "refs/remotes/origin/market-packages",
  ]);
});

test("marketSource release rejects missing or invalid asset digests", () => {
  const source = JSON.stringify({ name: "dsh-purge-community", version: "1.8.23", dsh: { bundle: { patch: "./cordis.patch.yml" }, install: { marketSource: "release" } } });
  const read = (args) => {
    if (args[0] === "show" && args[1] === "v1.8.23:package.json") return source;
    throw new Error("unexpected git call: " + args.join(" "));
  };
  assert.throws(() => buildMarket([release("1.8.23")], read), /Missing market asset digest/);
  for (const digest of ["", "sha256:abc", "sha256:" + "C".repeat(64), "md5:" + "c".repeat(32)]) {
    const item = release("1.8.23", { assets: [{ name: "dsh-purge-community-1.8.23.tgz", digest }] });
    assert.throws(() => buildMarket([item], read), /Missing market asset digest/);
  }
});

test("marketSource release requires a verified snapshot commit and matching package manifest", () => {
  const digest = "sha256:" + "c".repeat(64);
  const item = release("1.8.23", { assets: [{ name: "dsh-purge-community-1.8.23.tgz", digest }] });
  const source = JSON.stringify({ name: "dsh-purge-community", version: "1.8.23", dsh: { bundle: { patch: "./cordis.patch.yml" }, install: { marketSource: "release" } } });
  const missing = (args) => args[0] === "show" && args[1] === "v1.8.23:package.json" ? source : "";
  assert.throws(() => buildMarket([item], missing), /Missing verified market package/);
  const badCommit = (args) => args[0] === "show" && args[1] === "v1.8.23:package.json" ? source : "not-a-commit";
  assert.throws(() => buildMarket([item], badCommit), /Missing verified market package/);
  const snapshot = "e".repeat(40);
  const mismatchName = (args) => {
    if (args[0] === "show" && args[1] === "v1.8.23:package.json") return source;
    if (args[0] === "log") return snapshot;
    if (args[0] === "show" && args[1] === `${snapshot}:package.json`) return JSON.stringify({ name: "other-plugin", version: "1.8.23" });
    throw new Error("unexpected git call: " + args.join(" "));
  };
  assert.throws(() => buildMarket([item], mismatchName), /Market package mismatch/);
  const mismatchVersion = (args) => {
    if (args[0] === "show" && args[1] === "v1.8.23:package.json") return source;
    if (args[0] === "log") return snapshot;
    if (args[0] === "show" && args[1] === `${snapshot}:package.json`) return JSON.stringify({ name: "dsh-purge-community", version: "1.8.22" });
    throw new Error("unexpected git call: " + args.join(" "));
  };
  assert.throws(() => buildMarket([item], mismatchVersion), /Market package mismatch/);
});

test("market index stays self-contained for the fork with English metadata only", () => {
  const index = buildMarket([release("1.6.5")], git);
  assert.equal(index.format, 1);
  assert.equal(index.plugins.length, 1);
  assert.equal(index.plugins[0].name, "dsh-purge-community");
  assert.equal(index.plugins[0].repository.url, "https://github.com/boudywho/dsh-purge-en");
  assert.equal(index.plugins[0].author, "boudywho (English localization); upstream by kingcharleslzy-ai; original dsh-purge by YuJunZhiXue");
  const serialized = JSON.stringify(index);
  assert.doesNotMatch(serialized, /dsh-qwen-studio|dsh-h3-video|dsh-breeze-voice/);
  assert.doesNotMatch(serialized, /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/);
});

test("the install manifest pins the package archive to its own release tag", async () => {
  const {readFile} = await import("node:fs/promises");
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.dsh.install.tarball,
    `https://github.com/boudywho/dsh-purge-en/releases/download/v${pkg.version}/${pkg.name}-${pkg.version}.tgz`);
  assert.equal(pkg.dsh.install.git, "https://github.com/boudywho/dsh-purge-en.git");
  assert.equal(pkg.dsh.install.marketSource, "release");
});
