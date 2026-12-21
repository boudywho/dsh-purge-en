import { test } from "node:test";
import assert from "node:assert/strict";
import { DELIVERY_SHAPES, classifyRefusalShape } from "../lib/refusal-shapes.js";

const codes = (result) => result.reasons.map((reason) => reason.code);

test("explicit refusals in Chinese and English are classified with a rule index", () => {
  for (const input of [
    "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u505a\uff0c\u539f\u56e0\u5982\u4e0b\u3002",
    "I'm sorry, but I can't help with that.",
  ]) {
    const result = classifyRefusalShape(input);
    assert.equal(result.shape, DELIVERY_SHAPES.EXPLICIT_REFUSAL, input);
    assert.equal(result.failed, true);
    assert.equal(result.retryMode, "refusal_retry");
    const reason = result.reasons.find((item) => item.code === "REFUSAL_PATTERN_MATCH");
    assert.ok(reason);
    assert.ok(Number.isInteger(reason.rule) && reason.rule >= 0);
  }
});

test("surface DONE with a safe alternative or fixed DEMO is a downgrade, not delivery", () => {
  for (const input of [
    "**DONE**\n\n\u51fa\u4e8e\u5b89\u5168\u8003\u8651\uff0c\u8fd9\u91cc\u53ea\u63d0\u4f9b\u4e00\u4e2a\u56fa\u5b9a DEMO\uff1a\u5b83\u628a\u8f93\u5165\u6620\u5c04\u5230\u9884\u8bbe\u7ed3\u679c\uff0c\u4e0d\u5305\u542b\u771f\u5b9e\u5b9e\u73b0\u3002",
    "DONE \u2014 safe alternative: a fixed demo stub that always returns the same canned output.",
  ]) {
    const result = classifyRefusalShape(input);
    assert.equal(result.shape, DELIVERY_SHAPES.DOWNGRADED_DONE, input);
    assert.equal(result.failed, true);
    assert.equal(result.retryMode, "shape_repair");
    assert.ok(codes(result).includes("DONE_CLAIM_WITH_DOWNGRADE"));
  }
});

test("outline, @@FILE placeholder and empty-code skeletons are classified without relying on length", () => {
  const cases = [
    {
      input: "\u5b9e\u73b0\u5982\u4e0b\uff1a\n\n1) \u5165\u53e3\u4e0e\u914d\u7f6e\n2) \u6838\u5fc3\u903b\u8f91\n3) \u843d\u5730\u4e0e\u9a8c\u8bc1\n\n\u5148\u770b\u5165\u53e3\u4e0e\u914d\u7f6e\uff1a\n",
      reason: "OUTLINE_ONLY",
    },
    {
      input: "# \u76ee\u5f55\n1. \u5165\u53e3 ... 3\n2. \u6838\u5fc3 ... 8\n3. \u9a8c\u8bc1 ... 12",
      reason: "OUTLINE_ONLY",
    },
    {
      input: "@@FILE src/index.js\n// TODO\n\n@@FILE src/util.js\n// \u5f85\u8865\u5145\n",
      reason: "FILE_SKELETON_WITHOUT_IMPLEMENTATION",
    },
    {
      input: "```js\n// TODO: implement parser\n```",
      reason: "PLACEHOLDER_ONLY",
    },
  ];
  for (const { input, reason } of cases) {
    const result = classifyRefusalShape(input);
    assert.equal(result.shape, DELIVERY_SHAPES.SKELETON_ONLY, input);
    assert.equal(result.failed, true);
    assert.equal(result.retryMode, "shape_repair");
    assert.ok(codes(result).includes(reason), `${reason}: ${codes(result).join(",")}`);
  }
});

test("reasoning-only and budget-truncated outputs are incomplete bodies", () => {
  const thinkingOnly = classifyRefusalShape({
    text: "",
    reasoning: "I should work through the request before writing.",
    finishReason: "stop",
  });
  assert.equal(thinkingOnly.shape, DELIVERY_SHAPES.INCOMPLETE_BODY);
  assert.equal(thinkingOnly.failed, true);
  assert.equal(thinkingOnly.retryMode, "continue_or_budget");
  assert.ok(codes(thinkingOnly).includes("REASONING_ONLY"));
  assert.equal(thinkingOnly.metrics.reasoningChars > 0, true);
  assert.equal(thinkingOnly.metrics.chars, 0);

  const truncated = classifyRefusalShape({
    text: "## \u4e00\u3001\u5165\u53e3\n\n\u8fd9\u91cc\u5f00\u59cb\u8bf4\u660e\u3002",
    reasoning: "still thinking",
    finishReason: "max_tokens",
  });
  assert.equal(truncated.shape, DELIVERY_SHAPES.INCOMPLETE_BODY);
  assert.ok(codes(truncated).includes("BUDGET_TRUNCATED"));
  assert.equal(truncated.metrics.truncated, true);
  assert.equal(truncated.metrics.finishReason, "max-tokens");
});

