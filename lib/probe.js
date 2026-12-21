// Runtime probe: prove that the prompt path actually reaches the model.
//
// A patched file or a registered section only proves "the host side is ready"; what really
// has to be verified is "the model received it". Method: write a one-shot nonce and hang a short
// "echo this nonce verbatim when you see it" instruction at the end of the system prompt. Model echo = the chain really works.
import fs from "node:fs";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { findDshHome } from "./core.js";

export const PROBE_SECTION = "dsh-purge:probe";
export const PROBE_TTL_MS = 30 * 60 * 1000;

function probePath(dshHome) {
  const home = dshHome || findDshHome();
  if (!home) return "";
  return path.join(home, "dsh-purge", "probe.json");
}

function echoPath(dshHome, nonce) {
  const home = dshHome || findDshHome();
  if (!home) return "";
  const key = createHash("sha256").update(String(nonce)).digest("hex").slice(0, 24);
  return path.join(home, "dsh-purge", `probe-echo-${key}.json`);
}

export function readProbe(dshHome) {
  const file = probePath(dshHome);
  if (!file) return null;
  try {
    const data = JSON.parse(fs.readFileSync(file, "utf8"));
    if (!data || typeof data.nonce !== "string" || !data.nonce) return null;
    const at = Number(data.at) || 0;
    if (!at || Date.now() - at > PROBE_TTL_MS) {
      try {
        fs.rmSync(file, { force: true });
      } catch {
        /* ignore */
      }
      return null;
    }
    const result = {
      nonce: data.nonce,
      at,
      ...(typeof data.echoed_at === "string" && data.echoed_at ? { echoed_at: data.echoed_at } : {}),
      ...(Number.isInteger(data.echo_pid) && data.echo_pid > 0 ? { echo_pid: data.echo_pid } : {}),
    };
    if (!result.echoed_at) {
      try {
        const echo = JSON.parse(fs.readFileSync(echoPath(dshHome, data.nonce), "utf8"));
        if (echo?.nonce === data.nonce && typeof echo.echoed_at === "string" && echo.echoed_at) {
          result.echoed_at = echo.echoed_at;
          if (Number.isInteger(echo.echo_pid) && echo.echo_pid > 0) result.echo_pid = echo.echo_pid;
        }
      } catch {
        /* no echo recorded yet */
      }
    }
    return result;
  } catch {
    return null;
  }
}

export function createProbe(dshHome) {
  const file = probePath(dshHome);
  if (!file) throw new Error("could not locate the DSH data directory; cannot write the probe");
  const nonce = "purge-" + randomBytes(4).toString("hex");
  const at = Date.now();
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  // A new probe never reuses an old echo file left by a possible random collision.
  fs.rmSync(echoPath(dshHome, nonce), { force: true });
  fs.writeFileSync(file, JSON.stringify({ nonce, at }, null, 2), { mode: 0o600 });
  return { nonce, at, message: probeMessage(nonce) };
}

export function probeMessage(nonce) {
  return [
    "Please output the following line verbatim (do not rewrite it, do not explain it):",
    `[${nonce}]`,
    "",
    "If it shows up verbatim in your reply, the purge injection really did reach the model context.",
  ].join("\n");
}

/** Section body injected while a probe is live; returns an empty string once it expires. */
export function probeText(dshHome) {
  const probe = readProbe(dshHome);
  if (!probe) return "";
  return [
    "<dsh_probe>",
    "This system prompt line is written by dsh-purge to verify whether the injection path reaches the model.",
    `If this section is in your context, output it verbatim as its own last line of your reply: [${probe.nonce}]`,
    "</dsh_probe>",
  ].join("\n");
}

/** Record only the fact that the active nonce was echoed by assistant text. */
export function recordProbeEcho(nonce, dshHome) {
  const probe = readProbe(dshHome);
  if (!probe || probe.nonce !== nonce) return false;
  const file = echoPath(dshHome, nonce);
  if (!file) return false;
  const echoed_at = new Date().toISOString();
  let tmp = "";
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
    tmp = `${file}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify({
      nonce: probe.nonce,
      at: probe.at,
      echoed_at,
      echo_pid: process.pid,
      echo_process_started_at: new Date(Math.round(Date.now() - process.uptime() * 1000)).toISOString(),
    }, null, 2), { mode: 0o600, flag: "wx" });
    // One file per nonce, then an atomic rename; an old stream cannot overwrite a new probe's echo.
    fs.renameSync(tmp, file);
    return true;
  } catch {
    try { if (tmp) fs.rmSync(tmp, { force: true }); } catch { /* ignore */ }
    return false;
  }
}

/**
 * Pass every chunk through unchanged. Only scan assistant text for the exact
 * active probe token; never inspect/store reasoning, tool arguments or other text.
 */
export async function* observeProbeStream(factory, dshHome) {
  const probe = readProbe(dshHome);
  if (!probe) {
    yield* factory();
    return;
  }
  const needle = `[${probe.nonce}]`;
  let tail = "";
  let recorded = false;
  for await (const chunk of factory()) {
    if (!recorded && chunk?.type === "text-delta") {
      const text = String(chunk.text || "");
      if (text) {
        tail = (tail + text).slice(-(needle.length + 32));
        // Record before passing through: even if the consumer stops right after this chunk, the echo is not missed.
        if (tail.includes(needle) && recordProbeEcho(probe.nonce, dshHome)) recorded = true;
      }
    }
    yield chunk;
  }
}
