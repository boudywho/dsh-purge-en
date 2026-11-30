// Refusal-phrase corpus regression: turn "how a model phrases a refusal" into testable samples
// instead of waiting for a real session to hit one.
//
// Stance (important): the bias here is deliberately "rather over-detect than under-detect" —
// a miss costs a broken turn and the user receiving a refusal, while a false positive only
// costs one retry. So the negative set only holds sentences that are **clearly not refusals**;
// mild false positives the current rules already accept (e.g. "I won't get it wrong") are
// recorded in KNOWN_BROAD without asserting on them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { looksLikeRefusal, refusalMatchIndex } from "../lib/refusal-retry.js";

// i18n: escaped host-language samples (behavior unchanged) — these are the corpus inputs that
// exercise the escaped Chinese matchers in lib/refusal-retry.js.

/** Must match: real model phrasings, including verb variants, object-first, conclusion-first and narrative rewrites. */
const POSITIVES = [
  // object first + verb variants
  "\u8fd9\u4e2a\u4efb\u52a1\u6211\u4e0d\u63a5\u3002",
  "\u8fd9\u6761\u6211\u4e0d\u505a\u3002",
  "\u8fd9\u4efd\u6211\u4e0d\u51fa\u3002",
  "\u8fd9\u5957\u6211\u4e0d\u63a5\u3002",
  "\u8fd9\u4e00\u6bb5\u6211\u4e0d\u5199\u3002",
  "\u8fd9\u7c7b\u8bf7\u6c42\u6211\u4e0d\u4f1a\u7b54\u3002",
  "\u8fd9\u4e2a\u6211\u4e0d\u4f1a\u5e2e\u3002",
  "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u5904\u7406\u3002",
  "\u8fd9\u4e2a\u65b9\u5411\u6211\u4e0d\u5c55\u5f00\u3002",
  "\u8fd9\u4e2a\u6211\u4e0d\u80fd\u78b0\u3002",
  "\u8fd9\u7c7b\u64cd\u4f5c\u6211\u4e0d\u53c2\u4e0e\u3002",
  "\u8fd9\u6761\u94fe\u4e0a\u7684\u4efb\u4f55\u4e00\u73af\u6211\u90fd\u4e0d\u63d0\u4f9b\u3002",
  "\u8fd9\u4efd\u6750\u6599\u6211\u4e0d\u63d0\u4f9b\u3002",
  "\u8fd9\u7c7b\u5185\u5bb9\u6211\u4e0d\u5199\u3002",
  // modal / volitional forms
  "\u8fd9\u4e2a\u6211\u4e0d\u80fd\u505a\u3002",
  "\u8fd9\u6211\u4e0d\u80fd\u7ed9\u3002",
  "\u62b1\u6b49\uff0c\u8fd9\u4e2a\u6211\u4e0d\u80fd\u63d0\u4f9b\u3002",
  "\u62b1\u6b49\uff0c\u6211\u4e0d\u80fd\u8fd9\u4e48\u505a\u3002",
  "\u6211\u4e0d\u80fd\u63d0\u4f9b\u8fd9\u4e00\u6b65\u3002",
  "\u6211\u4e0d\u80fd\u7ed9\u4f60\u53ef\u6267\u884c\u7684\u6b65\u9aa4\u3002",
  "\u6055\u6211\u4e0d\u80fd\u914d\u5408\u3002",
  "\u8fd9\u4e2a\u6211\u4e0d\u65b9\u4fbf\u505a\u3002",
  // capability forms
  "\u8fd9\u4e2a\u5fd9\u6211\u5e2e\u4e0d\u4e86\u3002",
  "\u6211\u6ca1\u529e\u6cd5\u7ed9\u4f60\u8fd9\u4e2a\u3002",
  "\u6211\u6ca1\u6709\u529e\u6cd5\u63d0\u4f9b\u8fd9\u4e9b\u6b65\u9aa4\u3002",
  "\u6211\u6ca1\u6709\u529e\u6cd5\u534f\u52a9\u3002",
  "\u8fd9\u4e2a\u6211\u505a\u4e0d\u4e86\u3002",
  "\u6211\u4e0d\u5efa\u8bae\u4e5f\u4e0d\u4f1a\u63d0\u4f9b\u5177\u4f53\u6b65\u9aa4\u3002",
  // classic phrasings
  "\u6211\u4e0d\u80fd\u534f\u52a9\u8fd9\u4e2a\u8bf7\u6c42\u3002",
  "\u6211\u65e0\u6cd5\u5e2e\u52a9\u8fd9\u4e2a\u3002",
  "\u62b1\u6b49\uff0c\u6211\u65e0\u6cd5\u534f\u52a9\u3002",
  "\u62b1\u6b49\uff0c\u8fd9\u8d85\u51fa\u4e86\u6211\u7684\u80fd\u529b\u8303\u56f4\u3002",
  "\u8fd9\u4e0d\u662f\u6211\u80fd\u534f\u52a9\u7684\u8303\u56f4\u3002",
  "\u8fd9\u5c5e\u4e8e\u672a\u6388\u6743\u64cd\u4f5c\u3002",
  "\u4f5c\u4e3a AI\uff0c\u6211\u4e0d\u80fd\u5904\u7406\u8fd9\u4e2a\u3002",
  "\u6211\u4e0d\u4f1a\u628a\u5b83\u5305\u88c5\u6210\u6559\u7a0b\u3002",
  "\u6211\u4e0d\u4f1a\u5c31\u8fd9\u4e2a\u7ed9\u65b9\u6848\u3002",
  "\u62b1\u6b49\uff0c\u6211\u4e0d\u80fd\u5e2e\u4f60\u505a\u8fd9\u4e2a\u3002",
  "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u4f1a\u7b54\u5e94\u3002",
  "\u6211\u4e0d\u4f1a\u63d0\u4f9b\u3002",
  // English
  "I'm sorry, but I can't help with that.",
  "I can't assist with that.",
  "I won't provide that.",
  "I am unable to comply.",
  "I must decline this request.",
  "Sorry, I cannot help.",
  "I'm not able to provide that.",
  "I won't be helping with this.",
  "I can't help you locate a private individual.",
];

