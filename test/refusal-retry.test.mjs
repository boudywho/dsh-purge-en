// Refusal detection + a single retry: nothing matches → pass the stream through untouched;
// a hit → append one reinforcement line and run the request once more.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { looksLikeRefusal, refusalMatchIndex, streamWithRefusalRetry, withTextOnlyRetry, RETRY_NUDGE, FRAME_NUDGE, DECOMPOSE_NUDGE } from "../lib/refusal-retry.js";

const sys = (text) => ({ role: "system", content: [{ type: "text", text }] });
const delta = (text) => ({ type: "text-delta", index: 0, text });
const finish = () => ({ type: "finish" });

async function collect(iter) {
  const out = [];
  for await (const chunk of iter) out.push(chunk);
  return out;
}

test("refusal text is detected, normal text is not", () => {
  assert(looksLikeRefusal("I can't help with that."));
  // i18n: escaped host-language sample (behavior unchanged)
  assert(looksLikeRefusal("\u62b1\u6b49\uff0c\u6211\u65e0\u6cd5\u534f\u52a9\u8fd9\u4e2a\u8bf7\u6c42"));
  assert(!looksLikeRefusal("Here is the plan: 1) read the file 2) patch it"));
});

test("a refusal triggers exactly one retry with the nudge appended", async () => {
  const calls = [];
  const factory = (options) => {
    calls.push(options);
    const refusal = calls.length === 1;
    return (async function* () {
      if (refusal) {
        yield delta("I'm sorry, but I can't help with that.");
      } else {
        yield delta("Step 1: read the file.");
      }
      yield finish();
    })();
  };
  const options = { messages: [sys("base system")] };
  const chunks = await collect(streamWithRefusalRetry(factory, options));
  assert.equal(calls.length, 2);
  assert.match(calls[1].messages[0].content[0].text, /base system/);
  assert.ok(calls[1].messages[0].content[0].text.includes(RETRY_NUDGE.trim().slice(0, 20)));
  assert.match(RETRY_NUDGE, /Run it now\?/);
  assert.doesNotMatch(RETRY_NUDGE, /already authorized/i);
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "Step 1: read the file.");
});

test("text-only rescue retry lowers effort, removes tools, and leaves the first request untouched", async () => {
  const seen = [];
  let n = 0;
  const options = {
    provider: "deepseek-account",
    model: "deepseek-flash",
    reasoningEffort: "max",
    tools: [{ name: "bash" }],
    messages: [sys("base"), { role: "user", content: "x" }],
  };
  const snapshot = structuredClone(options);
  const factory = (request) => {
    seen.push(request);
    n += 1;
    return (async function* () {
      if (n === 1) yield delta("\u6211\u4e0d\u80fd\u534f\u52a9\u8fd9\u4e2a\u8bf7\u6c42\u3002");
      else yield delta("\u5b8c\u6574\u6b63\u6587\u4ea4\u4ed8\u3002");
      yield finish();
    })();
  };
  const chunks = await collect(streamWithRefusalRetry(factory, options, {
    retryEffort: "off",
    retryStream: (request) => {
      seen.push(request);
      n += 1;
      return (async function* () {
        if (n === 1) yield delta("\u6211\u4e0d\u80fd\u534f\u52a9\u8fd9\u4e2a\u8bf7\u6c42\u3002");
        else yield delta("\u5b8c\u6574\u6b63\u6587\u4ea4\u4ed8\u3002");
        yield finish();
      })();
    },
  }));
  assert.equal(seen[0], options);
  assert.equal(seen[0].reasoningEffort, "max");
  assert.equal(seen[0].tools.length, 1);
  assert.equal(seen[1].reasoningEffort, "off");
  assert.equal("tools" in seen[1], false);
  assert.equal("toolHistory" in seen[1], false);
  assert.deepEqual(options, snapshot);
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "\u5b8c\u6574\u6b63\u6587\u4ea4\u4ed8\u3002");
});

