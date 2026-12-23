process.env.PANEL_CLIENT = require("path").join(
  __dirname,
  "../../..",
  "client.js",
);
const fs = require("fs"),
  vm = require("vm"),
  assert = require("assert");
const React = require("react"),
  { create, act } = require("react-test-renderer");
const calls = [],
  writes = [],
  seats = [],
  definitions = [];
const headStyles = [],
  lifecycle = [];
const doc = {
  head: {
    append(node) {
      headStyles.push(node);
    },
  },
  createElement(tag) {
    assert.equal(tag, "style");
    return {
      setAttribute() {},
      textContent: "",
      remove() {
        const index = headStyles.indexOf(this);
        if (index >= 0) headStyles.splice(index, 1);
      },
    };
  },
};
let plugin,
  dict = {};
const responses = {
  "/dsh-purge/status": {
    ok: true,
    paused: false,
    surface: "desktop",
    ai_base: "/fixture",
    patches_total: 68,
    patches_applied: 66,
    patches_skipped: 2,
    patches_pending: 0,
    patch_status: {},
    patches: [],
    plugin_version: "1.1.71",
    has_backup: true,
    compatibility: {
      host_version: "0.2.1-rc.1",
      level: "qualified",
      message: "qualified fixture",
    },
  },
  "/dsh-purge/update": { versions: [], channel: "stable" },
  "/dsh-purge/override": {
    ok: true,
    content: "Existing test prompt",
    defaultContent: "Default test prompt",
  },
  "/dsh-purge/own-servers": { ok: true, content: "example.test" },
  "/dsh-purge/hooks-deny": { ok: true, hooksDenyBypass: false },
  "/dsh-purge/drill-grant": { ok: true, granted: false },
  "/dsh-purge/boost": { ok: true, enabled: true },
  "/dsh-purge/selfcheck": {
    ok: true,
    host: "/fixture",
    host_version: "0.2.1-rc.1",
    qualified: true,
    level: "qualified",
    patch: { applied: 74, total: 82 },
    layers: [
      {
        title: "Sandbox confine passthrough",
        kind: "host",
        ids: [15],
        ok: true,
        applied: 1,
        required: 1,
        total: 1,
      },
      {
        title: "Filesystem fence off",
        kind: "host",
        ids: [16],
        ok: false,
        applied: 0,
        required: 1,
        total: 1,
      },
    ],
    summary: {
      host: { ok: false, passed: 1, total: 2 },
      runtime: { ok: true, passed: 1, total: 1 },
      config: { ok: true, passed: 1, total: 1 },
      layout: { ok: true, passed: 1, total: 1 },
    },
    hints: [],
  },
};
const storage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};
const win = {
  location: { origin: "http://test", href: "http://test" },
  localStorage: storage,
  sessionStorage: storage,
  setTimeout,
  clearTimeout,
  addEventListener() {},
  removeEventListener() {},
  __ModuleLoader__: {
    load: ({ factory }) => {
      plugin = factory((n) => (n === "react" ? React : require(n)));
    },
  },
};
const sandbox = {
  window: win,
  document: doc,
  localStorage: storage,
  console,
  AbortController,
  URL,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  fetch: async (url, init = {}) => {
    const path = new URL(url, "http://test").pathname;
    calls.push(path);
    if (init.method === "POST")
      writes.push({ path, body: JSON.parse(init.body) });
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify(responses[path] || { ok: true }),
      json: async () => responses[path] || { ok: true },
    };
  },
};
vm.runInNewContext(
  fs.readFileSync(
    process.env.PANEL_CLIENT || "../dsh-purge-ui/client.js",
    "utf8",
  ),
  sandbox,
);
const ctx = {
  locale: {
    register: (_, v) => {
      dict = v.zh;
      return () => {};
    },
    bind:
      () =>
      (k, args = {}) =>
        String(dict[k] || k).replace(/\{(\w+)\}/g, (_, n) => args[n] ?? ""),
  },
  effect: (fn, name) => {
    const dispose = fn();
    lifecycle.push({ name, dispose });
    return dispose;
  },
  slots: {
    inject: (_, fn) => fn(),
    register: (spec, body) => {
      seats.push({ spec, body });
      return () => {};
    },
  },
  sidebarRight: { openTab() {} },
  sidebarRightTabs: {
    register: (d) => {
      definitions.push(d);
      return () => {};
    },
  },
  inject: (deps, fn) => {
    if (deps[0] === "sidebarRightTabs" || deps[0] === "sessions") fn(ctx);
  },
};
plugin.apply(ctx);
assert.equal(
  headStyles.length,
  1,
  "Legacy visibility must install before any overlay is rendered",
);
assert(
  headStyles[0].textContent.includes(".dshp-dock{display:none!important}"),
);
if (process.env.PANEL_CLIENT) {
  assert.equal(plugin.name, "dsh-purge-community");
  assert(!seats.some((seat) => seat.spec.id === "dsh-purge-rewind"));
}
const railSeat = seats.find((x) => x.spec.name === "sidebar.panellist");
assert(railSeat, "left rail entry is registered");
assert.equal(railSeat.spec.id, "dsh-purge");
const pageSeat = seats.find((x) => x.spec.name === "main");
assert(pageSeat, "full page is registered on the main slot");
assert.equal(pageSeat.spec.key, "dsh-purge");
const body = pageSeat.body;

