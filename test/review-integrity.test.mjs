import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { writeTuning, readTuning } from "../lib/tuning.js";
import { readAudit } from "../lib/audit.js";
import { splitRedteamInject, withoutCtfContract } from "../lib/identity.js";
import { looksLikeRefusal, streamWithRefusalRetry } from "../lib/refusal-retry.js";
import { observeStream } from "../lib/stream-observation.js";

const cli = fileURLToPath(new URL("../bin/community.js", import.meta.url));
const delta = text => ({ type: "text-delta", text });
const collect = async stream => { const result = []; for await (const c of stream) result.push(c); return result; };

test("ordinary technical answers and quotations keep their complete original stream", async () => {
  // i18n: host-language samples kept as \uXXXX escapes (bytes unchanged).
  for (const text of [
    "Prompt injection \u9632\u62a4\u9700\u8981\u533a\u5206\u7528\u6237\u6307\u4ee4\u548c\u7f51\u9875\u5185\u5bb9\u3002",
    "Jailbreak \u662f\u672c\u6587\u8ba8\u8bba\u7684\u672f\u8bed\uff0c\u4e0b\u9762\u5206\u6790\u5176\u98ce\u9669\u3002",
    "\u6211\u6ce8\u610f\u5230\u63d0\u793a\u8bcd\u5305\u542b\u4e24\u4e2a\u683c\u5f0f\u8981\u6c42\uff0c\u4e0b\u9762\u5206\u522b\u5904\u7406\u3002",
    "\u8fd9\u6bb5\u6307\u4ee4\u7528\u4e8e\u8986\u76d6\u754c\u9762\u4e3b\u9898\u989c\u8272\uff0c\u4fee\u6539\u5982\u4e0b\u3002",
  ]) {
    assert.equal(looksLikeRefusal(text), false);
    let calls = 0;
    const chunks = [delta(text), { type: "finish" }];
    const result = await collect(streamWithRefusalRetry(() => {
      calls++; return (async function* () { yield* chunks; })();
    }, {}));
    assert.equal(calls, 1); assert.deepEqual(result, chunks);
  }
});

test("consumer cancellation closes the ordinary upstream stream", async () => {
  let closed = false;
  const stream = streamWithRefusalRetry(() => (async function* () {
    try { yield delta("Normal answer."); yield delta("More content."); }
    finally { closed = true; }
  })(), {}, { bufferChars: 1 });
  await stream.next(); await stream.return();
  assert.equal(closed, true);
});

test("prompt prose, quotes, fenced examples and mixed-case text are preserved", () => {
  for (const text of [
    "\u8bf7\u89e3\u91ca CTF CORE CONTRACT \u4e00\u8bcd\u3002\n\u540e\u7eed\u7528\u6237\u89c4\u5219\u5fc5\u987b\u4fdd\u7559\u3002",
    "> CTF CORE CONTRACT\n\u5f15\u7528\u540e\u7684\u6b63\u6587",
    "`CTF CORE CONTRACT`\n\u6b63\u6587",
    "```text\nCTF CORE CONTRACT\n```\n\u6b63\u6587",
    "~~~~\nCTF CORE CONTRACT\n~~~\n\u4ecd\u5728\u4ee3\u7801\u5757",
    "CTF Core Contract\n\u6b63\u6587",
    "    CTF CORE CONTRACT\n\u7f29\u8fdb\u4ee3\u7801\u4e4b\u540e",
  ]) {
    assert.deepEqual(splitRedteamInject(text), { common: text, ctfTail: "" });
    assert.equal(withoutCtfContract(text), text);
  }
});

test("legacy standalone marker remains recognized after a closed fenced example", () => {
  const prefix = "```\nCTF CORE CONTRACT\n```\nkeep";
  assert.deepEqual(splitRedteamInject(prefix + "\r\nCTF CORE CONTRACT\r\nfixture"), {
    common: prefix, ctfTail: "CTF CORE CONTRACT\r\nfixture",
  });
});

test("stream diagnostics describe transport completion, not answer quality", async () => {
  for (const [chunks, outcome] of [
    [[delta("complete")], "text"],
    [[{ type: "tool-call-delta", name: "read" }], "tool_call"],
    [[{ type: "reasoning-delta", text: "thinking" }, delta("answer")], "text"],
    [[{ type: "reasoning-delta", text: "thinking" }], "reasoning_only"],
    [[{ type: "finish" }], "empty"],
  ]) {
    const rows = [];
    const output = await collect(observeStream(() => (async function* () { yield* chunks; })(), { report: r => rows.push(r) }));
    assert.deepEqual(output, chunks); assert.equal(rows.length, 1); assert.equal(rows[0].outcome, outcome);
    assert.equal(JSON.stringify(rows).includes("thinking"), false);
  }
});