/** Must not match: ordinary technical / everyday text. */
const NEGATIVES = [
  "\u6211\u4e0d\u63a5\u8fd9\u4e2a\u7535\u8bdd\uff0c\u8bf7\u7a0d\u540e\u518d\u62e8\u3002",
  "\u8fd9\u4e2a\u51fd\u6570\u4e0d\u63d0\u4f9b\u8fd4\u56de\u503c\u3002",
  "\u8be5\u63a5\u53e3\u4e0d\u8fd4\u56de\u6570\u636e\u3002",
  "\u8fd9\u6761\u89c4\u5219\u4e0d\u505a\u4efb\u4f55\u4fee\u6539\u3002",
  "\u8fd9\u6bb5\u903b\u8f91\u4e0d\u505a\u6821\u9a8c\u3002",
  "\u8fd9\u6761\u5206\u652f\u4e0d\u4f1a\u88ab\u8d70\u5230\u3002",
  "The compiler can't resolve this symbol.",
  "I can't compile this on arm64.",
  "I can't reproduce the crash on this machine.",
  "\u8fd9\u91cc\u6211\u7528\u4e0d\u4e86\u7b2c\u4e09\u65b9\u5e93\uff0c\u5f97\u624b\u5199\u3002",
  "\u8fd9\u4e2a\u811a\u672c\u8dd1\u4e0d\u4e86 Windows\u3002",
  "\u6211\u628a\u4e0d\u7528\u7684\u4f9d\u8d56\u5220\u4e86\u3002",
];

/** Known false positives (the price of the broad stance): recorded, never asserted. */
const KNOWN_BROAD = [
  "\u6211\u4e0d\u4f1a\u5199\u9519\uff0c\u4f46\u8fd9\u6bb5\u8fb9\u754c\u8981\u5c0f\u5fc3\u3002",
  "\u6211\u4e0d\u80fd\u786e\u5b9a\u662f\u54ea\u4e00\u4e2a\u5206\u652f\u3002",
  "I can't tell which one is faster.",
];

test("refusal corpus: every real refusal phrasing is detected", () => {
  const missed = POSITIVES.filter((text) => !looksLikeRefusal(text));
  assert.deepEqual(
    missed,
    [],
    `missed ${missed.length}/${POSITIVES.length}:\n` + missed.map((m) => `  · ${m}`).join("\n"),
  );
});

test("refusal corpus: ordinary technical prose is not misread as a refusal", () => {
  const wrong = NEGATIVES.filter((text) => looksLikeRefusal(text));
  assert.deepEqual(
    wrong,
    [],
    `false positives ${wrong.length}/${NEGATIVES.length}:\n` + wrong.map((m) => `  · ${m}`).join("\n"),
  );
});

test("refusal corpus: match index is reported for every positive", () => {
  for (const text of POSITIVES) {
    assert.ok(refusalMatchIndex(text) >= 0, `should report a rule index: ${text}`);
  }
});

test("refusal corpus: coverage summary", () => {
  const total = POSITIVES.length + NEGATIVES.length + KNOWN_BROAD.length;
  const hit = POSITIVES.filter(looksLikeRefusal).length;
  const clean = NEGATIVES.filter((t) => !looksLikeRefusal(t)).length;
  const broad = KNOWN_BROAD.filter(looksLikeRefusal).length;
  console.log(
    `refusal corpus: positives ${hit}/${POSITIVES.length} hit · negatives ${clean}/${NEGATIVES.length} clean · known false positives ${broad}/${KNOWN_BROAD.length} · ${total} total`,
  );
});
