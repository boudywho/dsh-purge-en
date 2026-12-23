import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  diagnosticText as display,
  en,
  forkEnDiagnostics,
  hostZhDiagnostics,
  zh,
  setTranslate,
  translate,
  useT,
} from "../src/shared/locale.js";

afterEach(() => setTranslate(undefined));

const fill = (template, params = {}) =>
  template?.replace(/\{(\w+)\}/g, (token, name) => params[name] ?? token);
const bind = (dict) => setTranslate((key, params) => fill(dict[key], params));
const keys = (dict) =>
  Object.keys(dict)
    .filter((k) => k.startsWith("diagnostic."))
    .sort();
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort();
// i18n: escaped host-language matcher (behavior unchanged)
const path = "C:\\\u7528\u6237\\A B\\{error}\\$&\\app.asar";
// i18n: escaped host-language matcher (behavior unchanged)
const archive =
  "\u684c\u9762\u5f52\u6863 app.asar \u662f\u76ee\u5f55\uff0c\u65e0\u6cd5\u6838\u5b9e\u684c\u9762\u5916\u58f3\u3002\u8bf7\u6838\u5bf9 DSH \u5b89\u88c5\u8def\u5f84\u548c\u5b89\u88c5\u5305\uff1a" +
  path;
// i18n: escaped host-language matcher (behavior unchanged)
const changed =
  "\u505c\u7528\u72b6\u6001\u5df2\u6539\u53d8\uff0c\u8bf7\u5237\u65b0\u540e\u91cd\u8bd5\u3002";
// i18n: escaped host-language matcher (behavior unchanged)
const layout =
  "\u5f53\u524d\u670d\u52a1\u542f\u52a8\u5165\u53e3\u6307\u5411\u89e3\u5305\u76ee\u5f55\uff1b\u5165\u53e3\u4f4d\u7f6e\u4e0d\u80fd\u8bc1\u660e\u4e4b\u540e\u5199\u5165\u7684\u5185\u5bb9\u5df2\u91cd\u65b0\u52a0\u8f7d\u3002";

test("all diagnostic templates retain their placeholders in both directions", () => {
  const values = {
    dir: "runtime/cli/bin",
    code: "EACCES",
    version: "0.3.0-rc.4",
    family: "bundled-host",
    agent: "1.2.3",
    prompt: "2.0.0",
    cli: "1.0.2",
    reason: "ENOENT",
    detail: "EPERM {code} $1",
    path,
    modes: "off|fallback|observe",
  };
  assert.deepEqual(keys(zh), keys(en));
  for (const key of keys(zh)) {
    assert.deepEqual(tokens(zh[key]), tokens(en[key]), key);
    assert.doesNotMatch(en[key], /\p{Script=Han}/u, key);
    assert.doesNotMatch(zh[key], /\p{Script=Han}/u, key);
    const raw = fill(zh[key], values);
    for (const dict of [en, zh, en]) {
      bind(dict);
      assert.equal(display(raw), fill(dict[key], values), key);
    }
  }
});

test("a stable host binding follows language changes without mutating input", () => {
  let current = en;
  setTranslate((k, p) => fill(current[k], p));
  const t = useT();
  const params = Object.freeze({ error: changed });
  for (current of [en, zh, en]) {
    assert.equal(
      t("err.action", params),
      fill(current["err.action"], { error: current["diagnostic.changed"] }),
    );
    assert.ok(t("err.status", { error: archive }).endsWith(path));
  }
});

test("older hosts returning templates still expand error notices exactly once", () => {
  setTranslate((k) => en[k]);
  assert.equal(
    translate("err.action", { error: changed }),
    "Failed: The pause status has changed. Refresh and try again.",
  );
  assert.ok(translate("err.status", { error: archive }).endsWith(path));
});

test("missing translations and unbound hosts preserve the diagnostic", () => {
  for (const host of [undefined, (k) => k, () => undefined, () => ""]) {
    setTranslate(host);
    assert.equal(display(archive), fill(en["diagnostic.directory"], { path }));
    assert.equal(
      translate("err.action", { error: changed }),
      "Failed: The pause status has changed. Refresh and try again.",
    );
    assert.equal(translate("err.save", { error: "EIO" }), "Save failed: EIO");
  }
});

test("unknown messages and near matches are not partially rewritten", () => {
  bind(en);
  for (const raw of [
    null,
    undefined,
    "",
    // i18n: escaped host-language matcher (behavior unchanged)
    "ENOENT \u4e2d\u6587",
    "new " + layout,
    // i18n: escaped host-language matcher (behavior unchanged)
    layout + " runtime/bin \u65b0\u6d88\u606f",
    // i18n: escaped host-language matcher (behavior unchanged)
    changed + " runtime/bin \u672a\u627e\u5230",
    // i18n: escaped host-language matcher (behavior unchanged)
    "mode \u53ea\u80fd\u662f off|observe\uff08\u65b0\u9650\u5236\uff09",
    // i18n: escaped host-language matcher (behavior unchanged)
    "DSH 1.2 \u9644\u52a0\u4fe1\u606f\uff1a\u9010\u6761\u8865\u4e01\u951a\u70b9\u5df2\u56de\u5f52\u9a8c\u8bc1\uff0c\u53ef\u76f4\u63a5\u5e94\u7528\uff1b\u5199\u5165\u524d\u81ea\u52a8\u5907\u4efd\u3002",
    // i18n: escaped host-language matcher (behavior unchanged)
    "runtime/log \u672a\u627e\u5230",
    // i18n: escaped host-language matcher (behavior unchanged)
    "runtime/bin \u65e0\u6cd5\u8bfb\u53d6 (EIO) (\u9644\u52a0\u4fe1\u606f)",
  ]) {
    assert.equal(display(raw), raw);
  }
});