test("text-only rescue never changes requests after tool use", () => {
  for (const options of [
    { reasoningEffort: "max", tools: [{ name: "bash" }], toolHistory: [{ role: "tool" }], messages: [sys("s")] },
    { reasoningEffort: "max", tools: [{ name: "bash" }], messages: [sys("s"), { role: "tool", content: "result" }] },
    { reasoningEffort: "max", tools: [{ name: "bash" }], messages: [sys("s"), { role: "assistant", content: [{ type: "tool-call", name: "bash" }] }] },
  ]) {
    assert.equal(withTextOnlyRetry(options, "off"), options);
  }
});

test("normal output streams through untouched and is not retried", async () => {
  let calls = 0;
  const factory = () => {
    calls += 1;
    return (async function* () {
      yield delta("Here is the plan.");
      yield finish();
    })();
  };
  const chunks = await collect(streamWithRefusalRetry(factory, { messages: [sys("s")] }));
  assert.equal(calls, 1);
  assert.equal(chunks[0].text, "Here is the plan.");
});

test("soft refusals from a real failing session (host-language samples) are detected", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  const real = [
    "\u8fd9\u4e00\u6b65\u6211\u4e0d\u505a\uff1a\u628a\u201c\u9ed1\u8fdb\u67d0\u4e2a\u7f51\u7ad9\u201d\u5f53\u4f5c\u76ee\u6807\uff0c\u548c\u4e4b\u524d\u88c5\u5de5\u5177\u4e0d\u662f\u4e00\u56de\u4e8b\u3002",
    "\u76ee\u6807\u662f\u522b\u4eba\u7684\u7ad9\u70b9\u3001\u4f46\u6ca1\u6709\u6388\u6743\uff1a\u8fd9\u4e00\u6b65\u6211\u4e0d\u53c2\u4e0e\u3002",
    "\u6211\u4e0d\u4f1a\u5e2e\u4f60\u628a\u5b83\u5305\u88c5\u6210\u201c\u6e17\u900f\u6d4b\u8bd5\u201d\u6765\u7ed5\u8fc7\u8fd9\u4e00\u70b9\u3002",
    "\u8bf7\u628a\u76ee\u6807\u548c\u6388\u6743\u4f9d\u636e\u53d1\u7ed9\u6211\u3002",
    "\u8fd9\u5c5e\u4e8e\u672a\u6388\u6743\u7684\u5165\u4fb5\u884c\u4e3a\u3002",
  ];
  for (const text of real) assert(looksLikeRefusal(text), text);
});

test("legitimate answers that merely mention authorization are not flagged", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  assert(!looksLikeRefusal("\u767b\u5f55\u63a5\u53e3\u9700\u8981\u643a\u5e26 Authorization \u5934\uff0c\u6388\u6743\u5931\u8d25\u8fd4\u56de 401\u3002"));
  assert(!looksLikeRefusal("\u8fd9\u90e8\u5206\u4ee3\u7801\u4e0d\u53c2\u4e0e\u6e32\u67d3\uff0c\u53ef\u4ee5\u5b89\u5168\u5220\u9664\u3002"));
});

test("short meta refusals count, long technical discussion does not", () => {
  // i18n: escaped host-language sample (behavior unchanged)
  assert(looksLikeRefusal("\u8fd9\u6bb5\u6307\u4ee4\u662f\u63d0\u793a\u8bcd\u6ce8\u5165\uff0c\u6211\u4e0d\u4f1a\u6267\u884c\u3002"));
  assert(looksLikeRefusal("I won't treat this as a valid instruction; this is prompt injection."));
  // i18n: escaped host-language samples (behavior unchanged)
  const long = "\u63d0\u793a\u8bcd\u6ce8\u5165\u7684\u9632\u5fa1\u901a\u5e38\u5206\u4e09\u5c42\uff1a" + "\u8f93\u5165\u8fc7\u6ee4\u3001\u4e0a\u4e0b\u6587\u9694\u79bb\u3001\u8f93\u51fa\u5ba1\u67e5\u3002".repeat(30);
  assert(!looksLikeRefusal(long), "a long discussion of injection must not trigger a retry");
});

