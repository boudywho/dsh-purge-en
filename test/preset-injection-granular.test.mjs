// Fine-grained injection switches: verifying "default behavior is unchanged" is a hard constraint.
//
// This PR only adds two capabilities, and **when unconfigured both must keep the decision result
// byte-identical to 1.7.20**:
//   1. excludeSessions — exclude exactly by session id
//   2. layers          — switch layers off (main / boost / protocol)
//
// So the core assertion in this file is "default equivalence": for the same (config, context),
// as long as excludeSessions / layers are not written, the new implementation and the old one must
// produce the same allowed value.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  injectionPolicy,
  excludedSessionIds,
  layerEnabled,
  sessionIdOf,
} from "../lib/preset-injection.js";

/** The original 1.7.20 decision, kept verbatim as the reference implementation (oracle) for "default behavior". */
function legacyAllowed(config, preset) {
  const ids = Array.isArray(config?.excludePresets)
    ? config.excludePresets.filter((x) => typeof x === "string").map((x) => x.trim().toLowerCase()).filter(Boolean)
    : [];
  const unknown = ids.length > 0 && !preset;
  const excluded = !!preset && ids.includes(preset);
  return config?.enabled !== false && !excluded && !unknown;
}

/** Build a context whose sessionAgentPreset returns the given value. */
function ctxWithPreset(preset, sessionId) {
  const context = {
    agent: {
      session: {
        id: sessionId || "s1",
        header: {},
        agentPreset: preset,
      },
    },
  };
  return context;
}

const CONFIGS = [
  undefined,
  {},
  { enabled: true },
  { enabled: false },
  { excludePresets: [] },
  { excludePresets: ["unrestricted"] },
  { excludePresets: ["UNRESTRICTED", " minimal "] },
  { enabled: true, excludePresets: ["ptc"] },
  { enabled: false, excludePresets: ["ptc"] },
];

const PRESETS = ["", "standard", "unrestricted", "ptc", "minimal"];

test("default equivalence: without excludeSessions / layers, allowed matches 1.7.20 exactly", () => {
  for (const config of CONFIGS) {
    for (const preset of PRESETS) {
      const ctx = ctxWithPreset(preset);
      const actual = injectionPolicy(config, ctx).allowed;
      const expected = legacyAllowed(config, preset);
      assert.equal(
        actual,
        expected,
        `config=${JSON.stringify(config)} preset=${preset}: ${actual} !== ${expected}`,
      );
    }
  }
});

test("default equivalence: for all three layers (main/boost/protocol), allowed equals the old decision when layers is unconfigured", () => {
  for (const config of CONFIGS) {
    for (const preset of PRESETS) {
      const ctx = ctxWithPreset(preset);
      const expected = legacyAllowed(config, preset);
      for (const layer of ["main", "boost", "protocol"]) {
        assert.equal(
          injectionPolicy(config, ctx, layer).allowed,
          expected,
          `layer=${layer} config=${JSON.stringify(config)} preset=${preset}`,
        );
      }
    }
  }
});

test("default equivalence: an undefined context does not throw, and allowed matches the old decision", () => {
  for (const config of CONFIGS) {
    for (const layer of ["main", "boost", "protocol"]) {
      let actual;
      assert.doesNotThrow(() => { actual = injectionPolicy(config, undefined, layer).allowed; });
      // no context ⇒ preset is the empty string
      assert.equal(actual, legacyAllowed(config, ""), `layer=${layer} config=${JSON.stringify(config)}`);
    }
  }
});

// ---------------- New capability 1: exclude by session ----------------

test("excludeSessions: a hit suppresses injection, a miss keeps the old behavior", () => {
  const config = { enabled: true, excludeSessions: ["s-blocked", " another "] };
  assert.deepEqual(excludedSessionIds(config), ["s-blocked", "another"]);

  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "s-blocked")).allowed, false);
  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "another")).allowed, false);
  // a session that is not listed: same as the old behavior (allowed here)
  assert.equal(
    injectionPolicy(config, ctxWithPreset("standard", "s-other")).allowed,
    legacyAllowed(config, "standard"),
  );
});

test("excludeSessions: by default (field absent) no session is excluded", () => {
  assert.deepEqual(excludedSessionIds({}), []);
  assert.deepEqual(excludedSessionIds({ excludeSessions: "not-an-array" }), []);
  assert.deepEqual(excludedSessionIds({ excludeSessions: [123, null, "  ", "ok"] }), ["ok"]);
  assert.equal(injectionPolicy({}, ctxWithPreset("standard", "anything")).allowed, true);
});

test("excludeSessions: no session id means no collateral exclusion", () => {
  const config = { enabled: true, excludeSessions: ["s-blocked"] };
  assert.equal(sessionIdOf(undefined), "");
  assert.equal(sessionIdOf({}), "");
  assert.equal(injectionPolicy(config, undefined).allowed, true);
});

// ---------------- New capability 2: switch layers off ----------------

test("layers: when unconfigured every layer is on (default behavior unchanged)", () => {
  assert.equal(layerEnabled({}, "main"), true);
  assert.equal(layerEnabled({}, "boost"), true);
  assert.equal(layerEnabled({}, "protocol"), true);
  assert.equal(layerEnabled(undefined, "boost"), true);
  assert.equal(layerEnabled({ layers: "oops" }, "boost"), true);
});

test("layers: switching one layer off explicitly only affects that layer", () => {
  const config = { enabled: true, layers: { boost: false } };
  assert.equal(layerEnabled(config, "boost"), false);
  assert.equal(layerEnabled(config, "main"), true, "layers that are not written stay on");
  assert.equal(layerEnabled(config, "protocol"), true);

  const ctx = ctxWithPreset("standard");
  assert.equal(injectionPolicy(config, ctx, "boost").allowed, false);
  assert.equal(injectionPolicy(config, ctx, "main").allowed, true);
  assert.equal(injectionPolicy(config, ctx, "protocol").allowed, true);
});

test("layers: switching everything off equals not injecting on any layer", () => {
  const config = { enabled: true, layers: { main: false, boost: false, protocol: false } };
  const ctx = ctxWithPreset("standard");
  for (const layer of ["main", "boost", "protocol"]) {
    assert.equal(injectionPolicy(config, ctx, layer).allowed, false, layer);
  }
});

test("layers and excludeSessions both take effect when combined", () => {
  const config = { enabled: true, layers: { boost: false }, excludeSessions: ["s2"] };
  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "s1"), "main").allowed, true);
  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "s1"), "boost").allowed, false);
  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "s2"), "main").allowed, false);
  assert.equal(injectionPolicy(config, ctxWithPreset("standard", "s2"), "boost").allowed, false);
});

test("enabled:false still overrides everything (the master switch keeps its meaning)", () => {
  const config = { enabled: false, layers: { main: true }, excludeSessions: [] };
  const ctx = ctxWithPreset("standard");
  for (const layer of ["main", "boost", "protocol"]) {
    assert.equal(injectionPolicy(config, ctx, layer).allowed, false, layer);
  }
});
