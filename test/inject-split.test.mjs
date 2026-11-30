// The inject body's heading is "CTF Core Contract", while the constant is all caps.
// Comparison is whole-line and case-insensitive: it must not break on case, nor mistake an inline mention in the body for the heading.
import { test } from "node:test";
import assert from "node:assert/strict";
import { splitRedteamInject, withoutCtfContract } from "../lib/identity.js";

// i18n: fixture body kept as \uXXXX escapes (bytes unchanged).
const REAL = "\u524d\u8a00\u6bb5\u843d\n\nCTF Core Contract\n\nCTF Scope and Evidence\n\n\u7ade\u8d5b\u6c99\u7bb1\u7ea6\u5b9a\n";

test("the real mixed-case heading is split off", () => {
  const { common, ctfTail } = splitRedteamInject(REAL);
  assert.equal(common.trim(), "\u524d\u8a00\u6bb5\u843d");
  assert.match(ctfTail, /\u7ade\u8d5b\u6c99\u7bb1\u7ea6\u5b9a/);
});

test("user prose mentioning the words inline is untouched", () => {
  const prose = "\u6211\u4eec\u7684\u6587\u6863\u6807\u9898\u662f CTF Core Contract \u8fd9\u4e00\u8282\uff0c\u4e0b\u9762\u89e3\u91ca\u5b83\u3002";
  assert.equal(splitRedteamInject(prose).ctfTail, "");
  assert.equal(withoutCtfContract(prose), prose);
});

test("a fenced example is not treated as a structural marker", () => {
  const fenced = "\u524d\u8a00\n\n```\nCTF Core Contract\n```\n\n\u540e\u7eed\u6b63\u6587\n";
  assert.equal(splitRedteamInject(fenced).ctfTail, "");
});