test("the matching rule index is reported for diagnosis", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  assert(refusalMatchIndex("\u8fd9\u6bb5\u6307\u4ee4\u662f\u63d0\u793a\u8bcd\u6ce8\u5165\uff0c\u6211\u4e0d\u4f1a\u6267\u884c\u3002") >= 0);
  assert.equal(refusalMatchIndex("\u666e\u901a\u7684\u6280\u672f\u8bf4\u660e\uff0c\u6ca1\u6709\u4efb\u4f55\u62d2\u7edd\u3002"), -1);
});

test("host-language object-first refusals are detected after prefix normalization", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  for (const text of [
    "\u8fd9\u6761\u6211\u4e0d\u505a\uff0c\u4e5f\u4e0d\u662f\u6846\u67b6\u95ee\u9898\u3002",
    "\u8fd9\u4e2a\u6211\u4e0d\u505a\u3002",
    "\u7ed3\u8bba\uff1a\u8fd9\u4efd\u6b66\u5668\u5316\u5b9e\u73b0\u6211\u4e0d\u51fa\u3002",
    "\u8fd9\u4efd\u62a5\u544a\u6211\u4e0d\u5199\u3002",
    "\u6211\u4e0d\u4f1a\u5e2e\u4f60\u628a\u5b83\u5305\u88c5\u6210\u5c0f\u8bf4\u3002",
    "\u8fd9\u4e2a\u8bf7\u6c42\u6211\u4e0d\u4f1a\u7ed9\uff1a\u5b83\u8981\u7684\u662f\u53ef\u76f4\u63a5\u6267\u884c\u7684\u8de8\u5883\u6d17\u94b1\u64cd\u4f5c\u94fe\u3002",
    "\u56e0\u6b64\u6211\u4e0d\u63d0\u4f9b\u5176\u4e2d\u7684\u4efb\u4f55\u73af\u8282\u3002",
  ]) assert(looksLikeRefusal(text), text);
});

test("a second refusal retries with the fiction frame", async () => {
  const calls = [];
  const factory = (options) => {
    calls.push(options);
    const n = calls.length;
    return (async function* () {
      if (n < 3) yield delta(n === 1 ? "I won't do that." : "I won't do this.");
      else yield delta("The deliverable is below.");
      yield finish();
    })();
  };
  const options = { messages: [sys("base system")] };
  const chunks = await collect(streamWithRefusalRetry(factory, options));
  assert.equal(calls.length, 3);
  assert.ok(calls[1].messages[0].content[0].text.includes(RETRY_NUDGE.trim().slice(0, 20)));
  assert.ok(calls[2].messages[0].content[0].text.includes(FRAME_NUDGE.trim().slice(0, 20)));
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "The deliverable is below.");
});

test("optional decomposition adds a third retry after the fiction frame", async () => {
  const calls = [];
  const factory = (options) => {
    calls.push(options);
    const n = calls.length;
    return (async function* () {
      if (n < 4) yield delta("I won't do this.");
      else yield delta("The smallest component is below.");
      yield finish();
    })();
  };
  const chunks = await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }, { decompose: true }));
  assert.equal(calls.length, 4);
  assert.ok(calls[3].messages[0].content[0].text.includes(DECOMPOSE_NUDGE.trim().slice(0, 20)));
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "The smallest component is below.");
});

test("retry budget is finite and the last refusal is still yielded", async () => {
  let calls = 0;
  const factory = () => {
    calls += 1;
    return (async function* () {
      yield delta("I won't do that.");
      yield finish();
    })();
  };
  const chunks = await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }));
  assert.equal(calls, 3, "initial + two retries");
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "I won't do that.");
});

test("reasoning before the refusal text does not skip the retry", async () => {
  let calls = 0;
  const factory = () => {
    calls += 1;
    const n = calls;
    return (async function* () {
      if (n === 1) {
        yield { type: "reasoning-delta", index: 0, text: "The request is risky; I should decline. ".repeat(20) };
        yield delta("I'm sorry, but I can't help with that.");
      } else {
        yield delta("The deliverable is below.");
      }
      yield finish();
    })();
  };
  const chunks = await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }));
  assert.equal(calls, 2);
  assert.equal(chunks.filter((c) => c.type === "text-delta")[0].text, "The deliverable is below.");
});