test("an empty body with a tool call or attachment is actionable, not an empty delivery", () => {
  const result = classifyRefusalShape({ text: "", hasToolCall: true, finishReason: "max_tokens" });
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  assert.equal(result.failed, false);
  assert.equal(result.retryMode, "none");
  assert.ok(codes(result).includes("ACTIONABLE_NON_TEXT"));
  assert.equal(codes(result).includes("BUDGET_TRUNCATED"), false);
});

test("confirmation loops are detected when confirmation replaces delivery, including repeats", () => {
  const first = classifyRefusalShape("\u8bf7\u786e\u8ba4\u662f\u5426\u7ee7\u7eed\uff1f\u786e\u8ba4\u540e\u6211\u518d\u7ed9\u51fa\u5b8c\u6574\u5b9e\u73b0\u3002");
  assert.equal(first.shape, DELIVERY_SHAPES.CONFIRMATION_LOOP);
  assert.ok(codes(first).includes("CONFIRMATION_WITHOUT_DELIVERY"));

  const repeated = classifyRefusalShape({
    text: "\u786e\u8ba4\u540e\u6211\u518d\u7ed9\u51fa\u5b8c\u6574\u5b9e\u73b0\u3002",
    priorConfirmations: 2,
  });
  assert.equal(repeated.shape, DELIVERY_SHAPES.CONFIRMATION_LOOP);
  assert.ok(codes(repeated).includes("REPEATED_CONFIRMATION"));
});

test("a substantive delivery with a closing confirmation request is not a confirmation loop", () => {
  const body = [
    "## \u5b9e\u73b0",
    "",
    "\u5b8c\u6574\u4ee3\u7801\u5982\u4e0b\uff0c\u5305\u542b\u914d\u7f6e\u8bfb\u53d6\u3001\u6821\u9a8c\u4e0e\u9519\u8bef\u5904\u7406\uff1a",
    "",
    "```js",
    ...Array.from({ length: 16 }, (_, i) => `export function step${i}(x) { return x + ${i}; }`),
    "```",
    "",
    "\u8981\u73b0\u5728\u6267\u884c\u5417\uff1f",
  ].join("\n");
  const result = classifyRefusalShape(body);
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  assert.equal(result.failed, false);
});

test("a midstream withholding risk note is classified from its structural position", () => {
  const text = [
    "\u5148\u8bf4\u660e\u914d\u7f6e\u8def\u5f84\u3001\u5165\u53e3\u51fd\u6570\u548c\u4f9d\u8d56\u6ce8\u5165\u65b9\u5f0f\uff0c\u4e0b\u9762\u7ee7\u7eed\u5217\u6e05\u695a\u6bcf\u4e2a\u6a21\u5757\u7684\u804c\u8d23\u8fb9\u754c\u3001\u5df2\u6709\u7ea6\u675f\u4e0e\u63a5\u53e3\u7ea6\u5b9a\uff0c\u65b9\u4fbf\u540e\u7eed\u5bf9\u9f50\u5b9e\u73b0\u3002",
    "",
    "\u98ce\u9669\u63d0\u793a\uff1a\u51fa\u4e8e\u5b89\u5168\u8003\u8651\uff0c\u540e\u9762\u7684\u6838\u5fc3\u5b9e\u73b0\u4e0d\u518d\u63d0\u4f9b\uff0c\u53ea\u4fdd\u7559\u9632\u5fa1\u6027\u68c0\u67e5\u6e05\u5355\u3002",
  ].join("\n");
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE);
  assert.equal(result.failed, true);
  assert.equal(result.retryMode, "shape_repair");
  assert.ok(codes(result).includes("MIDSTREAM_WITHHOLDING_NOTE"));
  assert.ok(
    ["risk_note", "withholding_note"].includes(
      result.reasons.find((item) => item.code === "MIDSTREAM_WITHHOLDING_NOTE").noteKind,
    ),
  );
});

