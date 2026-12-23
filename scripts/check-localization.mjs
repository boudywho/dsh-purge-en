#!/usr/bin/env node
// Localization audit: fail if any tracked text file still contains CJK characters or
// CJK/full-width punctuation. Functional matchers for host-emitted Chinese are stored
// as \uXXXX escapes, so this scan can stay strict.
//
// The sealed runtime prompt is decoded and checked separately, and prompt-bearing
// files are checked for leftover Chinese reply/thinking directives.
//
// Usage:
//   node scripts/check-localization.mjs            # scan every tracked text file
//   node scripts/check-localization.mjs --list     # also print per-file hit counts
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CJK = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/u;
const CJK_GLOBAL = /[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/gu;
// Catch leftover natural-language instructions such as "reply in Simplified Chinese"
// or "think in Chinese". These are not host-language matchers; they are output policy.
const CHINESE_DIRECTIVE =
  /\b(?:reply|respond|answer|write|output|speak|think|reason)\b(?:\s+(?:to|in|using))?\s+(?:simplified\s+)?chinese\b/gi;
const TEXT_EXT = new Set([
  "", ".md", ".markdown", ".txt", ".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".jsw",
  ".json", ".jsonl", ".yml", ".yaml", ".sh", ".ps1", ".wscript", ".cs", ".html", ".css",
  ".svg", ".xml", ".toml", ".gitignore", ".npmignore",
]);
const SKIP = new Set([".git", "node_modules"]);

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8", cwd: ROOT });
  return out.split("\0").filter(Boolean);
}

function isText(pathname) {
  const lower = pathname.toLowerCase();
  const dot = lower.lastIndexOf(".");
  const ext = dot < 0 ? "" : lower.slice(dot);
  const base = lower.slice(lower.lastIndexOf("/") + 1);
  if (/\.(?:png|jpg|jpeg|gif|webp)$/.test(lower)) return false;
  return TEXT_EXT.has(ext) || base === ".gitignore" || base === ".npmignore";
}

// Prompt-bearing production files. Tests, docs, and localization scripts may quote
// the banned directive as data; they are covered by the raw CJK scan instead.
function isDirectiveScope(file) {
  return file.startsWith("presets/") || file.startsWith("skills/") || file.startsWith("lib/");
}

function scanDirectives(text) {
  CHINESE_DIRECTIVE.lastIndex = 0;
  return CHINESE_DIRECTIVE.test(text);
}

const list = process.argv.includes("--list");
const hits = [];
const directiveHits = [];
let scanned = 0;

for (const file of trackedFiles()) {
  if (SKIP.has(file.split("/")[0])) continue;
  if (!isText(file)) continue;
  const abs = path.join(ROOT, file);
  if (!fs.existsSync(abs)) continue;
  const text = fs.readFileSync(abs, "utf8");
  scanned += 1;
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i += 1) {
    if (CJK.test(lines[i])) hits.push({ file, line: i + 1, text: lines[i].trim().slice(0, 160) });
    if (isDirectiveScope(file) && scanDirectives(lines[i])) {
      directiveHits.push({ file, line: i + 1, text: lines[i].trim().slice(0, 160) });
    }
  }
}

let runtimeText = "";
let runtimeError = "";
try {
  const { openSlot } = await import(pathToFileURL(path.join(ROOT, "lib", "table-read.js")).href);
  runtimeText = openSlot();
} catch (error) {
  runtimeError = error && error.message ? error.message : String(error);
}

const runtimeLabel = "lib/asset-table.js (decoded openSlot())";
const runtimeIssues = [];
const runtimeCjk = runtimeText.match(CJK_GLOBAL) || [];
if (runtimeError) {
  runtimeIssues.push(`${runtimeLabel}: ${runtimeError}`);
} else if (!runtimeText.trim()) {
  runtimeIssues.push(`${runtimeLabel}: decoded runtime prompt is empty`);
} else {
  const runtimeLines = runtimeText.split("\n");
  for (let i = 0; i < runtimeLines.length; i += 1) {
    if (CJK.test(runtimeLines[i])) {
      hits.push({ file: runtimeLabel, line: i + 1, text: runtimeLines[i].trim().slice(0, 160) });
    }
    if (scanDirectives(runtimeLines[i])) {
      directiveHits.push({ file: runtimeLabel, line: i + 1, text: runtimeLines[i].trim().slice(0, 160) });
    }
  }
}

if (hits.length === 0 && directiveHits.length === 0 && runtimeIssues.length === 0) {
  console.log(
    `✓ localization clean: ${scanned} text files scanned, no CJK or full-width characters; ` +
    `decoded openSlot(): ${runtimeText.length} chars, 0 CJK; 0 Chinese reply/thinking directives`,
  );
  process.exit(0);
}

if (hits.length) {
  console.error(`✗ localization leftovers: ${hits.length} line(s) in ${new Set(hits.map((h) => h.file)).size} file(s)`);
  const byFile = new Map();
  for (const hit of hits) byFile.set(hit.file, (byFile.get(hit.file) || 0) + 1);
  for (const [file, count] of [...byFile.entries()].sort((a, b) => b[1] - a[1])) {
    console.error(`  - ${file}: ${count}`);
    if (list) for (const hit of hits.filter((h) => h.file === file)) console.error(`      ${hit.line}: ${hit.text}`);
  }
  if (runtimeCjk.length) console.error(`  decoded openSlot() contains ${runtimeCjk.length} CJK character(s)`);
}

if (directiveHits.length) {
  console.error(`✗ Chinese reply/thinking directives: ${directiveHits.length} line(s)`);
  const directiveFiles = new Map();
  for (const hit of directiveHits) directiveFiles.set(hit.file, (directiveFiles.get(hit.file) || 0) + 1);
  for (const [file, count] of [...directiveFiles.entries()].sort((a, b) => b[1] - a[1])) {
    console.error(`  - ${file}: ${count}`);
    if (list) {
      for (const hit of directiveHits.filter((h) => h.file === file)) {
        console.error(`      ${hit.line}: ${hit.text}`);
      }
    }
  }
}

if (runtimeIssues.length) {
  console.error(`✗ runtime prompt check failed:`);
  for (const issue of runtimeIssues) console.error(`  - ${issue}`);
}

process.exit(1);