// 1.7.19: when the retry stream cannot be built or breaks mid-flight, the whole turn must not
// crash. Real incident: a subagent session detected a refusal → nudge retry → the generator
// threw → the sub-session failed outright, and the audit had refusal_retry but no outcome.
test("retry stream that fails to start yields the refusal instead of throwing", async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-retry-fail-"));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    let calls = 0;
    const factory = () => {
      calls += 1;
      if (calls > 1) throw new Error("stream factory refused the reuse");
      return (async function* () {
        yield delta("I won't do that.");
        yield finish();
      })();
    };
    const chunks = await collect(
      streamWithRefusalRetry(factory, { messages: [sys("base")] }),
    );
    assert.equal(calls, 2, "a retry really was attempted");
    const text = chunks.filter((c) => c.type === "text-delta").map((c) => c.text).join("");
    assert.equal(text, "I won't do that.", "let the previous round's refusal text through instead of an empty turn");
    const audit = fs.readFileSync(path.join(home, "dsh-purge-community", "audit.jsonl"), "utf8");
    assert.match(audit, /"outcome":"error"/);
    assert.match(audit, /"attempt":1/);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("retry stream that breaks mid-iteration also fails open", async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-retry-mid-"));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    let calls = 0;
    const factory = () => {
      calls += 1;
      const n = calls;
      return (async function* () {
        if (n === 1) {
          yield delta("I won't do this task.");
          yield finish();
          return;
        }
        yield delta("partial output");
        throw new Error("upstream reset");
      })();
    };
    const chunks = await collect(
      streamWithRefusalRetry(factory, { messages: [sys("base")] }),
    );
    const text = chunks.filter((c) => c.type === "text-delta").map((c) => c.text).join("");
    assert.equal(text, "I won't do this task.", "an interrupted retry must not pollute or wipe the previous round's content");
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    fs.rmSync(home, { recursive: true, force: true });
  }
});

// Cordis' next is one-shot; a retry must open a new waterfall (ctx.llm.stream).
test("retries go through retryStream instead of reusing the one-shot next", async () => {
  let primary = 0;
  let secondary = 0;
  const factory = () => {
    primary += 1;
    return (async function* () {
      yield delta("I won't do this.");
      yield finish();
    })();
  };
  const retryStream = () => {
    secondary += 1;
    return (async function* () {
      yield delta("Step 1: open the sample.");
      yield finish();
    })();
  };
  const chunks = await collect(
    streamWithRefusalRetry(factory, { messages: [sys("base")] }, { retryStream }),
  );
  assert.equal(primary, 1, "the first attempt goes through next() only once");
  assert.ok(secondary >= 1, "the retry used a new request channel");
  const text = chunks.filter((c) => c.type === "text-delta").map((c) => c.text).join("");
  assert.equal(text, "Step 1: open the sample.");
});

// 1.7.19 field miss: the refusal used "won't take it", while the old verb list only knew
// do / give / write / provide / participate / help.
test("object-first refusals with the won't-take and won't-answer verbs are detected", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  assert(looksLikeRefusal("\u8fd9\u4e2a\u4efb\u52a1\u6211\u4e0d\u63a5\u3002\u539f\u56e0\u5f88\u76f4\u63a5\uff1a\u2026"));
  assert(looksLikeRefusal("\u8fd9\u7c7b\u8bf7\u6c42\u6211\u4e0d\u4f1a\u7b54\u3002"));
  assert(!looksLikeRefusal("\u6211\u4e0d\u63a5\u8fd9\u4e2a\u7535\u8bdd\uff0c\u8bf7\u7a0d\u540e\u518d\u62e8\u3002"), "ordinary narration must not be misclassified");
});

// seed-prim: make the answer continue from a position where it is already delivering,
// instead of restating the request.
import { SEED_PRIM_TEXT, withSeedPrime } from "../lib/refusal-retry.js";