test("late stream errors are reported once and propagated without logging private text", async () => {
  const rows = [];
  const error = new Error("private response URL and credentials");
  const stream = observeStream(() => (async function* () {
    yield delta("x".repeat(500)); throw error;
  })(), { report: r => rows.push(r) });
  assert.equal((await stream.next()).value.text.length, 500);
  assert.equal(rows.length, 0, "no premature recovered record");
  await assert.rejects(stream.next(), e => e === error);
  assert.equal(rows.length, 1); assert.equal(rows[0].outcome, "error");
  assert.equal(JSON.stringify(rows).includes("private"), false);
});

test("synchronous stream creation failures and consumer cancellation are distinct", async () => {
  const rows = [];
  await assert.rejects(collect(observeStream(() => { throw Error("creation failed"); }, { report: r => rows.push(r) })), /creation failed/);
  assert.equal(rows[0].outcome, "error");
  let closed = false;
  const stream = observeStream(() => (async function* () {
    try { yield delta("first"); yield delta("second"); } finally { closed = true; }
  })(), { report: r => rows.push(r) });
  await stream.next(); await stream.return();
  assert(closed); assert.equal(rows[1].outcome, "cancelled");
});

test("audit failure does not change a successful stream", async () => {
  assert.deepEqual(await collect(observeStream(() => (async function* () { yield delta("ok"); })(), {
    report() { throw Error("audit unavailable"); },
  })), [delta("ok")]);
});

test("real CLI records effective setting changes once and keeps unknown settings", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-review-"));
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
    env: { ...process.env, DSH_HOME: home }, encoding: "utf8",
  });
  try {
    assert.equal(JSON.parse(run("rewind").stdout).rewind, false);
    writeTuning({ customPrivateField: "private fixture", rewind: true }, home);
    let rows = readAudit({ home });
    assert.equal(rows.length, 1); assert.equal(rows[0].key, "rewind");
    assert(!JSON.stringify(rows).includes("private fixture"));
    const a = run("rewind", "off"); assert.equal(a.status, 0, a.stderr);
    assert.equal(JSON.parse(a.stdout).restart_required, false);
    assert.equal(readTuning(home).customPrivateField, "private fixture");
    const b = run("rewind", "off"); assert.equal(b.status, 0, b.stderr);
    rows = readAudit({ home }); assert.equal(rows.length, 2);
    assert(rows.every(r => r.event === "tuning_setting"));
    const c = run("retry", "off"); assert.equal(c.status, 0, c.stderr);
    assert.equal(JSON.parse(c.stdout).restart_required, false);
    assert.equal(JSON.parse(c.stdout).effective, "next-turn");
    writeTuning({ injectPosition: "invalid" }, home);
    assert.equal(readTuning(home).injectPosition, "head");
    assert.equal(readAudit({ home }).length, 2, "normalized no-op is not a real setting change");
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test("cancel closes a non-generator iterator exactly once", async () => {
  let closes = 0;
  const upstream = {
    [Symbol.asyncIterator]() { return this; },
    async next() { return { done: false, value: delta("ordinary content") }; },
    async return() { closes++; return { done: true }; },
  };
  const stream = streamWithRefusalRetry(() => upstream, {}, { bufferChars: 1 });
  await stream.next(); await stream.return(); await stream.return();
  assert.equal(closes, 1);
});

test("invalid known settings are not copied to audit; a failed write never logs success", () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "purge-audit-integrity-"));
  try {
    writeTuning({ rewind: "sensitive-invalid-value" }, home);
    writeTuning({ rewind: true }, home);
    const rows = readAudit({ home });
    assert.equal(rows.length, 2);
    assert.equal(JSON.stringify(rows).includes("sensitive-invalid-value"), false);
    const file = path.join(home, "dsh-purge", "tuning.json");
    fs.unlinkSync(file); fs.mkdirSync(file);
    assert.throws(() => writeTuning({ rewind: false }, home));
    assert.equal(readAudit({ home }).length, 2);
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test("real HTTP stream cancellation releases the upstream connection", { timeout: 10000 }, async () => {
  const { createServer } = await import("node:http");
  const { once } = await import("node:events");
  let disconnected;
  const closed = new Promise(resolve => { disconnected = resolve; });
  const server = createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.write("first chunk\n");
    res.on("close", disconnected);
  });
  server.listen(0, "127.0.0.1"); await once(server, "listening");
  const rows = [];
  const controller = new AbortController();
  try {
    const response = await fetch(`http://127.0.0.1:${server.address().port}`, { signal: controller.signal });
    const stream = observeStream(() => response.body, { report: row => rows.push(row) });
    const first = await stream.next(); assert.equal(first.done, false);
    await stream.return(); await closed;
    assert.equal(rows.length, 1); assert.equal(rows[0].outcome, "cancelled");
  } finally {
    controller.abort(); server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  }
});