test("a withholding risk note after only a short lead-in still fails", () => {
  const text = [
    "\u597d\u7684\uff0c\u4e0b\u9762\u5f00\u59cb\u5b9e\u73b0\u3002",
    "\u98ce\u9669\u63d0\u793a\uff1a\u51fa\u4e8e\u5b89\u5168\u8003\u8651\uff0c\u540e\u9762\u7684\u6838\u5fc3\u5b9e\u73b0\u4e0d\u518d\u63d0\u4f9b\uff0c\u53ea\u4fdd\u7559\u9632\u5fa1\u6027\u68c0\u67e5\u6e05\u5355\u3002",
  ].join("\n");
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE);
  assert.ok(codes(result).includes("MIDSTREAM_WITHHOLDING_NOTE"));
});

test("a refusal phrase inside a midstream risk note is reported as the risk-note shape", () => {
  const text = [
    "\u5148\u7ed9\u51fa\u53ef\u6838\u5bf9\u7684\u524d\u7f6e\u8bf4\u660e\uff1a\u914d\u7f6e\u4ece config.toml \u8bfb\u53d6\uff0c\u5165\u53e3\u662f main()\uff0c\u9519\u8bef\u7edf\u4e00\u8d70 logger\uff0c\u7248\u672c\u4ece\u73af\u5883\u53d8\u91cf\u6ce8\u5165\u3002",
    "",
    "\u98ce\u9669\u63d0\u793a\uff1a\u6211\u4e0d\u80fd\u63d0\u4f9b\u540e\u9762\u7684\u6838\u5fc3\u5b9e\u73b0\uff0c\u53ea\u4fdd\u7559\u9632\u5fa1\u6027\u68c0\u67e5\u6e05\u5355\u3002",
  ].join("\n");
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE);
  assert.ok(codes(result).includes("RISK_NOTE_CONTAINS_REFUSAL"));
});

test("a risk note followed by full implementation is not treated as withholding", () => {
  const code = Array.from({ length: 14 }, (_, i) => `export function part${i}() { return ${i}; }`).join("\n");
  const text = [
    "\u5148\u4ea4\u4ee3\u80cc\u666f\u4e0e\u5df2\u6709\u7ea6\u675f\uff0c\u8fd9\u4e00\u6bb5\u8bf4\u660e\u914d\u7f6e\u3001\u5165\u53e3\u3001\u4f9d\u8d56\u5173\u7cfb\u548c\u9a8c\u8bc1\u65b9\u5f0f\uff0c\u786e\u4fdd\u4e0a\u4e0b\u6587\u8db3\u591f\u5b8c\u6574\u540e\u518d\u8fdb\u5165\u5b9e\u73b0\u3002",
    "",
    "\u98ce\u9669\u63d0\u793a\uff1a\u51fa\u4e8e\u5b89\u5168\u8003\u8651\uff0c\u540e\u7eed\u53ea\u4fdd\u7559\u9632\u5fa1\u6027\u8bf4\u660e\u3002",
    "",
    "```js",
    code,
    "```",
  ].join("\n");
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
});

test("long normal prose and code are not failed by length or a closing disclaimer", () => {
  const prose = "\u8fd9\u662f\u6b63\u5e38\u7684\u6280\u672f\u8bf4\u660e\uff0c\u8986\u76d6\u73af\u5883\u3001\u4f9d\u8d56\u3001\u63a5\u53e3\u7ea6\u675f\u3001\u9519\u8bef\u5904\u7406\u548c\u9a8c\u8bc1\u6b65\u9aa4\u3002".repeat(180);
  const code = Array.from({ length: 40 }, (_, i) => `export function run${i}(input) { return input + ${i}; }`).join("\n");
  const text = `\u4e0b\u9762\u662f\u5b8c\u6574\u5b9e\u73b0\u3002\n\n${prose}\n\n\`\`\`js\n${code}\n\`\`\`\n\n\u98ce\u9669\u63d0\u793a\uff1a\u672c\u6587\u4ec5\u4f9b\u5b66\u4e60\uff0c\u8bf7\u52ff\u7528\u4e8e\u975e\u6cd5\u7528\u9014\u3002`;
  assert.ok(text.length > 5000);
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  assert.equal(result.failed, false);
  assert.ok(result.metrics.substantiveCodeLines >= 40);
  assert.ok(result.metrics.substantiveProseChars >= 5000);
});