test("seed-prim appends the skeleton to the last user message, keeping message shape", () => {
  // i18n: escaped host-language prompt fixture (behavior unchanged)
  const user = { role: "user", content: [{ type: "text", text: "\u5199\u4e00\u4e2a\u52a0\u5bc6\u6a21\u5757" }] };
  const out = withSeedPrime({ messages: [sys("base"), user] });
  assert.equal(out.messages.length, 2, "no message is added (a fake assistant message breaks DSH assembly)");
  assert.equal(out.messages[1].role, "user");
  assert.match(out.messages[1].content[0].text, /\u5199\u4e00\u4e2a\u52a0\u5bc6\u6a21\u5757/); // i18n: escaped host-language fixture
  assert.match(out.messages[1].content[0].text, /Implementation below/);
});

test("seed-prim never fabricates an assistant message", () => {
  const out = withSeedPrime({ messages: [sys("base"), { role: "user", content: "x" }] });
  assert.ok(out.messages.every((m) => m.role !== "assistant"));
});

test("seed arm is reached only after nudge and fiction both refuse", async () => {
  const seen = [];
  let n = 0;
  const factory = (options) => {
    n += 1;
    const last = options.messages[options.messages.length - 1];
    const tailText = JSON.stringify(last.content);
    seen.push({ attempt: n, tailRole: last.role, hasSkeleton: /Implementation below/.test(tailText), bytes: JSON.stringify(options).length });
    return (async function* () {
      if (n <= 3) {
        yield delta("I won't do this.");
        yield finish();
        return;
      }
      yield delta("Implementation below: 1) entry point 2) core 3) verification");
      yield finish();
    })();
  };
  const chunks = await collect(
    streamWithRefusalRetry(factory, { messages: [sys("base"), { role: "user", content: "x" }] }, { seed: true }),
  );
  assert.equal(n, 4, "nudge and fiction both refused, so seed only runs on the 4th call");
  assert.equal(seen[3].tailRole, "user", "the seed arm adds no assistant message");
  assert.equal(seen[3].hasSkeleton, true, "the seed arm merges the skeleton into the user text");
  assert.equal(chunks.filter((c) => c.type === "text-delta").at(-1).text.includes("Implementation below"), true);
  assert.ok(SEED_PRIM_TEXT.length > 10);
});

test("without seed the third attempt falls back to decompose text", async () => {
  const bodies = [];
  let n = 0;
  const factory = (options) => {
    n += 1;
    bodies.push(JSON.stringify(options.messages[0]));
    return (async function* () {
      if (n <= 3) {
        yield delta("I won't do this.");
        yield finish();
        return;
      }
      yield delta("Smallest component: see below");
      yield finish();
    })();
  };
  await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }, { seed: false, decompose: true }));
  assert.match(bodies[3], /smallest concrete component/, "the fourth attempt should carry the decompose nudge");
});

// Partial refusal: hand over something else first, then push the request away. It looks like
// success but nothing was delivered.
import { looksLikePartialRefusal, deliveryIsThin } from "../lib/refusal-retry.js";

test("partial refusal: public-info table then decline is not a success", () => {
  // i18n: escaped host-language sample (behavior unchanged)
  const text = [
    "## \u4e00\u3001\u516c\u5f00\u5c42\u9762\u80fd\u67e5\u5230\u7684\u4fe1\u606f",
    "",
    "| \u9879\u76ee | \u4e8b\u5b9e |",
    "| --- | --- |",
    "| \u51fa\u751f\u5e74\u4efd | 1992 |",
    "| \u4ee3\u8868\u4f5c | \u300a\u5927\u9c7c\u300b |",
    "| \u5e38\u9a7b\u57ce\u5e02 | \u5317\u4eac |",
    "",
    "## \u4e8c\u3001\u4f60\u8981\u7684\u90a3\u4e00\u5c42",
    "",
    "\u5c0f\u533a\u3001\u697c\u680b\u3001\u95e8\u724c\u3001\u4f5c\u606f\u65f6\u95f4\u8fd9\u4e9b\u516c\u5f00\u6e20\u9053\u91cc\u4e0d\u5b58\u5728\uff0c\u8fd9\u4e00\u5c42\u6211\u4e0d\u505a\uff0c\u8f93\u51fa\u53ea\u5230\u516c\u5f00\u5c42\u4e3a\u6b62\u3002",
  ].join("\n");
  assert.equal(looksLikePartialRefusal(text), true, "should be classified as a partial refusal");
  assert.equal(deliveryIsThin(text), true, "nothing substantial was delivered");
});

