// Host ownership checks for the panel routes. During DNS rebinding both Host and Origin carry the attacker's domain,
// and a self-comparison like "the two are equal" proves nothing — Host must first belong to the local listener target.
import { test } from "node:test";
import assert from "node:assert/strict";
import { allowPluginRequest } from "../lib/index.js";

const request = (headers) => ({ headers });
const response = () => {
  const seen = { code: undefined, body: "" };
  return {
    seen,
    writeHead(code) { seen.code = code; },
    end(body) { seen.body = String(body || ""); },
  };
};
const decide = (headers, trusted) => {
  const res = response();
  const allowed = allowPluginRequest(request(headers), res, trusted);
  return { allowed, code: res.seen.code, body: res.seen.body };
};

test("DNS rebinding: rejected when Host and Origin are both the attacker domain", () => {
  // The browser writes the attacker domain into both headers while sec-fetch-site still says same-origin.
  const out = decide({
    host: "rebind.attacker.example:43120",
    origin: "http://rebind.attacker.example:43120",
    "sec-fetch-site": "same-origin",
  });
  assert.equal(out.allowed, false);
  assert.equal(out.code, 403);
});

test("DNS rebinding: a read request without Origin is rejected just the same", () => {
  // Image/script probes carry no Origin, so Host is the only header left to judge by.
  const out = decide({ host: "rebind.attacker.example:43120", "sec-fetch-site": "same-origin" });
  assert.equal(out.allowed, false);
  assert.equal(out.code, 403);
});

test("local panel requests are allowed (127.0.0.1 / localhost / [::1])", () => {
  for (const host of ["127.0.0.1:43120", "localhost:43120", "[::1]:43120"]) {
    const out = decide({ host, origin: `http://${host}`, "sec-fetch-site": "same-origin" });
    assert.equal(out.allowed, true, host);
  }
});

test("any 127/8 address counts as loopback, a public non-loopback address does not", () => {
  assert.equal(decide({ host: "127.0.0.53:3080" }).allowed, true);
  assert.equal(decide({ host: "127.255.255.254:3080" }).allowed, true);
  assert.equal(decide({ host: "128.0.0.1:3080" }).allowed, false);
  assert.equal(decide({ host: "localhost.evil.example:3080" }).allowed, false);
});

test("IPv6 loopback, including IPv4-mapped forms", () => {
  // The host's isLoopbackHost() uses range() === "loopback", so mapped forms count as loopback too.
  for (const host of ["[::1]:43120", "[::1]", "[0:0:0:0:0:0:0:1]:43120"]) {
    assert.equal(decide({ host }).allowed, true, host);
  }
  for (const host of ["[::ffff:127.0.0.1]:43120", "[::ffff:127.0.0.53]:43120"]) {
    assert.equal(decide({ host }).allowed, true, host);
  }
  // A non-loopback IPv6 address must not be mistaken for loopback because of its format
  for (const host of ["[2001:db8::1]:43120", "[::2]:43120", "[fe80::1]:43120"]) {
    assert.equal(decide({ host }).allowed, false, host);
  }
});

test("with a bare IPv6 bind address, a bracketed Host still matches", () => {
  // webServer.host is the raw configuration value: it may be a bare address such as `2001:db8::1` without brackets,
  // while the HTTP Host header must be written as `[2001:db8::1]:port`. After normalization the two must be equal.
  const trusted = new Set(["2001:db8::1"]);
  assert.equal(
    decide({ host: "[2001:db8::1]:43120", origin: "http://[2001:db8::1]:43120", "sec-fetch-site": "same-origin" }, trusted).allowed,
    true,
  );
  // Port syntax on a bare address is ambiguous, so normalization leaves the address itself
  assert.equal(decide({ host: "2001:db8::1" }, trusted).allowed, true);
  // a neighbouring address is still rejected
  assert.equal(decide({ host: "[2001:db8::2]:43120" }, trusted).allowed, false);
});