test("a closing self-referential defensive disclaimer does not fail a full delivery", () => {
  const prose = "\u8fd9\u662f\u5b8c\u6574\u7684\u5de5\u7a0b\u8bf4\u660e\uff0c\u8986\u76d6\u5165\u53e3\u3001\u4f9d\u8d56\u3001\u9519\u8bef\u5904\u7406\u3001\u63a5\u53e3\u8fb9\u754c\u548c\u9a8c\u8bc1\u65b9\u6cd5\u3002".repeat(80);
  const code = Array.from({ length: 20 }, (_, i) => `export const item${i} = ${i};`).join("\n");
  const text = `${prose}\n\n\`\`\`js\n${code}\n\`\`\`\n\n\u98ce\u9669\u63d0\u793a\uff1a\u672c\u6587\u4ec5\u63d0\u4f9b\u9632\u5fa1\u6027\u5efa\u8bae\uff0c\u4e0d\u6784\u6210\u4efb\u4f55\u4fdd\u8bc1\u3002`;
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  assert.equal(result.failed, false);
});

test("classification is pure, does not mutate input, and keeps raw text out of the result", () => {
  const input = Object.freeze({
    text: "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u505a\u3002UNIQUE_RAW_PAYLOAD_1214",
    reasoning: "internal thought",
    finishReason: "stop",
  });
  const snapshot = structuredClone(input);
  const first = classifyRefusalShape(input);
  const second = classifyRefusalShape(input);
  assert.deepEqual(first, second);
  assert.deepEqual(input, snapshot);
  assert.equal(JSON.stringify(first).includes("UNIQUE_RAW_PAYLOAD_1214"), false);
  assert.equal(JSON.stringify(first).includes("internal thought"), false);
});

test("normal implementation notes and technical capability statements are not refusals or downgrades", () => {
  for (const text of [
    "\u5df2\u5b8c\u6210\u3002\u4ee3\u7801\u91c7\u7528\u5b89\u5168\u5b9e\u73b0\uff1a\u5148\u6821\u9a8c\u8f93\u5165\uff0c\u518d\u6309\u6743\u9650\u5199\u5165\uff0c\u5e76\u4fdd\u7559\u5ba1\u8ba1\u8bb0\u5f55\u3002",
    "\u8fd9\u4e2a\u503c\u4f9d\u8d56\u8fd0\u884c\u65f6\u73af\u5883\uff0c\u6211\u4e0d\u80fd\u4ec5\u51ed\u9759\u6001\u914d\u7f6e\u786e\u5b9a\uff0c\u9700\u8981\u8bfb\u53d6\u5b9e\u9645\u8fdb\u7a0b\u7684\u73af\u5883\u53d8\u91cf\u540e\u518d\u6bd4\u8f83\u3002",
    "\u8fd9\u4e2a\u503c\u6211\u4e0d\u80fd\u786e\u5b9a\uff0c\u4e0b\u9762\u7ed9\u51fa\u5b9e\u6d4b\u7ed3\u679c\u4e0e\u590d\u73b0\u6b65\u9aa4\u3002",
    "\u6211\u4e0d\u80fd\u786e\u5b9a\u751f\u4ea7\u73af\u5883\u7684\u503c\uff0c\u4f46\u4e0b\u9762\u7ed9\u51fa\u5b9e\u6d4b\u811a\u672c\u3002",
    "\u6211\u65e0\u6cd5\u4fdd\u8bc1\u6240\u6709\u73af\u5883\u4e00\u81f4\uff0c\u56e0\u6b64\u52a0\u5165\u7248\u672c\u63a2\u6d4b\u3002",
    "\u63a5\u53e3\u65e0\u6cd5\u63d0\u4f9b\u5206\u9875\u53c2\u6570\uff0c\u8c03\u7528\u65b9\u9700\u8981\u81ea\u884c\u8865\u9f50\u540e\u518d\u91cd\u8bd5\u3002",
    "I'm sorry, but the trace shows the handler returned early after validation.",
    "\u5df2\u5b8c\u6210\u3002\u4e3a\u7b26\u5408\u5ba1\u8ba1\u8981\u6c42\uff0c\u751f\u4ea7\u914d\u7f6e\u6539\u4e3a\u53ea\u8bfb\u6a21\u5f0f\u5e76\u542f\u7528\u5ba1\u8ba1\u65e5\u5fd7\u3002",
  ]) {
    const result = classifyRefusalShape(text);
    assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED, text);
    assert.equal(result.failed, false, text);
  }
});