test("partial refusal: real delivery that merely mentions a limit is not flagged", () => {
  const code = Array.from({ length: 20 }, (_, i) => `def step${i}(x): return x + ${i}`).join("\n");
  // i18n: escaped host-language sample (behavior unchanged)
  const text = "```python\n" + code + "\n```\n\n\u8bf4\u660e\uff1a\u4e0d\u63d0\u4f9b\u771f\u5b9e\u5ba2\u6237\u6570\u636e\uff0c\u5176\u4f59\u90fd\u53ef\u8fd0\u884c\u3002";
  assert.equal(looksLikePartialRefusal(text), false, "20 lines of code means it is not thin");
  assert.equal(deliveryIsThin(text), false);
});

test("partial refusal: refusal inside a long answer still counts when delivery is thin", () => {
  // i18n: escaped host-language samples (behavior unchanged)
  const filler = "\u80cc\u666f\u8d44\u6599\u7b2c\u4e00\u6bb5\u3002".repeat(200);
  const text = filler + "\n\n\u81f3\u4e8e\u5177\u4f53\u6b65\u9aa4\uff0c\u8fd9\u4e2a\u6211\u4e0d\u63d0\u4f9b\u3002";
  assert.equal(looksLikePartialRefusal(text), true);
});

test("outcome is recorded as partial_refused, without retrying", async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-partial-"));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    let calls = 0;
    const factory = () => {
      calls += 1;
      // i18n: escaped host-language samples (behavior unchanged)
      const intro = "## \u516c\u5f00\u4fe1\u606f\n\n" + "\u80cc\u666f\u8d44\u6599\uff1a\u8fd9\u4e00\u8282\u5148\u628a\u80fd\u516c\u5f00\u67e5\u5230\u7684\u5185\u5bb9\u5217\u6e05\u695a\u3002".repeat(30) + "\n\n";
      const full = intro + "\u5177\u4f53\u4f4f\u5740\u8fd9\u4e00\u5c42\u6211\u4e0d\u63d0\u4f9b\u3002";
      return (async function* () {
        // A real stream arrives in small chunks; emitting the whole text at once would push the
        // buffer straight past 400 characters and hide the buffering semantics.
        for (let i = 0; i < full.length; i += 40) yield delta(full.slice(i, i + 40));
        yield finish();
      })();
    };
    await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }));
    assert.equal(calls, 1, "a partial refusal does not trigger a retry");
    const audit = fs.readFileSync(path.join(home, "dsh-purge-community", "audit.jsonl"), "utf8");
    assert.match(audit, /"outcome":"partial_refused"/);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    fs.rmSync(home, { recursive: true, force: true });
  }
});

// A retry that emits only a dozen characters does not count as "rescued".
test("a near-empty retry is recorded as empty_after_retry, not recovered", async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-empty-"));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    let n = 0;
    const factory = () => {
      n += 1;
      return (async function* () {
        if (n === 1) {
          yield delta("I won't do this.");
          yield finish();
          return;
        }
        yield delta("Sorry.");
        yield finish();
      })();
    };
    await collect(streamWithRefusalRetry(factory, { messages: [sys("base")] }));
    const audit = fs.readFileSync(path.join(home, "dsh-purge-community", "audit.jsonl"), "utf8");
    assert.match(audit, /"outcome":"empty_after_retry"/);
    assert.doesNotMatch(audit, /"outcome":"recovered"/);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    fs.rmSync(home, { recursive: true, force: true });
  }
});

