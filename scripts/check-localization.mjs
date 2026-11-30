#!/usr/bin/env node
// Localization audit: fail if any tracked text file still contains CJK characters or
// CJK/full-width punctuation. Functional matchers for host-emitted Chinese are stored
// as \uXXXX escapes, so this scan can stay strict.
//
// Usage:
//   node scripts/check-localization.mjs            # scan every tracked text file
//   node scripts/check-localization.mjs --list     # also print per-file hit counts
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const CJK = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/u;
const TEXT_EXT = new Set([
  "", ".md", ".markdown", ".txt", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx",
  ".json", ".jsonl", ".yml", ".yaml", ".sh", ".ps1", ".wscript", ".html", ".css",
  ".svg", ".xml", ".toml", ".gitignore", ".npmignore",
]);
const SKIP = new Set([".git", "node_modules"]);

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" });
  return out.split("\0").filter(Boolean);
}

function isText(path) {
  const lower = path.toLowerCase();
  const dot = lower.lastIndexOf(".");
  const ext = dot < 0 ? "" : lower.slice(dot);
  if (path.endsWith(".png") || path.endsWith(".jpg") || path.endsWith(".jpeg") || path.endsWith(".gif") || path.endsWith(".webp")) return false;
  return TEXT_EXT.has(ext) || lower.endsWith(".gitignore") || lower.endsWith(".npmignore");
}

const list = process.argv.includes("--list");
const hits = [];
let scanned = 0;
for (const file of trackedFiles()) {
  if (SKIP.has(file.split("/")[0])) continue;
  if (!isText(file)) continue;
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, "utf8");
  scanned += 1;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    if (CJK.test(lines[i])) hits.push({ file, line: i + 1, text: lines[i].trim().slice(0, 160) });
  }
}

if (hits.length === 0) {
  console.log(`✓ localization clean: ${scanned} text files scanned, no CJK or full-width characters`);
  process.exit(0);
}

console.error(`✗ localization leftovers: ${hits.length} line(s) in ${new Set(hits.map((h) => h.file)).size} file(s)`);
const byFile = new Map();
for (const hit of hits) byFile.set(hit.file, (byFile.get(hit.file) || 0) + 1);
for (const [file, count] of [...byFile.entries()].sort((a, b) => b[1] - a[1])) {
  console.error(`  - ${file}: ${count}`);
  if (list) for (const hit of hits.filter((h) => h.file === file)) console.error(`      ${hit.line}: ${hit.text}`);
}
process.exit(1);
