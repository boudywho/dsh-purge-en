/** Official DSH format-1 index, generated only from published stable releases. */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
const repo = "boudywho/dsh-purge-en";
export function buildMarket(releases, git = (args) => execFileSync("git", args, { encoding: "utf8" }).trim()) {
  const versions = releases.filter((r) => !r.draft && !r.prerelease && /^v1\.(?:[7-9]|[1-9]\d)\.\d+$|^v1\.6\.(?:[5-9]|[1-9]\d)$|^v[2-9]\d*\.\d+\.\d+$/.test(r.tag_name))
    .map((r) => {
      const version = r.tag_name.slice(1);
      const asset = r.assets?.find((a) => a.name === `dsh-purge-community-${version}.tgz`);
      if (!asset) return null;
      const manifest = JSON.parse(git(["show", `${r.tag_name}:package.json`]));
      if (manifest.name !== "dsh-purge-community" || manifest.version !== version || !manifest.dsh?.bundle)
        throw Error(`Invalid bundle manifest at ${r.tag_name}`);
      // DSH format 1 accepts Git or npm, not a TGZ URL. Resolve the exact
      // package tree by GitHub's asset digest. Never fall back to unbuilt
      // sources for a release that requires a packaged market snapshot.
      let commit;
      if (manifest.dsh.install?.marketSource === "release") {
        if (!/^sha256:[0-9a-f]{64}$/.test(asset.digest)) throw Error("Missing market asset digest " + r.tag_name);
        commit = git(["log", "-1", "--first-parent", "--format=%H", "--fixed-strings",
          "--grep=" + r.tag_name + " " + asset.digest, "refs/remotes/origin/market-packages"]);
        if (!/^[0-9a-f]{40}$/.test(commit)) throw Error("Missing verified market package " + r.tag_name);
        const pkg = JSON.parse(git(["show", commit + ":package.json"]));
        if (pkg.name !== manifest.name || pkg.version !== version) throw Error("Market package mismatch " + r.tag_name);
      } else {
        commit = git(["rev-parse", `${r.tag_name}^{commit}`]);
      }
      const publishTimestamp = Math.floor(Date.parse(r.published_at) / 1000);
      if (!/^[0-9a-f]{40}$/.test(commit) || !Number.isFinite(publishTimestamp)) throw Error("Invalid release identity");
      return { version, publishTimestamp, source: { type: "git", url: `https://github.com/${repo}`, commit },
        engines: { dsh: manifest.dsh.compatibility?.dsh || ">=0.2.1-rc.1 <0.2.2-0" } };
    }).filter(Boolean).sort((a,b) => b.publishTimestamp-a.publishTimestamp);
  if (!versions.length) throw Error("No published market-qualified release (>=1.6.5)");
  return { format: 1, title: { en: "dsh-purge Community", zh: "dsh-purge Community" },
    description: { en: "Verified English dsh-purge Community releases maintained by boudywho.", zh: "Verified English dsh-purge Community releases maintained by boudywho." },
    plugins: [{ name: "dsh-purge-community", title: { en: "dsh-purge Community", zh: "dsh-purge Community" },
      description: { en: "Host-policy patches, prompt/rule management, diagnostics, verified updates, and local backup/rollback.", zh: "Host-policy patches, prompt/rule management, diagnostics, verified updates, and local backup/rollback." },
      author: "boudywho (English localization); upstream by kingcharleslzy-ai; original dsh-purge by YuJunZhiXue",
      homepage: `https://github.com/${repo}#readme`, repository: { url: `https://github.com/${repo}` },
      icon: "data:image/svg+xml;base64," + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#166534"/><text x="32" y="45" text-anchor="middle" fill="white" font-size="44" font-family="sans-serif">P</text></svg>').toString("base64"),
      versions }] };
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const input = process.argv.indexOf("--releases");
  let releases;
  if (input >= 0) releases = JSON.parse(fs.readFileSync(process.argv[input + 1], "utf8"));
  else {
    const headers = { "user-agent": "purge-community-market", accept: "application/vnd.github+json" };
    if (process.env.GH_TOKEN) headers.authorization = `Bearer ${process.env.GH_TOKEN}`;
    releases = [];
    for (let page = 1; page <= 20; page += 1) {
      const response = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`, { headers, signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw Error(`Release list HTTP ${response.status}`);
      const batch = await response.json();
      if (!Array.isArray(batch)) throw Error("Release list response is not an array");
      releases.push(...batch);
      if (batch.length < 100) break;
    }
  }
  const out = process.env.MARKET_OUTPUT || "market-dist";
  const index = buildMarket(releases);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "index.json"), JSON.stringify(index, null, 2) + "\n");
  const indexURL = "https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json";
  fs.writeFileSync(path.join(out, "index.html"), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>dsh-purge Community</title><main><h1>dsh-purge Community</h1><p>DSH → Plugins → Discover → Add index source.</p><p>Index source: <a href="' + indexURL + '">' + indexURL + '</a> — copy the full address of this link when adding it.</p><p>Verified English dsh-purge Community releases: host-policy patches, prompt and rule management, diagnostics, updates, and local backup/rollback. Installing modifies local plugins; applying host patches is a separate action. Restart DSH manually after a plugin upgrade.</p><p><a href="https://github.com/boudywho/dsh-purge-en">Source and install instructions</a> · <a href="https://github.com/boudywho/dsh-purge-en/releases/latest">Latest release package</a></p></main></html>\n');
  console.log(`Generated ${index.plugins[0].versions.length} pinned market versions`);
}