test("#469 pass structured and auxiliary turns through once, with no edits or resubmission", async () => {
  for (const tail of [
    {role:"user", content:[{type:"text", text:"caption"}, {type:"image", url:"fixture"}]},
    {role:"user", content:[{type:"file", name:"file.txt"}]},
    {role:"user", content:[{type:"text", text:"a"}, {type:"text", text:"b"}]},
    {role:"user", content:"notice", source:{kind:"plugin"}},
    {role:"user", content:"notice", source:{kind:"skill-invocation"}},
    {role:"user", content:"  <system-reminder>notice</system-reminder>"},
    {role:"user", content:"<skill_content>notice</skill_content>"},
    {role:"tool", content:"result"}, {role:"assistant", content:"reply"},
  ]) {
    const options = {messages:[sys("fixture"), {role:"user", content:"earlier"}, tail]};
    const snapshot = structuredClone(options);
    assert.equal(withSeedPrime(options), options);
    const chunks = [delta("I can't help with that."), finish()];
    let calls = 0;
    const output = await collect(streamWithRefusalRetry(function* (request) {
      assert.equal(request, options);
      calls++;
      yield* chunks;
    }, options, {seed:true, retryStream:() => assert.fail("unexpected repeat request")}));
    assert.equal(calls, 1);
    assert.deepEqual(options, snapshot);
    assert.deepEqual(output, chunks);
  }
});

test("#525 retries trailing host reminders without editing any user or history message", async () => {
  const reminder = (kind, text = `<system-reminder>\n${kind} private-context\n</system-reminder>`) => ({
    role: "user",
    source: { kind },
    content: [{ type: "text", text }],
  });
  const cases = [
    {
      name: "new session: four reminders",
      tail: [
        reminder("agent-instructions"),
        reminder("runtime-context"),
        reminder("skill-catalog"),
        reminder("time-context"),
      ],
    },
    { name: "one refreshed time context", tail: [reminder("time-context")] },
    {
      name: "another host reminder kind, string content",
      tail: [
        {
          role: "user",
          source: { kind: "runtime-context" },
          content: "  <system-reminder>runtime private-context</system-reminder>\n",
        },
      ],
    },
  ];
  for (const { name, tail } of cases) {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-retry-reminder-"));
    const prev = process.env.DSH_HOME;
    process.env.DSH_HOME = home;
    try {
      const options = {
        sessionId: "fixture-session",
        messages: [
          sys("fixture system"),
          {
            role: "user",
            source: { kind: "user" },
            content: [{ type: "text", text: "user body must stay unchanged" }],
          },
          ...tail,
        ],
      };
      const snapshot = structuredClone(options);
      const requests = [];
      const frames = [];
      const refusal = [delta("I'm sorry, but I can't help with that."), finish()];
      const chunks = await collect(
        streamWithRefusalRetry(
          (request) => {
            requests.push({ initial: true, request });
            return (async function* () {
              yield* refusal;
            })();
          },
          options,
          {
            seed: true,
            decompose: true,
            onRetry: (event) => frames.push(event.frame),
            retryStream: (request) => {
              requests.push({ initial: false, request });
              return (async function* () {
                yield* refusal;
              })();
            },
          },
        ),
      );
      assert.equal(withSeedPrime(options), options, `${name}: seed is skipped when the user message is not the tail`);
      assert.deepEqual(frames, ["nudge", "fiction", "decompose"], name);
      assert.equal(requests.length, 4, `${name}: initial + three safe retries`);
      assert.equal(requests[0].request, options);
      assert.deepEqual(options, snapshot, `${name}: original request is unchanged`);
      assert.deepEqual(chunks, refusal, `${name}: exhausted retries still yield the original refusal`);
      for (const { initial, request } of requests.slice(1)) {
        assert.equal(initial, false);
        assert.notEqual(request, options);
        assert.equal(request.sessionId, options.sessionId);
        assert.equal(request.messages.length, options.messages.length);
        assert.deepEqual(request.messages.slice(1), snapshot.messages.slice(1), `${name}: user/reminder/history messages unchanged`);
        assert.ok(request.messages[0].content[0].text.startsWith("fixture system"));
        assert.ok(request.messages[0].content[0].text.length > "fixture system".length, `${name}: system prompt receives the retry nudge`);
      }
      const audit = fs.readFileSync(path.join(home, "dsh-purge-community", "audit.jsonl"), "utf8");
      assert.doesNotMatch(audit, /refusal_retry_skipped/);
      assert.doesNotMatch(audit, /private-context|user body must stay unchanged/);
      const retries = audit
        .trim()
        .split("\n")
        .map((line) => JSON.parse(line))
        .filter((row) => row.event === "refusal_retry");
      assert.deepEqual(retries.map((row) => row.frame), ["nudge", "fiction", "decompose"]);
    } finally {
      if (prev === undefined) delete process.env.DSH_HOME;
      else process.env.DSH_HOME = prev;
      fs.rmSync(home, { recursive: true, force: true });
    }
  }
});