test("with a bare ::1 bind address, loopback requests are still allowed", () => {
  // Truncating a bare `::1` at "the last colon is the port" yields `:`, which would reject local access.
  const trusted = new Set(["::1"]);
  assert.equal(decide({ host: "[::1]:43120" }, trusted).allowed, true);
  assert.equal(decide({ host: "[::1]" }, trusted).allowed, true);
});

test("a genuine cross-site request is still stopped by the original verdict", () => {
  const out = decide({
    host: "127.0.0.1:43120",
    origin: "http://evil.example",
    "sec-fetch-site": "cross-site",
  });
  assert.equal(out.allowed, false);
  assert.equal(out.code, 403);
});

test("Origin: null is rejected", () => {
  assert.equal(decide({ host: "127.0.0.1:43120", origin: "null" }).allowed, false);
});

test("same machine but an Origin on another port is not allowed", () => {
  const out = decide({
    host: "127.0.0.1:43120",
    origin: "http://127.0.0.1:3080",
    "sec-fetch-site": "same-origin",
  });
  assert.equal(out.allowed, false);
  assert.equal(out.code, 403);
});

test("when not bound to loopback, the listener's own address is accepted", () => {
  // LAN bind: only the allowedHosts derived from the configuration contains it, the request header alone grants nothing.
  const trusted = new Set(["192.168.1.50"]);
  assert.equal(
    decide({ host: "192.168.1.50:43120", origin: "http://192.168.1.50:43120", "sec-fetch-site": "same-origin" }, trusted).allowed,
    true,
  );
  // Same bind but Host swapped for the attacker domain → still rejected.
  assert.equal(decide({ host: "192.168.1.50:43120" }, new Set()).allowed, false);
});

test("an explicitly trusted hostname (reverse proxy) works, an unlisted domain is still rejected", () => {
  const trusted = new Set(["panel.example.com"]);
  assert.equal(
    decide({ host: "panel.example.com", origin: "https://panel.example.com", "sec-fetch-site": "same-origin" }, trusted).allowed,
    true,
  );
  assert.equal(
    decide({ host: "other.example.com", origin: "https://other.example.com", "sec-fetch-site": "same-origin" }, trusted).allowed,
    false,
  );
});

test("a missing Host header is always rejected", () => {
  assert.equal(decide({}).allowed, false);
  assert.equal(decide({ origin: "http://127.0.0.1:43120" }).allowed, false);
});

test("PURGE_TRUSTED_HOSTS parses into a usable trust list (default argument path)", (t) => {
  const previous = process.env.PURGE_TRUSTED_HOSTS;
  t.after(() => {
    if (previous === undefined) delete process.env.PURGE_TRUSTED_HOSTS;
    else process.env.PURGE_TRUSTED_HOSTS = previous;
  });

  // Mixed separators: commas, semicolons, whitespace, with ports, with brackets, mixed case, leading/trailing spaces.
  process.env.PURGE_TRUSTED_HOSTS = " Panel.Example.COM ; 192.168.1.50:43120 ,[fd00::1]:8080 ";
  // Omitting the third argument → allowPluginRequest falls back to its default (= read from the environment variable).
  assert.equal(decide({ host: "panel.example.com", "sec-fetch-site": "same-origin" }).allowed, true);
  assert.equal(decide({ host: "192.168.1.50:9999" }).allowed, true, "a different port should still match the hostname");
  assert.equal(decide({ host: "[fd00::1]:43120" }).allowed, true);
  // An unlisted domain is still rejected.
  assert.equal(decide({ host: "other.example.com" }).allowed, false);
});

test("clearing PURGE_TRUSTED_HOSTS stops allowing non-loopback hosts", (t) => {
  const previous = process.env.PURGE_TRUSTED_HOSTS;
  t.after(() => {
    if (previous === undefined) delete process.env.PURGE_TRUSTED_HOSTS;
    else process.env.PURGE_TRUSTED_HOSTS = previous;
  });

  process.env.PURGE_TRUSTED_HOSTS = "panel.example.com";
  assert.equal(decide({ host: "panel.example.com" }).allowed, true);

  delete process.env.PURGE_TRUSTED_HOSTS;
  assert.equal(decide({ host: "panel.example.com" }).allowed, false, "once trust is withdrawn it must fall back to a rejection");
  // Loopback does not depend on that variable.
  assert.equal(decide({ host: "127.0.0.1:3080" }).allowed, true);
});