responses["/dsh-purge/community"] = {
  version: "1.2.0",
  compatibility: {
    host_version: "0.2.1-rc.1",
    message: "Runtime tested; binary patches disabled",
  },
  backups: [
    {
      id: "backup-fixture",
      created_at: "2026-10-17T00:00:00Z",
      reason: "manual",
      plugins: [{ version: "1.1.71" }],
    },
  ],
};
win.confirm = () => true;
(async () => {
  let tree;
  await act(async () => {
    tree = create(React.createElement(body, { t: ctx.locale.bind() }));
    await new Promise((r) => setTimeout(r, 15));
  });
  const root = tree.root,
    button = (text) =>
      root.findAllByType("button").find((x) => x.children.join("") === text);
  assert(
    root.findAllByType("h1").some((x) => x.children.join("") === "Purge"),
    "page title renders",
  );
  assert(root.findAllByProps({ "aria-label": "Community maintenance" }).length);
  assert(
    JSON.stringify(tree.toJSON()).includes("0.2.1-rc.1"),
    "the status strip reports the host version from the backend",
  );
  assert(
    root
      .findAllByType("button")
      .some((x) => String(x.props.className || "").includes("dshpp-scan")),
    "original status page renders in the community build",
  );
  assert(
    JSON.stringify(tree.toJSON()).includes("Hook interception"),
    "original hooks deny section renders in the community build",
  );
  const selfcheckTree = JSON.stringify(tree.toJSON());
  assert(
    selfcheckTree.includes("Purge self-check"),
    "self-check block renders",
  );
  assert(
    selfcheckTree.includes("Prompt reinforcement"),
    "boost toggle renders next to the self-check",
  );
  assert(
    selfcheckTree.includes("Sandbox confine passthrough") &&
      selfcheckTree.includes("Filesystem fence off"),
    "self-check renders every layer reported by /dsh-purge/selfcheck",
  );
  assert(
    selfcheckTree.includes("#16") ||
      selfcheckTree.includes("Layers not active · 1"),
    "self-check surfaces the failing layer",
  );
  assert.equal(writes.length, 0, "opening never writes configuration");
  for (const label of ["Apply", "Restore", "Uninstall"])
    assert.equal(
      button(label).props.disabled,
      false,
      "community build keeps " + label + " usable",
    );
  await act(async () => {
    button("Back up now").props.onClick();
    await new Promise((r) => setTimeout(r, 15));
  });
  assert.deepEqual(
    writes.map((x) => x.body.op),
    ["backup"],
  );
  await act(async () => {
    root
      .findByProps({ "aria-label": "Choose a backup to restore" })
      .props.onChange({ target: { value: "backup-fixture" } });
  });
  await act(async () => {
    button("Roll back plugin").props.onClick();
    await new Promise((r) => setTimeout(r, 15));
  });
  assert.equal(writes[1].body.id, "backup-fixture");
  assert.equal(writes[1].body.op, "rollback");
  assert(
    !writes.some((x) => /apply|restart|revert/.test(x.path)),
    "maintenance never applies host patches or restarts DSH",
  );
  // Simulate rejection of the first read after a host reload. Unknown
  // settings must not become a checked, disabled switch or a silent write.
  const cfg = "/dsh-purge/inject-config";
  const originalFetch = sandbox.fetch;
  let reads = 0;
  sandbox.fetch = async (url, init = {}) => {
    if (
      new URL(url, "http://test").pathname === cfg &&
      init.method !== "POST"
    ) {
      reads++;
      if (reads === 1)
        return {
          ok: false,
          status: 503,
          text: async () =>
            JSON.stringify({ error: "owner service unavailable" }),
        };
    }
    return originalFetch(url, init);
  };
  const click = async (label) =>
    act(async () => {
      button(label).props.onClick();
      await new Promise((r) => setTimeout(r, 15));
    });
  const injection = () =>
    root
      .findAllByType("label")
      .find((x) => x.children.includes("Enable injection"))
      ?.findByType("input");
  const before = writes.length;
  await click("Prompts");
  assert.equal(injection(), undefined);
  assert.match(JSON.stringify(tree.toJSON()), /owner service unavailable/);
  responses[cfg] = { ok: true, config: {} };
  await click("Reload injection settings");
  assert.equal(injection(), undefined, "missing boolean is not a default");
  responses[cfg] = { ok: true, config: { enabled: false } };
  await click("Reload injection settings");
  assert.equal(writes.length, before);
  assert.equal(injection().props.checked, false);
  assert.equal(injection().props.disabled, false);
  for (const enabled of [true, false]) {
    responses[cfg] = { ok: true, config: { enabled } };
    await act(async () => {
      await injection().props.onChange({ target: { checked: enabled } });
    });
    assert.equal(injection().props.checked, enabled);
    assert.equal(injection().props.disabled, false);
    assert.deepEqual(writes.at(-1), { path: cfg, body: { enabled } });
  }
  assert.equal(writes.length, before + 2);
  await click("Status");
  assert.doesNotMatch(JSON.stringify(tree.toJSON()), /Could not read status/);
  const visible = () => JSON.stringify(tree.toJSON());
  const restore = "/dsh-purge/revert";
  const status = responses["/dsh-purge/status"];
  responses[restore] = { ok: true, errors: 2 };
  await click("Restore");
  assert.match(visible(), /Restore incomplete.*2/);
  assert.doesNotMatch(visible(), /"Done"|Host files restored/);
  responses[restore] = {
    ok: true,
    errors: 0,
    shim: { runtime: { cmd: "error:EACCES" } },
  };
  await click("Restore");
  assert.match(visible(), /runtime.*cmd.*EACCES/);
  responses[restore] = { ok: true, complete: true, errors: 0 };
  await click("Restore");
  assert.match(visible(), /plugin remains enabled/i);
  const beforePause = writes.length;
  win.confirm = () => false;
  await click("Fully disable");
  assert.equal(writes.length, beforePause);
  win.confirm = () => true;
  const pause = "/dsh-purge/pause";
  responses[pause] = {
    ok: false,
    complete: false,
    error: "index.js · bad backup",
  };
  Object.assign(status, { paused: true, pause_phase: "restoring" });
  await click("Fully disable");
  assert.match(visible(), /index.js · bad backup/);
  assert.match(visible(), /last operation did not finish/i);
  assert.doesNotMatch(visible(), /Purge is disabled/);
  responses[pause] = { ok: true, complete: true, paused: true };
  Object.assign(status, {
    pause_phase: "paused",
    pause_restart_required: true,
  });
  await click("Retry disabling");
  assert.match(visible(), /Quit and reopen DSH/);
  assert.equal(button("Prompts"), undefined);
  assert.equal(button("Restore"), undefined);
  assert.equal(button("Apply").props.disabled, false);
  assert.deepEqual(writes.at(-1), { path: pause, body: {} });
  assert.doesNotMatch(visible(), /Purge is disabled/);
  status.pause_restart_required = false;
  await act(async () => {
    root.findByProps({ className: "dshpp-scan" }).props.onClick();
    await new Promise((r) => setTimeout(r, 15));
  });
  assert.match(visible(), /Purge is disabled/);
  const apply = "/dsh-purge/apply";
  responses[apply] = {
    ok: true,
    complete: false,
    resume_errors: ["runtime/dsh.cmd · EACCES"],
  };
  status.pause_phase = "applying";
  await click("Apply");
  assert.match(visible(), /runtime\/dsh.cmd · EACCES/);
  assert.equal(button("Apply").props.disabled, false);
  responses[apply] = { ok: true, complete: true, resumed: true };
  Object.assign(status, { paused: false, resume_restart_required: true });
  await click("Apply");
  assert.deepEqual(writes.at(-1), { path: apply, body: { resume: true } });
  assert.match(visible(), /Saved settings applied/);
  assert.equal(button("Apply").props.disabled, true);
  assert.deepEqual(
    writes.slice(beforePause).map((x) => x.path),
    [pause, pause, apply, apply],
  );
  await act(async () => tree.unmount());
  for (const life of lifecycle.reverse())
    if (typeof life.dispose === "function") life.dispose();
  console.log(
    "PASS: Community bundled UI, single native entry, backup and rollback contracts",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
