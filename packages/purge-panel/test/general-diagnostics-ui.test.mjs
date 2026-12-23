import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { transformSync } from "esbuild";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { act, create } from "react-test-renderer";
import * as locale from "../src/shared/locale.js";

// Transform one component file at a time. Never resolve the panel dependency
// tree or load the host. Only the supplied stubs and real locale are available.
function isolated(name, stubs) {
  const file = new URL("../src/components/" + name + ".js", import.meta.url);
  const { code } = transformSync(readFileSync(file, "utf8"), { format: "cjs" });
  const module = { exports: {} };
  const imports = new Map(
    Object.entries({
      "../shared/locale.js": locale,
      "../shared/react.js": { ...React, h: React.createElement },
      ...stubs,
    }),
  );
  runInNewContext(
    code,
    {
      module,
      require: (id) => imports.get(id) ?? {},
      __PANEL_VERSION__: "test",
    },
    { filename: name },
  );
  return module.exports;
}

afterEach(() => locale.setTranslate(undefined));
const { StatusStrip, LayoutNotice, VersionNotice } = isolated("page", {
  "./primitives.js": { HelpTip: ({ children }) => children },
  "./patch-status.js": { patchEvidence: () => ({ kind: "unknown" }) },
});
const render = (component, info) =>
  renderToStaticMarkup(React.createElement(component, { info }));

test("host language switches refresh the compatibility tip and layout notices", () => {
  let lang = locale.en;
  locale.setTranslate((key) => lang[key]);
  const compat = {
    compatibility: {
      level: "qualified",
      // i18n: escaped host-language matcher (behavior unchanged)
      message:
        "DSH 0.3.0-rc.4\uff1a\u9010\u6761\u8865\u4e01\u951a\u70b9\u5df2\u56de\u5f52\u9a8c\u8bc1\uff0c\u53ef\u76f4\u63a5\u5e94\u7528\uff1b\u5199\u5165\u524d\u81ea\u52a8\u5907\u4efd\u3002",
    },
  };
  const electron = {
    host_layout: {
      // i18n: escaped host-language matcher (behavior unchanged)
      note: "\u5f53\u524d\u670d\u52a1\u542f\u52a8\u5165\u53e3\u6307\u5411 app.asar\uff1b\u6b64\u8bc1\u636e\u4e0d\u7b49\u4e8e\u78c1\u76d8\u76ee\u5f55\u5185\u5bb9\u5df2\u52a0\u8f7d\u3002 runtime/bin \u672a\u627e\u5230",
    },
  };
  const tauri = {
    host_layout: {
      family: "tauri",
      // i18n: escaped host-language matcher (behavior unchanged)
      note: "Tauri Desktop\uff1a\u5df2\u6838\u5b9e\u6258\u7ba1\u5f52\u6863\u5185\u7684 DSH 1.2 \u548c CLI \u5165\u53e3\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
    },
  };
  for (lang of [locale.en, locale.zh, locale.en]) {
    const status = render(StatusStrip, compat);
    const electronLayout = render(LayoutNotice, electron);
    const tauriLayout = render(LayoutNotice, tauri);
    assert.match(status, /0\.3\.0-rc\.4 passed regression/);
    assert.match(
      electronLayout,
      /app\.asar.*does not confirm.*runtime\/bin was not found/,
    );
    assert.match(tauriLayout, /Verified DSH 1\.2/);
    for (const html of [status, electronLayout, tauriLayout])
      assert.doesNotMatch(html, /\p{Script=Han}/u);
  }
});

test("status failures show translated notices and escape unknown dynamic details", () => {
  locale.setTranslate((key) => locale.en[key]);
  assert.match(
    render(VersionNotice, {
      ok: false,
      // i18n: escaped host-language matcher (behavior unchanged)
      error:
        "\u8fde\u4e0d\u4e0a\u63a5\u53e3\uff0c\u8bf7\u786e\u8ba4 dsh \u8fd8\u5728\u8dd1\u540e Ctrl+F5",
    }),
    /press Ctrl\+F5\. Host/,
  );
  assert.match(
    render(VersionNotice, { ok: false, error: "<file> & {error}" }),
    /&lt;file&gt; &amp; \{error\}/,
  );
});

test("compaction alert translates a mock warning again when the locale changes", async () => {
  let lang = locale.en;
  locale.setTranslate((key) => lang[key]);
  const { CompactionGuardSection } = isolated("compaction-guard", {
    "../api/client.js": {
      apiJson: async () => ({
        // i18n: escaped host-language matcher (behavior unchanged)
        warning: "\u65e0\u6548\u7684\u4f1a\u8bdd\u6807\u8bc6",
        mode: "off",
      }),
    },
    "../state/session-context.js": { useCurrentSessionId: () => null },
    "./patch-status.js": { Switch: () => null },
    "./primitives.js": { Btn: () => null },
  });
  let tree;
  const view = () =>
    React.createElement(CompactionGuardSection, { active: false });
  try {
    await act(async () => {
      tree = create(view());
    });
    const alert = () => tree.root.findByProps({ role: "alert" }).children[0];
    assert.equal(alert(), "Invalid session ID.");
    lang = locale.zh;
    act(() => tree.update(view()));
    assert.equal(alert(), "Invalid session ID.");
    assert.doesNotMatch(alert(), /\p{Script=Han}/u);
  } finally {
    act(() => tree?.unmount());
  }
});