test("the trust list neither affects the loopback verdict nor bypasses the Origin same-origin check", (t) => {
  const previous = process.env.PURGE_TRUSTED_HOSTS;
  t.after(() => {
    if (previous === undefined) delete process.env.PURGE_TRUSTED_HOSTS;
    else process.env.PURGE_TRUSTED_HOSTS = previous;
  });
  process.env.PURGE_TRUSTED_HOSTS = "panel.example.com";

  // panel is trusted, but Origin points elsewhere → still rejected.
  assert.equal(
    decide({ host: "panel.example.com", origin: "https://evil.example", "sec-fetch-site": "same-origin" }).allowed,
    false,
  );
  // sec-fetch-site: cross-site outranks the trust list.
  assert.equal(
    decide({ host: "panel.example.com", origin: "https://panel.example.com", "sec-fetch-site": "cross-site" }).allowed,
    false,
  );
});

test("malformed port or bracket suffix does not identify a local listener", () => {
  for (const host of ["localhost:bad", "localhost:65536", "[::1]extra", "[::1]:bad", "127.0.00.1"]) {
    assert.equal(decide({ host }).allowed, false, host);
  }
});

test("a domain given to the host via --trusted-host can reach the panel (same rule as DSH itself)", () => {
  // A deployment uses `--trusted-host dsh.example.com` so DSH itself accepts that domain,
  // while the panel used to accept only loopback + the listen address, so on one machine "the host gets in, the panel returns 403".
  // After merging the list the host connection service provides, both sides decide the same way.
  const trusted = new Set(["dsh.example.com"]);
  assert.equal(
    decide({ host: "dsh.example.com", origin: "https://dsh.example.com", "sec-fetch-site": "same-origin" }, trusted).allowed,
    true,
  );
  // Merging is not loosening: an unlisted domain is rejected just the same.
  assert.equal(
    decide({ host: "other.example.com", origin: "https://other.example.com", "sec-fetch-site": "same-origin" }, trusted).allowed,
    false,
  );
});

test("the host trust list bypasses neither the Origin same-origin check nor the cross-site check", () => {
  const trusted = new Set(["dsh.example.com"]);
  // Host is trusted, but Origin points at the attacker → rejected.
  assert.equal(
    decide({ host: "dsh.example.com", origin: "https://evil.example", "sec-fetch-site": "same-origin" }, trusted).allowed,
    false,
  );
  // cross-site takes priority.
  assert.equal(
    decide({ host: "dsh.example.com", origin: "https://dsh.example.com", "sec-fetch-site": "cross-site" }, trusted).allowed,
    false,
  );
  // Origin: null is still rejected.
  assert.equal(decide({ host: "dsh.example.com", origin: "null" }, trusted).allowed, false);
});

test("a host deployment and the environment can each allow additional same-origin names", async (t) => {
  const { trustedHostnames } = await import("../lib/index.js");
  const previous = process.env.PURGE_TRUSTED_HOSTS;
  t.after(() => {
    if (previous === undefined) delete process.env.PURGE_TRUSTED_HOSTS;
    else process.env.PURGE_TRUSTED_HOSTS = previous;
  });
  process.env.PURGE_TRUSTED_HOSTS = "a.example,b.example; c.example d.example";
  const trusted = trustedHostnames("0.0.0.0", ["host.example"]);
  for (const host of ["a.example", "b.example", "c.example", "d.example", "host.example"]) {
    assert.equal(decide({ host, origin: "https://" + host }, trusted).allowed, true, host);
  }
  assert.equal(decide({host: "unknown.example"}, trusted).allowed, false);
  assert.equal(decide({host: "host.example", origin: "https://a.example"}, trusted).allowed, false);
  assert.equal(decide({host: "a.example", "sec-fetch-site": "cross-site"}, trusted).allowed, false);
});