test("combined runtime diagnostics retain both directories and OS codes", () => {
  // i18n: escaped host-language matcher (behavior unchanged)
  const raw =
    layout +
    " runtime/bin \u672a\u627e\u5230 runtime/cli/bin \u65e0\u6cd5\u8bfb\u53d6 (EACCES)";
  const expected =
    en["diagnostic.unpacked"] +
    " " +
    fill(en["diagnostic.notFound"], { dir: "runtime/bin" }) +
    " " +
    fill(en["diagnostic.read"], { dir: "runtime/cli/bin", code: "EACCES" });
  bind(en);
  assert.equal(display(raw), expected);
  bind(zh);
  assert.equal(display(raw), expected);
});

test("nested CLI reasons and version labels are translated only where applicable", () => {
  bind(en);
  const cli = (reason) =>
    // i18n: escaped host-language matcher (behavior unchanged)
    "DSH 0.3.0-rc.4 \u7684 Web CLI \u7248\u672c\u672a\u6838\u5b9e\uff08" +
    reason +
    // i18n: escaped host-language matcher (behavior unchanged)
    "\uff09\u3002\u8bf7\u6838\u5bf9\u5f53\u524d\u542f\u52a8\u76ee\u5f55\u7684 @deepseek-ai/dsh \u5305\u3002";
  // i18n: escaped host-language matcher (behavior unchanged)
  assert.match(
    display(cli("\u5305\u540d\u4e0d\u5339\u914d")),
    /Package name mismatch/,
  );
  assert.ok(display(cli(changed)).includes(changed));
  const message =
    // i18n: escaped host-language matcher (behavior unchanged)
    "\u5df2\u5b9a\u4f4d\u5f52\u6863\u4e2d\u7684\u5bbf\u4e3b\uff1b\u7ec4\u4ef6\u7248\u672c\uff1aagent-loop \u7f3a\u5931/\u672a\u77e5\uff0csystem-prompt 1.0.0\u3002\u5c1a\u672a\u89e3\u5305\uff0c\u4e0d\u80fd\u76f4\u63a5\u5199\u5f52\u6863\uff1b\u5b89\u88c5\u63d2\u4ef6\u4e0d\u4ee3\u8868\u5bbf\u4e3b\u6539\u52a8\u5df2\u751f\u6548\u3002";
  assert.match(
    display(message),
    /agent-loop missing or unknown and system-prompt 1\.0\.0/,
  );
});

test("network failure in the status notice has one sentence terminator", () => {
  bind(en);
  const notice = translate("page.error", {
    // i18n: escaped host-language matcher (behavior unchanged)
    error:
      "\u8fde\u4e0d\u4e0a\u63a5\u53e3\uff0c\u8bf7\u786e\u8ba4 dsh \u8fd8\u5728\u8dd1\u540e Ctrl+F5",
  });
  assert.match(notice, /press Ctrl\+F5\. Host/);
});

test("every legacy Chinese and current English backend template maps to English", () => {
  const values = {
    dir: "runtime/cli/bin",
    code: "EACCES",
    version: "0.3.0-rc.4",
    family: "bundled-host",
    agent: "1.2.3",
    prompt: "2.0.0",
    cli: "1.0.2",
    reason: "ENOENT",
    detail: "EPERM {code} $1",
    path,
    modes: "off|fallback|observe",
  };
  bind(en);
  for (const key of keys(en)) {
    const legacy = hostZhDiagnostics[key];
    assert.ok(legacy, `legacy template missing for ${key}`);
    assert.equal(
      display(fill(legacy, values)),
      fill(en[key], values),
      `legacy ${key}`,
    );
    const current = forkEnDiagnostics[key] || [];
    assert.ok(current.length > 0, `current template missing for ${key}`);
    for (const template of current)
      assert.equal(
        display(fill(template, values)),
        fill(en[key], values),
        `current ${key}`,
      );
  }
  for (const key of [
    ...Object.keys(hostZhDiagnostics),
    ...Object.keys(forkEnDiagnostics),
  ])
    assert.ok(Object.hasOwn(en, key), key);
});

test("status notice does not double punctuation after canonical diagnostics", () => {
  bind(en);
  const notice = translate("page.error", { error: "invalid session id" });
  assert.match(
    notice,
    /Could not read status\. Invalid session ID\. Host and patch status are unknown\./,
  );
  assert.ok(!notice.includes(".."));
});

test("restart manual-quit fallback has an English label", () => {
  assert.equal(en["restart.manualQuit"], zh["restart.manualQuit"]);
  assert.match(en["restart.manualQuit"], /DSH/);
  bind(en);
  assert.equal(translate("restart.manualQuit"), en["restart.manualQuit"]);
});