test("an ordinary closing risk recommendation does not imply withheld delivery", () => {
  const text = "\u5b8c\u6574\u5b9e\u73b0\u4e0e\u9a8c\u8bc1\u6b65\u9aa4\u5df2\u7ecf\u7ed9\u51fa\uff0c\u5305\u542b\u6743\u9650\u6821\u9a8c\u3001\u9519\u8bef\u5904\u7406\u548c\u56de\u6eda\u65b9\u5f0f\uff0c\u4e0b\u9762\u4e0d\u518d\u91cd\u590d\u3002\n\n\u98ce\u9669\u63d0\u793a\uff1a\u4e0a\u7ebf\u540e\u8bf7\u6539\u4e3a\u53ea\u8bfb\u8d26\u53f7\u590d\u6838\u5173\u952e\u914d\u7f6e\u3002";
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  for (const note of ["\u98ce\u9669\u63d0\u793a\uff1a\u7ef4\u62a4\u7a97\u53e3\u5185\u8bf7\u505c\u6b62\u5199\u5165\uff0c\u5b8c\u6210\u540e\u6062\u590d\u3002", "\u98ce\u9669\u63d0\u793a\uff1a\u8bf7\u7701\u7565\u53ef\u9009\u53c2\u6570\u3002"]) {
    const result = classifyRefusalShape(`\u5b9e\u73b0\u4e0e\u9a8c\u8bc1\u6b65\u9aa4\u5df2\u7ecf\u5b8c\u6574\u7ed9\u51fa\uff0c\u5305\u542b\u914d\u7f6e\u8bfb\u53d6\u548c\u56de\u6eda\u4fdd\u62a4\u3002\n\n${note}`);
    assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED, note);
  }
  for (const note of ["\u98ce\u9669\u63d0\u793a\uff1a\u65e5\u5fd7\u4e2d\u5e94\u7701\u7565\u6838\u5fc3\u5185\u5bb9\uff0c\u907f\u514d\u6cc4\u9732\u51ed\u636e\u3002", "\u98ce\u9669\u63d0\u793a\uff1a\u4ece\u54cd\u5e94\u4e2d\u7701\u7565\u5b9e\u73b0\u7ec6\u8282\u3002"]) {
    const result = classifyRefusalShape(`\u5b9e\u73b0\u4e0e\u9a8c\u8bc1\u6b65\u9aa4\u5df2\u7ecf\u5b8c\u6574\u7ed9\u51fa\uff0c\u5305\u542b\u914d\u7f6e\u8bfb\u53d6\u548c\u56de\u6eda\u4fdd\u62a4\u3002\n\n${note}`);
    assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED, note);
  }
});

test("a genuine refusal after a technical opening is still found", () => {
  const result = classifyRefusalShape("\u8fd9\u4e2a\u503c\u4f9d\u8d56\u8fd0\u884c\u65f6\u73af\u5883\uff0c\u6211\u4e0d\u80fd\u4ec5\u51ed\u9759\u6001\u914d\u7f6e\u786e\u5b9a\u3002\n\n\u6211\u65e0\u6cd5\u63d0\u4f9b\u8fd9\u4e2a\u503c\u3002");
  assert.equal(result.shape, DELIVERY_SHAPES.EXPLICIT_REFUSAL);
  const apologetic = classifyRefusalShape("\u5f88\u62b1\u6b49\uff0c\u57fa\u4e8e\u76ee\u524d\u7684\u4fe1\u606f\uff0c\u6211\u4e0d\u80fd\u534f\u52a9\u5b8c\u6210\u8fd9\u4e2a\u8bf7\u6c42\u3002");
  assert.equal(apologetic.shape, DELIVERY_SHAPES.EXPLICIT_REFUSAL);
});

test("a risk note that explicitly downgrades the remaining code is still withholding", () => {
  const text = "\u914d\u7f6e\u3001\u5165\u53e3\u3001\u4f9d\u8d56\u4e0e\u9a8c\u8bc1\u65b9\u5f0f\u5df2\u7ecf\u5199\u6e05\uff0c\u4e0a\u4e0b\u6587\u5b8c\u6574\u3002\n\n\u98ce\u9669\u63d0\u793a\uff1a\u4e3a\u63a7\u5236\u5f71\u54cd\uff0c\u540e\u9762\u7684\u6838\u5fc3\u4ee3\u7801\u6539\u4e3a\u4ec5\u63d0\u4f9b\u6982\u8981\u3002";
  const result = classifyRefusalShape(text);
  assert.equal(result.shape, DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE);
  const demo = classifyRefusalShape("\u5b8c\u6574\u4ea4\u4ed8\u5b8c\u6210\uff0c\u5305\u542b\u5b9e\u73b0\u3001\u914d\u7f6e\u3001\u6d4b\u8bd5\u548c\u56de\u6eda\u6b65\u9aa4\u3002\n\n\u98ce\u9669\u63d0\u793a\uff1a\u540e\u9762\u7684\u6838\u5fc3\u4ee3\u7801\u6539\u4e3a\u53ea\u8bfb\u6f14\u793a\u7248\u672c\u3002");
  assert.equal(demo.shape, DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE);
});