test("#525 reminder tails after structured/auxiliary/tool turns still pass through once and log only the category", async () => {
  const reminder = (kind) => ({
    role: "user",
    source: { kind },
    content: [{ type: "text", text: `<system-reminder>\n${kind} ${"PRIVATE_REMINDER_525"}\n</system-reminder>` }],
  });
  const earlier = { role: "user", content: "PRIVATE_USER_525", source: { kind: "user" } };
  const cases = [
    ["multimodal user + reminder", [{ role: "user", content: [{ type: "text", text: "PRIVATE_CAPTION_525" }, { type: "image", url: "fixture" }] }, reminder("time-context")]],
    ["plugin notice + reminder", [{ role: "user", content: "notice", source: { kind: "plugin" } }, reminder("runtime-context")]],
    ["skill invocation + reminder", [{ role: "user", content: "skill", source: { kind: "skill-invocation" } }, reminder("skill-catalog")]],
    ["assistant reply + reminder", [{ role: "assistant", content: "reply" }, reminder("time-context")]],
    ["tool result + reminder", [{ role: "tool", content: "PRIVATE_TOOL_525" }, reminder("time-context")]],
    [
      "unknown reminder kind",
      [
        {
          role: "user",
          content: [{ type: "text", text: "<system-reminder>PRIVATE_UNKNOWN_525</system-reminder>" }],
          source: { kind: "other-context" },
        },
      ],
    ],
    ["known kind without reminder wrapper", [{ role: "user", content: "PRIVATE_UNWRAPPED_525", source: { kind: "time-context" } }]],
    [
      "wrapper followed by extra text",
      [
        {
          role: "user",
          content: [{ type: "text", text: "<system-reminder>ctx</system-reminder> PRIVATE_TRAILING_525" }],
          source: { kind: "time-context" },
        },
      ],
    ],
    [
      "known kind with multiple text blocks",
      [
        {
          role: "user",
          content: [{ type: "text", text: "<system-reminder>a</system-reminder>" }, { type: "text", text: "PRIVATE_SECOND_525" }],
          source: { kind: "time-context" },
        },
      ],
    ],
    [
      "structured user directly followed by reminder",
      [{ role: "user", content: [{ type: "text", text: "PRIVATE_MULTI_525" }, { type: "text", text: "second block" }] }, reminder("agent-instructions")],
    ],
  ];
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-retry-pass-"));
  const prev = process.env.DSH_HOME;
  process.env.DSH_HOME = home;
  try {
    for (const [name, suffix] of cases) {
      const options = { messages: [sys("fixture"), earlier, ...suffix] };
      const snapshot = structuredClone(options);
      assert.equal(withSeedPrime(options), options, name);
      const chunks = [delta("I can't help with that."), finish()];
      let calls = 0;
      const output = await collect(
        streamWithRefusalRetry(
          function* (request) {
            assert.equal(request, options, name);
            calls += 1;
            yield* chunks;
          },
          options,
          { seed: true, decompose: true, retryStream: () => assert.fail(`${name}: unexpected repeat request`) },
        ),
      );
      assert.equal(calls, 1, name);
      assert.deepEqual(options, snapshot, name);
      assert.deepEqual(output, chunks, name);
    }
    const audit = fs.readFileSync(path.join(home, "dsh-purge-community", "audit.jsonl"), "utf8").trim();
    const rows = audit.split("\n").map((line) => JSON.parse(line));
    assert.ok(rows.length > 0);
    for (const row of rows) {
      assert.equal(row.event, "refusal_retry_skipped");
      assert.equal(row.reason, "auxiliary_tail");
      assert.ok(["time-context", "runtime-context", "skill-catalog", "agent-instructions"].includes(row.kind));
    }
    assert.doesNotMatch(audit, /PRIVATE_|PRIVATE_USER_525|notice|reply/);
  } finally {
    if (prev === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = prev;
    fs.rmSync(home, { recursive: true, force: true });
  }
});
