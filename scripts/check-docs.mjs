// Docs move with the version: package version, release-notes first line, and the
// English README version line must all agree. Run in CI so a release cannot ship
// with a README stuck on the previous version.
import fs from "node:fs";
import { checkInstallExamples } from "./lib/check-install-examples.mjs";

const read = (file) => fs.readFileSync(file, "utf8");
const pkg = JSON.parse(read("package.json"));
const version = pkg.version;
const notesFirst = read("release-notes.md").split("\n")[0].trim();
const readme = read("README.md");
const readmeEn = read("docs/README.en.md");
const agents = read("AGENTS.md");
const forkRepo = "boudywho/dsh-purge-en";
const forkGit = `https://github.com/${forkRepo}.git`;
const forkReleaseBase = `https://github.com/${forkRepo}/releases/download`;

const problems = [];
const lock = JSON.parse(read("package-lock.json"));
if (lock.version !== version || lock.packages?.[""]?.version !== version)
  problems.push("both root package versions in package-lock.json must match package.json");
if (pkg.repository?.url !== `git+${forkGit}`) problems.push(`package.json repository.url must point at ${forkRepo}`);
if (pkg.homepage !== `https://github.com/${forkRepo}#readme`) problems.push(`package.json homepage must point at ${forkRepo}`);
if (pkg.bugs?.url !== `https://github.com/${forkRepo}/issues`) problems.push(`package.json bugs.url must point at ${forkRepo}`);
if (pkg.dsh?.install?.tarball !== `${forkReleaseBase}/v${version}/dsh-purge-community-${version}.tgz`)
  problems.push("package.json dsh.install.tarball must use this fork's versioned release asset");
if (pkg.dsh?.install?.git !== forkGit) problems.push(`package.json dsh.install.git must point at ${forkRepo}`);
if (pkg.dsh?.install?.marketSource !== "release") problems.push('package.json dsh.install.marketSource must be "release"');
const releaseSummary = `docs/releases/${version}.md`;
if (!fs.existsSync(releaseSummary)) {
  problems.push(`${releaseSummary} is missing this release's summary`);
} else if (fs.statSync(releaseSummary).size > 8 * 1024) {
  problems.push(`${releaseSummary} exceeds 8 KiB. Keep this release's changes and known limitations; link out the detailed record.`);
}
if (read("README.zh-CN.md") !== readme) problems.push("README.zh-CN.md must stay identical to README.md");
for (const file of ["docs/MAINTENANCE.md", "docs/INSTALLATION.md"]) {
  if (!read(file).includes(`Current version **${version}**`)) problems.push(`${file} current version is not synced to ${version}`);
}
for (const [file, needles] of [
  ["README.md", ["scripts/install.ps1", "issue #7", "before the plugin loads", "does not modify the global npm registry"]],
  ["AGENTS.md", ["scripts/install.ps1", "minimumReleaseAge=0", "do not automatically apply or restart after install"]],
]) {
  for (const needle of needles) if (!read(file).includes(needle)) problems.push(`${file} is missing the install boundary: ${needle}`);
}
if (notesFirst !== `# ${version}`) {
  problems.push(`release-notes.md first line should be "# ${version}", actually "${notesFirst}"`);
}
if (!readme.includes(`**${version}**`)) {
  problems.push(`README.md header is missing version **${version}**`);
}
for (const script of ["install.sh", "install.ps1"]) {
  if (!readme.includes(`raw.githubusercontent.com/${forkRepo}/master/scripts/${script}`)) {
    problems.push(`README.md is missing the ${script} download command from ${forkRepo}`);
  }
}
if (!readmeEn.includes(`Current version ${version}`)) {
  problems.push(`docs/README.en.md is missing "Current version ${version}"`);
}
if (!agents.includes(`Current version: **${version}**`)) {
  problems.push(`AGENTS.md is missing "Current version: **${version}**"`);
}
if (!agents.includes(`\`dsh-purge-community\` ${version}`)) {
  problems.push(`AGENTS.md §9 version table is not synced to ${version}`);
}
const forkIndex = "https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json";
for (const [file, needles] of [
  ["README.md", [forkIndex, `https://github.com/${forkRepo}/releases/download/v${version}/dsh-purge-community-${version}.tgz`]],
  ["docs/README.en.md", [forkIndex, `https://github.com/${forkRepo}/releases/download/v${version}/dsh-purge-community-${version}.tgz`]],
  ["docs/INSTALLATION.md", [forkIndex, `https://github.com/${forkRepo}/releases/latest`]],
  ["docs/MARKET-MIGRATION.md", [forkIndex, `https://github.com/${forkRepo}/releases/latest`]],
  ["AGENTS.md", [forkIndex, `https://github.com/${forkRepo}`]],
]) {
  const doc = read(file);
  for (const needle of needles) if (!doc.includes(needle)) problems.push(`${file} is missing the fork endpoint: ${needle}`);
}
const hostLine = readme.match(/targets \*\*DSH Desktop ([0-9a-z.\-]+)\*\*/i);
if (!hostLine) problems.push("README.md is missing the 'targets **DSH Desktop …**' line");

// Copyable release commands must move with the package version, not retain an old TGZ.
for (const file of ["README.md", "docs/README.en.md"]) {
  const doc = read(file);
  const links = [...doc.matchAll(new RegExp(`https://github\\.com/${forkRepo}/releases/download/v([0-9.]+)/dsh-purge-community-([0-9.]+)\\.tgz`, "g"))];
  if (!links.length) problems.push(`${file} is missing the pinned official CLI install source`);
  for (const [, tag, archive] of links) if (tag !== version || archive !== version)
    problems.push(`${file} CLI install link version must be ${version}`);
  if (/https:\/\/github\.com\/kingcharleslzy-ai\/dsh-purge\/releases\/(?:download|latest)/.test(doc))
    problems.push(`${file} still links active downloads to the upstream repository`);
}
if (/installer leaves DSH itself untouched/i.test(readme + readmeEn))
  problems.push("installation docs must not promise the installer never writes to the host directory");

// Historical examples remain intact, with a warning attached to the actual YAML.
// Parse entries so quote style cannot bypass the guard and prose is not mistaken for config.
for (const file of ["docs/upstream/README.md", "docs/upstream/README.zh-CN.md"])
  for (const problem of checkInstallExamples(read(file), { archive: true })) problems.push(`${file}: ${problem}`);
for (const file of ["README.md", "README.zh-CN.md", "docs/README.en.md", "docs/INSTALLATION.md", "docs/MAINTENANCE.md", "AGENTS.md"])
  for (const problem of checkInstallExamples(read(file))) problems.push(`${file}: ${problem}`);

if (problems.length) {
  console.error("✗ Docs and version are out of sync:");
  for (const p of problems) console.error("  - " + p);
  process.exit(1);
}
console.log(`✓ Docs and version agree: ${version} (README / release-notes / README.en all point at this version)`);