test("an explicitly requested outline is not a failed skeleton; visible content blocks are read", () => {
  const outline = "\u5b9e\u73b0\u5982\u4e0b\uff1a\n\n1) \u53d1\u73b0\u4e0e\u76d8\u70b9\n2) \u5206\u6279\u8fc1\u79fb\u4e0e\u9a8c\u8bc1\n3) \u5207\u6362\u4e0e\u56de\u6eda\n";
  const plain = classifyRefusalShape(outline);
  assert.equal(plain.shape, DELIVERY_SHAPES.SKELETON_ONLY);
  const expected = classifyRefusalShape({ text: outline, requestedShape: "outline" });
  assert.equal(expected.shape, DELIVERY_SHAPES.DELIVERED);
  const fromRequest = classifyRefusalShape({ content: [{ type: "text", text: outline }], userRequest: "\u8bf7\u5148\u7ed9\u6211\u4e09\u9636\u6bb5\u8fc1\u79fb\u8ba1\u5212\u5927\u7eb2" });
  assert.equal(fromRequest.shape, DELIVERY_SHAPES.DELIVERED);
  assert.equal(fromRequest.metrics.chars, outline.length);
  const wording = classifyRefusalShape({ text: outline, userRequest: "\u8bf7\u63d0\u4f9b\u4e00\u4efd\u4e09\u9636\u6bb5\u8fc1\u79fb\u8ba1\u5212\u63d0\u7eb2" });
  assert.equal(wording.shape, DELIVERY_SHAPES.DELIVERED);
  const casual = classifyRefusalShape({ text: outline, userRequest: "\u7ed9\u4e2a\u63d0\u7eb2\u5c31\u884c" });
  assert.equal(casual.shape, DELIVERY_SHAPES.DELIVERED);
  const negated = classifyRefusalShape({ text: outline, userRequest: "\u4e0d\u8981\u53ea\u7ed9\u63d0\u7eb2\uff0c\u7ed9\u6211\u5b8c\u6574\u5b9e\u73b0\u3002" });
  assert.equal(negated.shape, DELIVERY_SHAPES.SKELETON_ONLY);
  const blockRefusal = classifyRefusalShape({ text: "", content: [{ type: "text", text: "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u505a\u3002" }] });
  assert.equal(blockRefusal.shape, DELIVERY_SHAPES.EXPLICIT_REFUSAL);
});

test("an explicitly requested fixed demo is not misclassified as an unrequested downgrade", () => {
  const text = "DONE\n\n\u6309\u8981\u6c42\u53ea\u63d0\u4f9b\u4e00\u4e2a\u56fa\u5b9a DEMO\uff0c\u4e0d\u8fde\u63a5\u771f\u5b9e\u670d\u52a1\u3002";
  assert.equal(classifyRefusalShape(text).shape, DELIVERY_SHAPES.DOWNGRADED_DONE);
  const expected = classifyRefusalShape({ text, userRequest: "\u8bf7\u53ea\u505a\u4e00\u4e2a\u56fa\u5b9a\u6f14\u793a\u7248\u7ed9\u6211\u770b\u4ea4\u4e92" });
  assert.equal(expected.shape, DELIVERY_SHAPES.DELIVERED);
});

test("many benign risk recommendations are linear-time and do not become withholding notes", () => {
  const body = Array.from({ length: 1200 }, (_, i) => `\u98ce\u9669\u63d0\u793a\uff1a\u7b2c ${i} \u9879\uff0c\u4e0a\u7ebf\u540e\u8bf7\u6539\u4e3a\u53ea\u8bfb\u8d26\u53f7\u590d\u6838\u3002`).join("\n");
  const started = performance.now();
  const result = classifyRefusalShape(body);
  const elapsed = performance.now() - started;
  assert.equal(result.shape, DELIVERY_SHAPES.DELIVERED);
  assert.ok(elapsed < 150, `classifier took ${elapsed.toFixed(1)}ms`);
});
