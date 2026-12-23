// Generated from src/ by npm run build. Do not edit.
// Derived UI: YuJunZhiXue/dsh-purge (MIT), see LICENSE.
(()=>{const __PURGE_MODULE_URL__ = typeof document !== 'undefined' ? document.currentScript?.src : undefined;
window.__ModuleLoader__.load({id:"dsh-purge-panel",factory:(require)=>{
var module={exports:{}};var exports=module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/entry.js
var entry_exports = {};
__export(entry_exports, {
  PanelOverlays: () => PanelOverlays,
  PurgeIcon: () => PurgeIcon,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(entry_exports);

// src/shared/runtime-error.js
function runtimeRepairDetails(report) {
  if (!report || report.ok !== false || report.notApplicable === true)
    return [];
  const text = (value) => typeof value === "string" ? value.replace(/[\r\n\t]+/g, " ").slice(0, 1200) : "";
  const details = [];
  const add = (label, value) => {
    const safe = text(value);
    if (safe) details.push(`${label}: ${safe}`);
  };
  add("runtime", report.reason);
  add("runtime error", report.error);
  add("runtime code", report.code);
  const link = report.symlink;
  if (link?.ok === false) {
    add("runtime link", link.reason);
    add("link error", link.error);
    add("link code", link.code);
    add("backup", link.backup);
    add("retained candidate", link.failedLink);
    if (link.rollback?.ok === false) {
      details.push("rollback: failed");
      add("rollback error", link.rollback.error);
    } else if (link.rollback?.ok === true) {
      details.push(
        link.rollback.restored === "cli" ? "rollback: original CLI restored" : "rollback: original link restored"
      );
    }
  }
  for (const shim of (Array.isArray(report.shims) ? report.shims : []).slice(
    0,
    8
  )) {
    if (!["read_error", "write_error"].includes(shim?.status)) continue;
    add("launcher", shim.path);
    add("launcher status", shim.status);
    add("launcher error", shim.error);
  }
  return details;
}

// src/api/client.js
function clientGuessSurface() {
  try {
    if (typeof navigator !== "undefined" && /electron/i.test(navigator.userAgent || ""))
      return "desktop";
    if (typeof location !== "undefined") {
      const port = String(location.port || "");
      if (port === "43120") return "desktop";
      const host3 = String(location.hostname || "");
      if (host3 && host3 !== "127.0.0.1" && host3 !== "localhost" && /dsh desktop/i.test(String(location.href || "")))
        return "desktop";
    }
  } catch {
  }
  return "";
}
function hostSurfaceOf(s) {
  return s && s.surface || clientGuessSurface() || "web";
}
function hostText(t, key, surface) {
  if (surface && surface !== "web") {
    const specific = key + "." + surface;
    const hit = t(specific);
    if (hit && hit !== specific) return hit;
  }
  return t(key);
}
function apiUrl(p, context = {}) {
  try {
    const loc = context.href || window.location.href || window.location.origin + "/";
    const page = new URL(loc);
    const module2 = new URL(
      context.moduleUrl || typeof __PURGE_MODULE_URL__ !== "undefined" && __PURGE_MODULE_URL__ || page.href,
      page
    );
    let base;
    const marker = module2.pathname.indexOf("/plugins/");
    if (module2.origin === page.origin && marker >= 0) {
      base = new URL(module2.pathname.slice(0, marker + 1), page);
    } else {
      const declared = context.baseURI || typeof document !== "undefined" && document.baseURI;
      const candidate = declared && new URL(declared, page);
      base = candidate && candidate.origin === page.origin ? candidate : page;
      base = new URL(base.href);
      if (!base.pathname.endsWith("/")) base.pathname += "/";
    }
    base.search = "";
    base.hash = "";
    if (typeof p !== "string" || !p.startsWith("/") || p.startsWith("//"))
      return p;
    return new URL(p.slice(1), base).toString();
  } catch {
    return p;
  }
}
function apiTimeoutMs(p, init) {
  const path2 = String(p || "");
  const method = String(init && init.method || "GET").toUpperCase();
  if (path2.indexOf("/dsh-purge/community") !== -1)
    return method === "POST" ? 6e5 : 2e4;
  if (path2.indexOf("/dsh-purge/update") !== -1)
    return method === "POST" ? 18e4 : 45e3;
  if (path2.indexOf("/dsh-purge/uninstall") !== -1) return 9e4;
  if (path2.indexOf("/dsh-purge/skill") !== -1)
    return method === "POST" ? 12e4 : 2e4;
  if (path2.includes("/dsh-purge/presets") && method === "POST") return 12e4;
  if (path2.indexOf("/dsh-purge/status") !== -1) return 6e4;
  if (path2.indexOf("/dsh-purge/apply") !== -1) return 24e4;
  if (path2.indexOf("/dsh-purge/revert") !== -1 || path2.indexOf("/dsh-purge/pause") !== -1)
    return 12e4;
  if (path2.indexOf("/dsh-purge/restart") !== -1) return 6e4;
  return 2e4;
}
function isAbortError(e) {
  const msg = String(e && e.message || e || "");
  return e && e.name === "AbortError" || /aborted|abort/i.test(msg);
}
function apiError(message, status) {
  return Object.assign(new Error(message), { status });
}
var pendingStatus = null;
function apiJson(p, init) {
  const method = String(init?.method || "GET").toUpperCase();
  if (method !== "GET") pendingStatus = null;
  if (p !== "/dsh-purge/status" || init) return requestJson(p, init);
  if (pendingStatus) return pendingStatus;
  const request = requestJson(p, init);
  pendingStatus = request;
  const clear = () => {
    if (pendingStatus === request) pendingStatus = null;
  };
  request.then(clear, clear);
  return request;
}
function unavailableStatus(error) {
  return {
    ok: false,
    error: String(error?.message || error || "bad response")
  };
}
async function requestJson(p, init) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), apiTimeoutMs(p, init));
  try {
    const r = await fetch(
      apiUrl(p),
      Object.assign(
        { cache: "no-store", credentials: "same-origin", signal: ctrl.signal },
        init || {}
      )
    );
    const text = await r.text();
    let data;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw apiError(r.status + " non-json: " + text.slice(0, 120), r.status);
    }
    if (!r.ok) {
      const runtimeDetails = runtimeRepairDetails(data?.cli_repair);
      const message = data && (data.error || data.message) || r.status + " " + r.statusText;
      throw Object.assign(
        apiError([message, ...runtimeDetails].join("\n"), r.status),
        {
          runtimeDetails,
          needPrompt: responseNeedsPrompt(data),
          hostBusy: data?.code === "host_busy"
        }
      );
    }
    return data;
  } catch (e) {
    if (isAbortError(e)) throw new Error("timeout");
    const msg = String(e && e.message || e || "");
    if (!e?.status && /failed to fetch|networkerror|load failed/i.test(msg)) {
      throw new Error(
        "Cannot reach the endpoint; make sure DSH is still running, then press Ctrl+F5"
      );
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}
function promptBoxEmpty(text) {
  return !String(text || "").trim();
}
function responseNeedsPrompt(d) {
  return Boolean(d && (d.needPrompt || d.injectSource === "none"));
}
function warnNeedPrompt(d, tr) {
  if (!responseNeedsPrompt(d)) return false;
  window.alert(tr("need.prompt"));
  return true;
}
async function bothInjectEmpty(overrideText, defaultText) {
  if (!promptBoxEmpty(overrideText)) return false;
  if (!promptBoxEmpty(defaultText)) return false;
  return true;
}
function rulesApi(op, extra) {
  return apiJson("/dsh-purge/rules", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Object.assign({ op }, extra || {}))
  });
}
function skillsRouteMissing(e) {
  return e?.status === 404 || e?.status === 405;
}
function skillsApi(op, extra) {
  const init = {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Object.assign({ op }, extra || {}))
  };
  return apiJson("/dsh-purge/skills", init).catch((e) => {
    if (!skillsRouteMissing(e)) throw e;
    return apiJson("/dsh-purge/skill", init);
  });
}

// src/shared/react.js
var import_react = __toESM(require("react"), 1);
var h = import_react.default.createElement;
var { useState, useEffect, useCallback, useRef, Component } = import_react.default;

// src/styles/base.css
var base_default = '.dshpp-root {\n  --dshpp-display:\n    "Songti SC", "Noto Serif SC", "Iowan Old Style", Palatino,\n    "Palatino Linotype", Georgia, serif;\n  --dshpp-sans:\n    "Yu Gothic UI", "Hiragino Sans GB", "Source Han Sans SC", system-ui,\n    sans-serif;\n  --dshpp-mono: "Cascadia Mono", "Sarasa Mono SC", ui-monospace, monospace;\n  --dshpp-ease: cubic-bezier(0.16, 1, 0.3, 1);\n  max-width: 920px;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n  padding: 16px;\n  border-radius: 12px;\n  background: var(--dshpp-bg);\n  color: var(--dshpp-ink);\n  font-family: var(--dshpp-sans);\n}\n.dshpp-root {\n  --dshpp-bg: transparent;\n  --dshpp-paper: color-mix(\n    in srgb,\n    var(--dsw-alias-bg-layer-1, #f6f4ef) 74%,\n    transparent\n  );\n  --dshpp-ink: var(--dsw-alias-label-primary, #1a1916);\n  --dshpp-mute: color-mix(\n    in srgb,\n    var(--dsw-alias-label-primary, #1a1916) 74%,\n    var(--dsw-alias-label-secondary, #5c564c)\n  );\n  --dshpp-line: color-mix(\n    in srgb,\n    var(--dsw-alias-border-l1, #c8c2b6) 78%,\n    transparent\n  );\n  --dshpp-fill: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6d8f78) 14%,\n    transparent\n  );\n  --dshpp-accent: var(--dsw-alias-brand-primary, #3f6b52);\n  --dshpp-accent-soft: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6d8f78) 18%,\n    transparent\n  );\n  --dshpp-ok: #1f7a45;\n  --dshpp-warn: #8a5a12;\n  --dshpp-bad: #9a3434;\n}\n.dshpp-root[data-theme="white"] {\n  color-scheme: light;\n}\n.dshpp-root[data-theme="dusk"] {\n  color-scheme: dark;\n  --dshpp-ok: #8fd0a8;\n  --dshpp-warn: #e4c48a;\n  --dshpp-bad: #f0b4b4;\n}\n.dshpp-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 8px;\n}\n.dshpp-switch {\n  display: inline-flex;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 999px;\n  overflow: hidden;\n  background: var(--dshpp-paper);\n}\n.dshpp-switch button {\n  appearance: none;\n  border: 0;\n  background: transparent;\n  color: var(--dshpp-mute);\n  font: 12px/1 var(--dshpp-sans);\n  padding: 6px 14px;\n  cursor: pointer;\n}\n.dshpp-switch button.is-on {\n  background: var(--dshpp-accent-soft);\n  color: var(--dshpp-ink);\n}\n.dshpp-switch button:focus-visible {\n  outline: 2px solid var(--dshpp-accent);\n  outline-offset: -2px;\n}\n.dshpp-panel {\n  border: 1px solid var(--dshpp-line);\n  background: var(--dshpp-paper);\n  border-radius: 10px;\n  padding: 18px 18px 16px;\n}\n.dshpp-kicker {\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  letter-spacing: 0.14em;\n  text-transform: uppercase;\n  color: var(--dshpp-mute);\n  margin: 0 0 4px;\n}\n.dshpp-title {\n  font-family: var(--dshpp-display);\n  font-size: 20px;\n  font-weight: 500;\n  letter-spacing: 0.02em;\n  line-height: 1.3;\n  margin: 0;\n  color: var(--dshpp-ink);\n}\n.dshpp-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  margin-bottom: 14px;\n  flex-wrap: wrap;\n}\n.dshpp-sub {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  margin: 20px 0 10px;\n}\n.dshpp-sub h4 {\n  margin: 0;\n  font-family: var(--dshpp-display);\n  font-size: 15px;\n  font-weight: 500;\n}\n.dshpp-metrics {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 8px;\n  margin-bottom: 14px;\n}\n.dshpp-metric {\n  border: 1px solid var(--dshpp-line);\n  background: var(--dshpp-bg);\n  padding: 12px;\n  min-height: 68px;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  border-radius: 8px;\n}\n.dshpp-metric b {\n  font-family: var(--dshpp-display);\n  font-size: 18px;\n  font-weight: 500;\n  line-height: 1.2;\n}\n.dshpp-metric span {\n  font-size: 11px;\n  color: var(--dshpp-mute);\n}\n.dshpp-bar {\n  height: 3px;\n  border-radius: 99px;\n  background: var(--dshpp-line);\n  overflow: hidden;\n  margin: 8px 0 14px;\n}\n.dshpp-bar > i {\n  display: block;\n  height: 100%;\n  background: var(--dshpp-accent);\n  width: 0;\n  transition: width 0.4s var(--dshpp-ease);\n}\n.dshpp-group {\n  border: 1px solid var(--dshpp-line);\n  margin: 0 0 8px;\n  background: var(--dshpp-bg);\n  border-radius: 8px;\n  overflow: hidden;\n}\n.dshpp-group-h {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 9px 12px;\n  border: 0;\n  background: transparent;\n  color: inherit;\n  cursor: pointer;\n  font: inherit;\n  text-align: left;\n}\n.dshpp-group-h:hover {\n  background: var(--dshpp-fill);\n}\n.dshpp-group-h:focus-visible {\n  outline: 2px solid var(--dshpp-accent);\n  outline-offset: -2px;\n}\n.dshpp-group-h strong {\n  font-family: var(--dshpp-display);\n  font-size: 14px;\n  font-weight: 500;\n}\n.dshpp-group-h em {\n  font-style: normal;\n  font-size: 12px;\n  color: var(--dshpp-mute);\n  flex: 1;\n}\n.dshpp-count {\n  font-family: var(--dshpp-mono);\n  font-size: 12px;\n  color: var(--dshpp-mute);\n}\n.dshpp-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-size: 12.5px;\n}\n.dshpp-table th {\n  text-align: left;\n  font-weight: 500;\n  font-size: 11px;\n  letter-spacing: 0.06em;\n  color: var(--dshpp-mute);\n  padding: 7px 12px;\n  border-bottom: 1px solid var(--dshpp-line);\n}\n.dshpp-table td {\n  padding: 8px 12px;\n  border-bottom: 1px solid var(--dshpp-line);\n  vertical-align: middle;\n}\n.dshpp-table tr:last-child td {\n  border-bottom: 0;\n}\n.dshpp-table tr.is-on td {\n  background: var(--dshpp-accent-soft);\n}\n.dshpp-id {\n  font-family: var(--dshpp-mono);\n  opacity: 0.75;\n  width: 42px;\n}\n.dshpp-actions {\n  text-align: right;\n  white-space: nowrap;\n}\n.dshpp-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n.dshpp-row + .dshpp-row {\n  margin-top: 10px;\n}\n.dshpp-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  padding: 2px 8px;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 99px;\n  line-height: 1.6;\n  background: var(--dshpp-bg);\n}\n.dshpp-pill::before {\n  content: "";\n  width: 6px;\n  height: 6px;\n  border-radius: 50%;\n  background: currentColor;\n}\n.dshpp-pill.is-ok {\n  color: var(--dshpp-ok);\n  border-color: color-mix(in srgb, var(--dshpp-ok) 30%, var(--dshpp-line));\n}\n.dshpp-pill.is-wait {\n  color: var(--dshpp-warn);\n  border-color: color-mix(in srgb, var(--dshpp-warn) 30%, var(--dshpp-line));\n}\n.dshpp-pill.is-miss {\n  color: var(--dshpp-mute);\n}\n.dshpp-pill.is-bad {\n  color: var(--dshpp-bad);\n}\n.dshpp-btn {\n  appearance: none;\n  font-family: var(--dshpp-sans);\n  font-size: 13px;\n  font-weight: 500;\n  min-height: 34px;\n  padding: 0 14px;\n  border-radius: 8px;\n  border: 1px solid transparent;\n  cursor: pointer;\n  transition:\n    background 0.15s var(--dshpp-ease),\n    opacity 0.15s var(--dshpp-ease);\n}\n.dshpp-btn:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n.dshpp-btn:focus-visible {\n  outline: 2px solid var(--dshpp-accent);\n  outline-offset: 2px;\n}\n.dshpp-btn-primary {\n  background: var(--dshpp-accent-soft);\n  color: var(--dshpp-ink);\n  border-color: color-mix(in srgb, var(--dshpp-accent) 35%, var(--dshpp-line));\n}\n.dshpp-btn-primary:hover:not(:disabled) {\n  background: color-mix(in srgb, var(--dshpp-accent) 22%, var(--dshpp-bg));\n}\n.dshpp-btn-ghost {\n  background: transparent;\n  color: var(--dshpp-ink);\n  border-color: var(--dshpp-line);\n}\n.dshpp-btn-danger {\n  background: transparent;\n  color: var(--dshpp-bad);\n  border-color: color-mix(in srgb, var(--dshpp-bad) 40%, var(--dshpp-line));\n}\n.dshpp-btn-solid-danger {\n  background: color-mix(in srgb, var(--dshpp-bad) 16%, var(--dshpp-bg));\n  color: var(--dshpp-bad);\n  border-color: color-mix(in srgb, var(--dshpp-bad) 30%, var(--dshpp-line));\n}\n.dshpp-btn-tiny {\n  min-height: 28px;\n  padding: 0 10px;\n  font-size: 12px;\n}\n.dshpp-field,\n.dshpp-area {\n  width: 100%;\n  box-sizing: border-box;\n  font: 13px/1.55 var(--dshpp-mono);\n  padding: 8px 10px;\n  background: var(--dshpp-bg);\n  color: var(--dshpp-ink);\n  border: 1px solid var(--dshpp-line);\n  border-radius: 8px;\n}\n.dshpp-field {\n  width: auto;\n  min-width: 140px;\n}\n.dshpp-cr-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  margin: 8px 0 0;\n  font-size: 13px;\n}\n.dshpp-cr-row label {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  color: var(--dshpp-ink);\n}\n.dshpp-cr-num {\n  width: 64px;\n  min-width: 64px;\n  height: 28px;\n  padding: 0 8px;\n}\n.dshpp-cr-text {\n  width: 120px;\n  min-width: 88px;\n  height: 28px;\n  padding: 0 8px;\n}\n.dshpp-ver {\n  width: 100%;\n  min-width: 0;\n  max-width: none;\n  height: 32px;\n  padding: 0 10px;\n  font-size: 12px;\n}\n.dshpp-rel {\n  margin: 0 0 14px;\n}\n.dshpp-now {\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin: 0 0 4px;\n}\n.dshpp-now-label {\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  color: var(--dshpp-mute);\n}\n.dshpp-now-ver {\n  font-family: var(--dshpp-display);\n  font-size: 20px;\n  font-weight: 500;\n  letter-spacing: 0.01em;\n}\n.dshpp-now-mark {\n  display: inline-flex;\n  align-items: center;\n  margin-left: 6px;\n  padding: 1px 7px;\n  border-radius: 99px;\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  font-style: normal;\n  font-weight: 500;\n  line-height: 1.5;\n  color: var(--dshpp-ok);\n  border: 1px solid color-mix(in srgb, var(--dshpp-ok) 38%, var(--dshpp-line));\n  background: color-mix(in srgb, var(--dshpp-ok) 14%, var(--dshpp-bg));\n}\n.dshpp-editions {\n  display: flex;\n  flex-direction: column;\n  margin: 10px 0 0;\n  border-top: 1px solid var(--dshpp-line);\n}\n.dshpp-edition {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr) auto;\n  align-items: center;\n  gap: 10px;\n  padding: 10px 0;\n  border-bottom: 1px solid var(--dshpp-line);\n}\n.dshpp-edition-name {\n  display: inline-flex;\n  align-items: center;\n  gap: 0;\n  font-family: var(--dshpp-display);\n  font-size: 15px;\n  font-weight: 500;\n  white-space: nowrap;\n}\n.dshpp-edition.is-on .dshpp-edition-name {\n  color: var(--dshpp-ink);\n}\n.dshpp-edition:not(.is-on) .dshpp-edition-name {\n  color: var(--dshpp-mute);\n}\n.dshpp-edition .dshpp-btn {\n  min-width: 118px;\n}\n.dshpp-rel .dshpp-notice {\n  display: block;\n  margin-top: 8px;\n  min-height: 16px;\n}\n@media (max-width: 560px) {\n  .dshpp-edition {\n    grid-template-columns: 1fr auto;\n    grid-template-areas: "name btn" "sel sel";\n  }\n  .dshpp-edition-name {\n    grid-area: name;\n  }\n  .dshpp-edition .dshpp-ver {\n    grid-area: sel;\n  }\n  .dshpp-edition .dshpp-btn {\n    grid-area: btn;\n  }\n}\n.dshpp-area {\n  min-height: 220px;\n  resize: vertical;\n}\n.dshpp-field:focus,\n.dshpp-area:focus {\n  outline: none;\n  border-color: var(--dshpp-accent);\n  box-shadow: 0 0 0 3px var(--dshpp-accent-soft);\n}\n.dshpp-field:disabled,\n.dshpp-area:disabled {\n  opacity: 0.5;\n}\n.dshpp-ask {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  margin-top: 10px;\n  padding: 10px 12px;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 8px;\n  background: var(--dshpp-bg);\n  font-size: 13px;\n}\n.dshpp-modal-bg {\n  position: fixed;\n  inset: 0;\n  z-index: 80;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n  background: color-mix(in srgb, var(--dshpp-ink) 28%, transparent);\n}\n.dshpp-modal {\n  width: min(420px, 100%);\n  background: var(--dshpp-paper);\n  color: var(--dshpp-ink);\n  border: 1px solid var(--dshpp-line);\n  border-radius: 12px;\n  padding: 20px 20px 16px;\n  box-shadow: 0 16px 40px color-mix(in srgb, var(--dshpp-ink) 18%, transparent);\n}\n.dshpp-modal h4 {\n  margin: 0 0 8px;\n  font-family: var(--dshpp-display);\n  font-size: 18px;\n  font-weight: 500;\n}\n.dshpp-modal p {\n  margin: 0 0 16px;\n  font-size: 13.5px;\n  line-height: 1.55;\n}\n.dshpp-modal-ops {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n}\n.dshpp-restart-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 12000;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 24px;\n  background: rgba(0, 0, 0, 0.62);\n  font-family:\n    "Yu Gothic UI", "Hiragino Sans GB", "Source Han Sans SC",\n    "Microsoft YaHei UI", system-ui, sans-serif;\n}\n.dshpp-restart-card {\n  width: min(420px, 100%);\n  box-sizing: border-box;\n  padding: 22px 22px 18px;\n  border-radius: 14px;\n  background: var(--dsw-alias-bg-layer-1, #fffcf7);\n  color: var(--dsw-alias-label-primary, #16140f);\n  border: 1px solid var(--dsw-alias-border-l1, #c9c3b6);\n  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);\n}\n.dshpp-restart-card h4 {\n  margin: 0 0 10px;\n  font-family: inherit;\n  font-size: 20px;\n  font-weight: 650;\n  line-height: 1.35;\n  color: inherit;\n}\n.dshpp-restart-card p {\n  margin: 0 0 18px;\n  font-size: 16px;\n  font-weight: 500;\n  line-height: 1.65;\n  color: inherit;\n}\n.dshpp-restart-card .dshpp-modal-ops {\n  display: flex;\n  justify-content: flex-end;\n  gap: 10px;\n}\n.dshpp-restart-card .dshpp-btn {\n  min-height: 38px;\n  padding: 0 16px;\n  font-size: 15px;\n  font-weight: 650;\n  color: var(--dsw-alias-label-primary, #16140f);\n  background: var(--dsw-alias-bg-layer-2, #fff);\n  border: 1px solid var(--dsw-alias-border-l1, #c9c3b6);\n}\n.dshpp-restart-card .dshpp-btn-primary,\n.dshpp-restart-card .dshpp-btn-primary:hover:not(:disabled) {\n  color: #fff;\n  background: #2f6b4f;\n  border-color: #2f6b4f;\n}\nbody[data-ds-dark-theme] .dshpp-restart-card,\n.dshpp-restart-mask[data-theme="dusk"] .dshpp-restart-card {\n  background: #1c1e24;\n  color: #f4f1ea;\n  border-color: #5a5e68;\n}\nbody[data-ds-dark-theme] .dshpp-restart-card .dshpp-btn,\n.dshpp-restart-mask[data-theme="dusk"] .dshpp-restart-card .dshpp-btn {\n  color: #f4f1ea;\n  background: #2a2d34;\n  border-color: #5a5e68;\n}\nbody[data-ds-dark-theme] .dshpp-restart-card .dshpp-btn-primary,\nbody[data-ds-dark-theme]\n  .dshpp-restart-card\n  .dshpp-btn-primary:hover:not(:disabled),\n.dshpp-restart-mask[data-theme="dusk"] .dshpp-restart-card .dshpp-btn-primary,\n.dshpp-restart-mask[data-theme="dusk"]\n  .dshpp-restart-card\n  .dshpp-btn-primary:hover:not(:disabled) {\n  color: #fff;\n  background: #3d8f68;\n  border-color: #3d8f68;\n}\n.dshpp-notice {\n  font-size: 12.5px;\n  line-height: 1.4;\n}\n.dshpp-notice.is-ok {\n  color: var(--dshpp-ok);\n}\n.dshpp-notice.is-bad {\n  color: var(--dshpp-bad);\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.dshpp-skel {\n  height: 12px;\n  border-radius: 6px;\n  background: linear-gradient(\n    90deg,\n    var(--dshpp-fill),\n    var(--dshpp-line),\n    var(--dshpp-fill)\n  );\n  background-size: 200% 100%;\n  animation: dshpp-pulse 1.2s ease-in-out infinite;\n}\n.dshpp-active {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding: 10px 12px;\n  margin-bottom: 12px;\n  border: 1px solid var(--dshpp-line);\n  background: var(--dshpp-bg);\n  border-radius: 8px;\n}\n.dshpp-active b {\n  font-family: var(--dshpp-display);\n  font-weight: 500;\n}\n.dshpp-empty {\n  padding: 28px 12px;\n  font-size: 13px;\n  color: var(--dshpp-mute);\n  text-align: center;\n}\n.dshpp-split {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n.dshpp-rulelist {\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 8px;\n  background: var(--dshpp-bg);\n  overflow: hidden;\n}\n.dshpp-rulebody {\n  max-height: 240px;\n  overflow: auto;\n}\n.dshpp-ruleitem {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  padding: 10px 12px;\n  border: 0;\n  border-bottom: 1px solid var(--dshpp-line);\n  background: transparent;\n  color: inherit;\n  font: inherit;\n  text-align: left;\n  cursor: pointer;\n}\n.dshpp-ruleitem:hover {\n  background: var(--dshpp-fill);\n}\n.dshpp-ruleitem.is-edit {\n  background: var(--dshpp-accent-soft);\n}\n.dshpp-rule-main {\n  flex: 1;\n  min-width: 0;\n}\n.dshpp-rule-name {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  font-family: var(--dshpp-display);\n  font-size: 14px;\n  line-height: 1.35;\n}\n.dshpp-rule-meta {\n  display: block;\n  margin-top: 3px;\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  color: var(--dshpp-mute);\n}\n.dshpp-rule-ops {\n  display: flex;\n  flex-direction: row;\n  align-items: center;\n  gap: 6px;\n  flex-shrink: 0;\n}\n.dshpp-create {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 10px 12px;\n  border-top: 1px solid var(--dshpp-line);\n  background: var(--dshpp-paper);\n}\n.dshpp-create-row {\n  display: flex;\n  gap: 6px;\n  align-items: center;\n}\n.dshpp-create .dshpp-field {\n  flex: 1;\n  min-width: 0;\n  width: auto;\n}\n.dshpp-editor {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-width: 0;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 8px;\n  background: var(--dshpp-bg);\n  padding: 12px;\n  min-height: 320px;\n}\n.dshpp-editor .dshpp-area {\n  flex: 1;\n  min-height: 240px;\n}\n.dshpp-editor-empty {\n  flex: 1;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--dshpp-mute);\n  font-size: 13px;\n  min-height: 160px;\n}\n.dshpp-block {\n  padding: 14px 0;\n  border-top: 1px solid var(--dshpp-line);\n}\n.dshpp-block-head {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  margin: 0 0 8px;\n}\n.dshpp-block-head h4 {\n  margin: 0;\n  font-family: var(--dshpp-display);\n  font-size: 14px;\n  font-weight: 500;\n  flex: 1;\n  color: var(--dshpp-ink);\n}\n.dshpp-block-hint {\n  margin: 8px 0 0;\n  font-size: 12px;\n  line-height: 1.55;\n  color: var(--dshpp-mute);\n}\n.dshpp-policy-row {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n}\n.dshpp-policy-row > label {\n  font-size: 12px;\n  color: var(--dshpp-mute);\n  flex: 0 0 auto;\n}\n.dshpp-cwd-path {\n  margin: 0 0 8px;\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  color: var(--dshpp-mute);\n  word-break: break-all;\n  line-height: 1.5;\n}\n.dshpp-cwd-list {\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 8px;\n  background: var(--dshpp-bg);\n  overflow: hidden;\n}\n.dshpp-cwd-item {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 10px 12px;\n  border-bottom: 1px solid var(--dshpp-line);\n  cursor: pointer;\n  margin: 0;\n}\n.dshpp-cwd-item:last-child {\n  border-bottom: 0;\n}\n.dshpp-cwd-item:hover {\n  background: var(--dshpp-fill);\n}\n.dshpp-cwd-item.is-on {\n  background: var(--dshpp-accent-soft);\n}\n.dshpp-cwd-item input {\n  margin: 3px 0 0;\n  flex: 0 0 auto;\n}\n.dshpp-cwd-main {\n  flex: 1;\n  min-width: 0;\n}\n.dshpp-cwd-name {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  font-family: var(--dshpp-display);\n  font-size: 13.5px;\n  line-height: 1.35;\n  color: var(--dshpp-ink);\n}\n.dshpp-cwd-badge {\n  font-family: var(--dshpp-mono);\n  font-size: 10px;\n  letter-spacing: 0.04em;\n  text-transform: uppercase;\n  padding: 1px 7px;\n  border-radius: 99px;\n  border: 1px solid var(--dshpp-line);\n  color: var(--dshpp-mute);\n  line-height: 1.6;\n}\n.dshpp-cwd-size {\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  color: var(--dshpp-mute);\n}\n.dshpp-cwd-sub {\n  margin-top: 3px;\n  font-family: var(--dshpp-mono);\n  font-size: 11px;\n  color: var(--dshpp-mute);\n  word-break: break-all;\n}\n.dshpp-cwd-prev {\n  margin-top: 4px;\n  font-size: 11px;\n  line-height: 1.5;\n  color: var(--dshpp-mute);\n  max-height: 34px;\n  overflow: hidden;\n}\n@keyframes dshpp-pulse {\n  0% {\n    background-position: 200% 0;\n  }\n  100% {\n    background-position: -200% 0;\n  }\n}\n@media (max-width: 640px) {\n  .dshpp-metrics {\n    grid-template-columns: 1fr;\n  }\n  .dshpp-ruleitem {\n    flex-wrap: wrap;\n  }\n  .dshpp-rule-ops {\n    width: 100%;\n    justify-content: flex-end;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .dshpp-btn,\n  .dshpp-bar > i {\n    transition: none;\n  }\n  .dshpp-skel {\n    animation: none;\n  }\n}\nbody:not([data-ds-dark-theme]) .dshpp-auth-modal {\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-bg-layer-1, #fffcf7) 92%,\n    transparent\n  );\n  color: var(--dsw-alias-label-primary, #1a1916);\n  border-color: color-mix(\n    in srgb,\n    var(--dsw-alias-border-l1, #c9c3b6) 80%,\n    transparent\n  );\n  backdrop-filter: blur(18px) saturate(1.3);\n  -webkit-backdrop-filter: blur(18px) saturate(1.3);\n}\nbody:not([data-ds-dark-theme]) .dshpp-auth-legal {\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-bg-layer-2, #f3f0e8) 90%,\n    transparent\n  );\n  color: var(--dsw-alias-label-primary, #1a1916);\n  border-color: color-mix(\n    in srgb,\n    var(--dsw-alias-border-l1, #c9c3b6) 80%,\n    transparent\n  );\n}\nbody:not([data-ds-dark-theme]) .dshpp-auth-warn {\n  background: color-mix(in srgb, #f5e6c8 88%, transparent);\n  color: #6b4a10;\n}\nbody:not([data-ds-dark-theme]) .dshpp-auth-ops button {\n  border-color: var(--dsw-alias-border-l1, #c9c3b6);\n  color: var(--dsw-alias-label-primary, #1a1916);\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-bg-layer-1, #fff) 88%,\n    transparent\n  );\n}\nbody:not([data-ds-dark-theme]) .dshpp-auth-ops button.primary {\n  background: var(--dsw-alias-brand-primary, #3f6b52);\n  border-color: var(--dsw-alias-brand-primary, #3f6b52);\n  color: #fff;\n}\n.dshpp-env-dialog {\n  position: fixed;\n  inset: 0;\n  width: min(480px, calc(100% - 32px));\n  max-height: calc(100% - 32px);\n  margin: auto;\n  border: 0;\n  padding: 0;\n  border-radius: 12px;\n  background: transparent;\n}\n.dshpp-env-dialog::backdrop {\n  background: rgba(0, 0, 0, 0.55);\n}\n.dshpp-env-dialog .dshpp-auth-modal {\n  box-sizing: border-box;\n  width: 100%;\n  overflow: auto;\n}\n.dshpp-auth-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 10100;\n  background: rgba(0, 0, 0, 0.62);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n  pointer-events: auto;\n}\n.dshpp-auth-modal {\n  width: min(680px, 100%);\n  max-height: min(88vh, 820px);\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 16px;\n  border: 1px solid var(--dsw-alias-border-l1, #333);\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-layer-1, #1a1a1a);\n  color: var(--dsw-alias-label-primary, #eee);\n}\n.dshpp-auth-modal h2 {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 600;\n}\n.dshpp-auth-warn {\n  padding: 8px 10px;\n  border-radius: 8px;\n  background: #3a2e18;\n  color: #f0d48a;\n  font-size: 13px;\n}\n.dshpp-auth-legal {\n  overflow: auto;\n  height: 300px;\n  margin: 0;\n  padding: 10px 12px;\n  border: 1px solid var(--dsw-alias-border-l1, #333);\n  border-radius: 8px;\n  background: #121212;\n  font-size: 13px;\n  line-height: 1.55;\n}\n.dshpp-auth-legal h3 {\n  margin: 14px 0 4px;\n  font-size: 13px;\n}\n.dshpp-auth-legal h3:first-child {\n  margin-top: 0;\n}\n.dshpp-auth-legal p {\n  margin: 0 0 8px;\n}\n.dshpp-auth-checks {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  font-size: 13px;\n}\n.dshpp-auth-checks label {\n  display: flex;\n  gap: 8px;\n  align-items: flex-start;\n}\n.dshpp-auth-checks label.locked {\n  opacity: 0.45;\n}\n.dshpp-auth-ops {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n}\n.dshpp-auth-ops button {\n  appearance: none;\n  border: 1px solid var(--dsw-alias-border-l1, #444);\n  background: transparent;\n  color: inherit;\n  border-radius: 8px;\n  padding: 6px 12px;\n  cursor: pointer;\n  font: inherit;\n}\n.dshpp-auth-ops button.primary {\n  background: #2a4033;\n  border-color: #8fbf9a;\n}\n.dshpp-auth-ops button:disabled {\n  opacity: 0.45;\n  cursor: default;\n}\n.dshpp-icon-btn {\n  appearance: none;\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 10px;\n  border: 1px solid\n    color-mix(in srgb, var(--dsw-alias-brand-primary, #6dbf8c) 45%, transparent);\n  border-radius: 8px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, currentColor);\n  cursor: pointer;\n  font: 13px/1 inherit;\n  white-space: nowrap;\n  flex: 0 0 auto;\n}\n.dshpp-icon-btn:hover {\n  border-color: var(--dsw-alias-brand-primary, #6dbf8c);\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6dbf8c) 12%,\n    transparent\n  );\n  color: var(--dsw-alias-label-primary, currentColor);\n}\n.dshpp-icon-btn.on {\n  border-color: var(--dsw-alias-brand-primary, #6dbf8c);\n  color: var(--dsw-alias-brand-primary, #6dbf8c);\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6dbf8c) 16%,\n    transparent\n  );\n  box-shadow: 0 0 0 1px\n    color-mix(in srgb, var(--dsw-alias-brand-primary, #6dbf8c) 28%, transparent);\n}\n.dshpp-hbtn {\n  appearance: none;\n  display: inline-flex;\n  flex: 0 0 auto;\n  align-items: center;\n  gap: 6px;\n  border: 1px solid\n    color-mix(in srgb, var(--dsw-alias-brand-primary, #6dbf8c) 55%, transparent);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary, currentColor);\n  cursor: pointer;\n  font: 12px/1 inherit;\n  padding: 5px 10px;\n  border-radius: 8px;\n  white-space: nowrap;\n}\n.dshpp-hbtn:hover {\n  border-color: var(--dsw-alias-brand-primary, #6dbf8c);\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6dbf8c) 12%,\n    transparent\n  );\n  color: var(--dsw-alias-label-primary, currentColor);\n}\n.dshpp-hbtn.on {\n  border-color: var(--dsw-alias-brand-primary, #6dbf8c);\n  color: var(--dsw-alias-brand-primary, #6dbf8c);\n  background: color-mix(\n    in srgb,\n    var(--dsw-alias-brand-primary, #6dbf8c) 18%,\n    transparent\n  );\n  box-shadow: 0 0 0 1px\n    color-mix(in srgb, var(--dsw-alias-brand-primary, #6dbf8c) 32%, transparent);\n}\n.dshpp-live-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  flex: none;\n  background: var(--dsw-alias-brand-primary, #6dbf8c);\n  box-shadow: 0 0 0 3px\n    color-mix(in srgb, var(--dsw-alias-brand-primary, #6dbf8c) 28%, transparent);\n}\n/* Glass follows the host color. Font weight and backdrop opacity are separate: the shell is translucent, the text sits on a more solid layer. */\n\n/* Keep the historical IDs addressable by sessions. Collapse a healthy alias\n   in Settings only while a usable canonical child is in the same roster. */\nul:has(\n    > li[data-agent-preset-id^="unrestricted-child-"]\n      > button[aria-disabled="false"]\n      [title$=" \xB7 Subtask"]\n  )\n  > li[data-agent-preset-id^="unrestricted-child-"]:has(\n    > button[aria-disabled="false"][aria-pressed="false"]\n      [title*=" \xB7 Subtask (legacy compat \xB7 "][title$=")"]\n  ) {\n  display: none;\n}\n\nbutton[data-purge-collapsed-alias] {\n  display: none !important;\n}\n';

// src/styles/compaction-guard.css
var compaction_guard_default = "/* Compaction guard notice (global shell overlay) and status-page section. */\n.dshpp-cg-notice {\n  position: fixed;\n  top: 12px;\n  left: 50%;\n  transform: translateX(-50%);\n  z-index: 2147482900;\n  width: min(680px, calc(100vw - 24px));\n  box-sizing: border-box;\n  color: var(--dsw-alias-label-primary, #171717);\n  font-family: inherit;\n  font-size: 13px;\n  line-height: 1.55;\n  text-align: left;\n}\n.dshpp-cg-notice .dshpp-cg-card {\n  max-height: 82vh;\n  overflow: auto;\n  padding: 14px 16px;\n  border: 1px solid\n    color-mix(in srgb, var(--dshpp-warn, #8a5a12) 45%, var(--dshpp-line, #ddd));\n  border-radius: 12px;\n  background: var(--dsw-alias-bg-layer-1, #fff);\n  box-shadow: 0 12px 40px rgb(0 0 0 / 22%);\n}\n.dshpp-cg-section {\n  margin-top: 12px;\n}\n.dshpp-cg-section > details {\n  margin-top: 10px;\n}\n.dshpp-cg-diagnostics,\n.dshpp-cg-row {\n  padding: 10px 0;\n}\n.dshpp-cg-row {\n  border-top: 1px solid var(--dshpp-line);\n  margin-top: 8px;\n}\n.dshpp-cg-error {\n  color: var(--dshpp-warn);\n}\n.dshpp-cg-note {\n  color: var(--dshpp-mute);\n  margin: 6px 0;\n  font-size: 13px;\n  overflow-wrap: anywhere;\n}\n";

// src/styles/native.css
var native_default = '.dshpp-native.dshpp-root {\n  --dshpp-display: inherit;\n  --dshpp-sans: inherit;\n  --dshpp-paper: var(--dsw-alias-bg-base, transparent);\n  --dshpp-bg: transparent;\n  --dshpp-line: var(--dsw-alias-border-l1, #ddd);\n  --dshpp-ink: var(--dsw-alias-label-primary, #171717);\n  --dshpp-mute: var(--dsw-alias-label-secondary, #777);\n  --dshpp-accent: var(--dsw-alias-brand-primary, #4775ed);\n  --dshpp-fill: var(--dsw-alias-interactive-bg-hover, #f3f3f3);\n  container: purge-settings / inline-size;\n  font: inherit;\n  font-size: var(--dsh-content-font-size, 14px);\n  width: 100%;\n  height: 100%;\n  min-height: 0;\n  max-width: none;\n  padding: 0;\n  gap: 0;\n  border-radius: 0;\n  overflow: hidden;\n  box-sizing: border-box;\n}\n.dshpp-native * {\n  box-sizing: border-box;\n}\n.dshpp-native [hidden] {\n  display: none !important;\n}\n.dshpp-native-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 20px 20px 12px;\n  gap: 12px;\n  flex: none;\n}\n.dshpp-native-head h2 {\n  font: inherit;\n  font-size: 1.3em;\n  font-weight: 600;\n  margin: 0;\n}\n.dshpp-native-head p {\n  margin: 4px 0 0;\n  font-size: 0.85em;\n  color: var(--dshpp-mute);\n}\n.dshpp-native-badge {\n  font-size: 0.8em;\n  color: var(--dshpp-mute);\n}\n.dshpp-native-nav {\n  display: flex;\n  gap: 4px;\n  padding: 0 16px;\n  border-bottom: 1px solid var(--dshpp-line);\n  flex: none;\n  overflow-x: auto;\n}\n.dshpp-native-nav button {\n  font: inherit;\n  font-size: 0.92em;\n  border: 0;\n  border-bottom: 2px solid transparent;\n  background: none;\n  color: var(--dshpp-mute);\n  padding: 10px 8px;\n  white-space: nowrap;\n  cursor: pointer;\n}\n.dshpp-native-nav button[aria-pressed="true"] {\n  color: var(--dshpp-ink);\n  border-bottom-color: var(--dshpp-accent);\n}\n.dshpp-native-content {\n  min-height: 0;\n  flex: 1;\n  overflow: auto;\n  padding: 16px 20px;\n  scrollbar-gutter: stable;\n  overscroll-behavior: contain;\n}\n.dshpp-native .dshpp-panel {\n  border: 0;\n  border-radius: 0;\n  padding: 0;\n  background: transparent;\n  min-width: 0;\n}\n.dshpp-native\n  :is(\n    h3,\n    h4,\n    .dshpp-title,\n    .dshpp-group-h strong,\n    .dshpp-metric b,\n    .dshpp-now-ver,\n    .dshpp-edition-name\n  ) {\n  font-family: inherit;\n  font-size: 1em;\n  letter-spacing: normal;\n  font-weight: 550;\n}\n.dshpp-native .dshpp-metric b {\n  font-size: 1.12em;\n}\n.dshpp-native .dshpp-head {\n  margin-bottom: 12px;\n}\n.dshpp-native .dshpp-sub {\n  margin-top: 0;\n  flex-wrap: wrap;\n}\n.dshpp-native :is(button, input, select, textarea) {\n  font-family: inherit;\n  box-shadow: none;\n  background-image: none;\n  max-width: 100%;\n}\n.dshpp-native .dshpp-btn {\n  font-size: 0.9em;\n  min-height: 32px;\n  border-radius: 7px;\n  padding: 6px 10px;\n  transform: none;\n  box-shadow: none;\n}\n.dshpp-native .dshpp-btn:hover:not(:disabled) {\n  background: var(--dshpp-fill);\n  box-shadow: none;\n  transform: none;\n}\n.dshpp-native .dshpp-btn-primary {\n  background: var(--dsw-alias-label-primary, #171717);\n  color: var(\n    --dsw-alias-label-primary-inverted,\n    var(--dsw-alias-bg-layer-1, #fff)\n  );\n  border-color: transparent;\n}\n.dshpp-native .dshpp-btn-primary:hover:not(:disabled) {\n  opacity: 0.85;\n  background: var(--dsw-alias-label-primary, #171717);\n}\n.dshpp-native :is(button, input, select, textarea):focus-visible {\n  outline: 2px solid var(--dshpp-accent);\n  outline-offset: 2px;\n  box-shadow: none;\n}\n.dshpp-native .dshpp-area {\n  font-family: inherit;\n  font-size: 0.92em;\n  line-height: 1.6;\n  min-height: 260px;\n  width: 100%;\n  border-radius: 8px;\n  background: transparent;\n  color: inherit;\n}\n.dshpp-native .dshpp-field {\n  font-size: 0.92em;\n  background: transparent;\n  color: inherit;\n}\n.dshpp-native .dshpp-metrics {\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 8px;\n}\n.dshpp-native .dshpp-metric:nth-child(2) {\n  display: none;\n}\n.dshpp-native .dshpp-metric {\n  min-height: 60px;\n  padding: 12px;\n  background: var(--dshpp-fill);\n  border: 0;\n}\n.dshpp-native .dshpp-metric span {\n  font-size: 0.85em;\n}\n.dshpp-native .dshpp-editions {\n  margin: 10px 0;\n  border: 0;\n}\n.dshpp-native summary {\n  cursor: pointer;\n  color: var(--dshpp-mute);\n  padding: 8px 0;\n  font-size: 0.9em;\n}\n.dshpp-native .dshpp-edition {\n  grid-template-columns: 1fr auto;\n  gap: 8px;\n}\n.dshpp-native .dshpp-edition-name {\n  grid-column: 1/-1;\n}\n.dshpp-native .dshpp-edition .dshpp-btn {\n  min-width: 0;\n}\n.dshpp-native .dshpp-table {\n  table-layout: fixed;\n  font-size: 0.83em;\n}\n.dshpp-native .dshpp-table td {\n  word-break: break-word;\n  padding: 8px;\n}\n.dshpp-native .dshpp-table th {\n  padding: 8px;\n}\n.dshpp-native .dshpp-group-h {\n  flex-wrap: wrap;\n  gap: 6px;\n}\n.dshpp-native .dshpp-group-h em {\n  font-size: 0.85em;\n}\n.dshpp-native .dshpp-row {\n  gap: 8px;\n}\n.dshpp-native .dshpp-hint {\n  font-size: 0.85em !important;\n  line-height: 1.6;\n  color: var(--dshpp-mute);\n}\n.dshpp-native .dshpp-more {\n  border-top: 1px solid var(--dshpp-line);\n  padding-top: 20px;\n  margin-top: 24px;\n}\n.dshpp-native .dshpp-more p {\n  font-size: 0.9em;\n  line-height: 1.6;\n  color: var(--dshpp-mute);\n}\n.dshpp-native .dshpp-attribution {\n  margin-top: 32px;\n  font-size: 0.78em !important;\n}\n\n/* Drill Bench: older versions ran in a draggable floating window; it is now embedded in the right sidebar and must size and scroll itself */\n.dshpp-native-drill {\n  width: 100%;\n  min-width: 0;\n  min-height: 72vh;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding-bottom: 24px;\n  box-sizing: border-box;\n}\n.dshpp-native-drill > .rt-dock.rt-embedded {\n  flex: 1 1 auto;\n  min-height: 0;\n  min-width: 0;\n  width: 100%;\n  height: auto;\n  overflow: visible;\n}\n/* The right sidebar is narrow: every internal flex row must wrap, and an input must not squash its siblings to 1ch wide */\n.dshpp-native-drill .rt-dock,\n.dshpp-native-drill .rt-dock * {\n  box-sizing: border-box;\n  min-width: 0;\n  word-break: normal;\n  overflow-wrap: anywhere;\n}\n.dshpp-native-drill .rt-dock input,\n.dshpp-native-drill .rt-dock textarea,\n.dshpp-native-drill .rt-dock select {\n  width: 100%;\n  max-width: 100%;\n}\n\n/* "Update channel" sits on the same row as "Check for updates automatically / every N hours": height, radius and\n   font size line up with the select. The same component mounts both in the plugin settings page (.dshpp-native) and\n   on the left-side Purge full page (.dshpp-page); the root classes differ, so both selectors must be covered. */\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-open {\n  min-height: 32px;\n  padding: 4px 12px;\n  border-radius: 7px;\n  font-size: 0.9em;\n  white-space: nowrap;\n}\n/* The old right-aligned title layout stays for possible external callers, but the main entry moved to the settings row. */\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-head h3 {\n  margin: 0;\n}\n/* Update channel dialog: there is no reliable react-dom portal in the panel, so it uses fixed positioning + a mask */\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 12050;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 20px;\n  background: rgba(0, 0, 0, 0.55);\n  pointer-events: auto;\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-card {\n  width: min(440px, 100%);\n  max-height: min(88vh, 720px);\n  overflow: auto;\n  box-sizing: border-box;\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  padding: 18px;\n  border-radius: 12px;\n  border: 1px solid var(--dshpp-line);\n  background: var(--dsw-alias-bg-layer-1, #fffcf7);\n  color: var(--dshpp-ink);\n  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35);\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-title {\n  margin: 0 0 2px;\n  font-family: inherit;\n  font-size: 1em;\n  font-weight: 600;\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-label {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  font-size: 0.88em;\n  color: var(--dshpp-mute);\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-field {\n  width: 100%;\n  min-width: 0;\n  font-size: 0.92em;\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-check {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 0.88em;\n  color: var(--dshpp-mute);\n}\n:is(.dshpp-native, .dshpp-page) .dshpp-updch-ops {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 4px;\n}\n\n:is(.dshpp-native, .dshpp-page) .dshpp-composer-settings {\n  padding-block: 2px 8px;\n  margin-bottom: 12px;\n  border-bottom: 1px solid var(--dshpp-line);\n}\n.dshpp-composer-settings h3 {\n  margin: 0;\n  font: inherit;\n  font-weight: 600;\n}\n.dshpp-setting-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  min-height: 44px;\n  cursor: pointer;\n}\n.dshpp-setting-row input[role="switch"] {\n  appearance: none;\n  flex: none;\n  box-sizing: border-box;\n  width: 32px;\n  height: 20px;\n  margin: 0 2px;\n  padding: 2px;\n  border: 1px solid var(--dshpp-line);\n  border-radius: 12px;\n  background: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.23));\n  cursor: pointer;\n}\n.dshpp-setting-row input::before {\n  content: "";\n  display: block;\n  width: 14px;\n  height: 14px;\n  border-radius: 50%;\n  background: var(--dsw-alias-label-secondary, #777);\n}\n.dshpp-setting-row input:checked {\n  background: var(--dshpp-accent);\n  border-color: var(--dshpp-accent);\n}\n.dshpp-setting-row input:checked::before {\n  transform: translateX(12px);\n  background: white;\n}\n.dshpp-setting-row input:focus-visible {\n  outline: 2px solid var(--dshpp-accent);\n  outline-offset: 3px;\n}\n.dshpp-setting-row input:disabled {\n  opacity: 0.6;\n}\n@media (forced-colors: active) {\n  .dshpp-setting-row input[role="switch"] {\n    appearance: auto;\n  }\n  .dshpp-setting-row input::before {\n    content: none;\n  }\n}\n@container purge-settings (max-width: 520px) {\n  .dshpp-native-head {\n    padding: 14px 12px 8px;\n  }\n  .dshpp-native-nav {\n    padding-inline: 8px;\n    gap: 0;\n  }\n  .dshpp-native-nav button {\n    flex: 1 0 auto;\n    min-height: 44px;\n  }\n  .dshpp-native-content {\n    padding: 12px;\n    scrollbar-gutter: auto;\n  }\n}\n';

// src/styles/page.css
var page_default = `/* Full-page (left sidebar entry) styles: reuse DSH's own fonts, spacing and theme variables; no custom fonts. */
.dshpp-page {
  --dshpp-line: var(--dsw-alias-border-l1, rgba(127, 127, 127, 0.22));
  --dshpp-line-strong: var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.4));
  --dshpp-fg: var(--dsw-alias-label-primary, currentColor);
  --dshpp-mute: var(
    --dsw-alias-label-secondary,
    color-mix(in srgb, currentColor 62%, transparent)
  );
  --dshpp-bg: var(--dsw-alias-bg-layer-1, transparent);
  --dshpp-bg-2: var(--dsw-alias-bg-layer-2, rgba(127, 127, 127, 0.06));
  --dshpp-accent: var(--dsw-alias-brand-primary, #4d6bfe);
  --dshpp-ok: var(--dsw-alias-state-success-primary, #1f9d55);
  --dshpp-warn: var(--dsw-alias-state-warn-primary, #b7791f);
  --dshpp-bad: var(--dsw-alias-state-error-primary, #d14343);
  box-sizing: border-box;
  container: purge-page / inline-size;
  width: 100%;
  min-width: 0;
  height: 100%;
  min-height: 0;
  overflow: auto;
  padding: 20px clamp(12px, 3%, 32px) 32px;
  color: var(--dshpp-fg);
  font: inherit;
  font-size: var(--dsh-content-font-size, 14px);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
}
.dshpp-page *,
.dshpp-page *::before,
.dshpp-page *::after {
  box-sizing: border-box;
}

.dshpp-page-head {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
.dshpp-page-glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--dshpp-line);
  background: var(--dshpp-bg-2);
  color: var(--dshpp-accent);
  flex: none;
}
.dshpp-page-title {
  min-width: 0;
}
.dshpp-page-title h1 {
  margin: 0;
  font-size: 1.3em;
  font-weight: 600;
  letter-spacing: 0.01em;
}
.dshpp-page-title p {
  margin: 2px 0 0;
  font-size: 0.86em;
  color: var(--dshpp-mute);
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dshpp-page-ver {
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid var(--dshpp-line);
  font-size: 0.92em;
}

/* One-line status strip at the top: no card, matching DSH's subtitle row */
.dshpp-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 18px;
  margin: 0;
  padding: 0 0 12px;
  border-bottom: 1px solid var(--dshpp-line);
  font-size: 0.86em;
  color: var(--dshpp-mute);
}
.dshpp-strip-item {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
}
.dshpp-strip-item b {
  color: var(--dshpp-fg);
  font-weight: 600;
}
.dshpp-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--dshpp-mute);
  flex: none;
}
.dshpp-dot.is-ok {
  background: var(--dshpp-ok);
}
.dshpp-dot.is-warn {
  background: var(--dshpp-warn);
}
.dshpp-dot.is-bad {
  background: var(--dshpp-bad);
}

/* Tabs: underline style, matching the tabs on DSH settings pages */
.dshpp-page-tabs {
  display: flex;
  gap: 2px;
  margin: 10px 0 0;
  border-bottom: 1px solid var(--dshpp-line);
  overflow-x: auto;
  scrollbar-width: none;
}
.dshpp-page-tabs::-webkit-scrollbar {
  display: none;
}
.dshpp-page-tabs button {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--dshpp-mute);
  font: inherit;
  font-size: 1em;
  padding: 10px 12px;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  cursor: pointer;
  white-space: nowrap;
}
.dshpp-page-tabs button:hover {
  color: var(--dshpp-fg);
}
.dshpp-page-tabs button[aria-selected="true"] {
  color: var(--dshpp-fg);
  border-bottom-color: var(--dshpp-accent);
  font-weight: 600;
}

.dshpp-page-body {
  padding-top: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.dshpp-sec {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.dshpp-sec[hidden] {
  display: none;
}

/* Cards: DSH's layer-1 panel */
.dshpp-page .dshpp-card,
.dshpp-page section.dshpp-panel {
  border: 1px solid var(--dshpp-line);
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dshpp-bg);
  padding: 16px 18px;
  margin: 0;
  min-width: 0;
}
.dshpp-page .dshpp-card > h3:first-child,
.dshpp-page section.dshpp-panel > h3:first-child {
  margin: 0 0 12px;
  font-size: 1em;
  font-weight: 600;
}
.dshpp-page .dshpp-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* Field row: label on the left, control on the right; wraps on narrow screens */
.dshpp-page .dshpp-field {
  display: grid;
  grid-template-columns: minmax(120px, 190px) 1fr;
  gap: 8px 14px;
  align-items: center;
}
.dshpp-page .dshpp-field > .dshpp-field-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.92em;
  color: var(--dshpp-fg);
}
.dshpp-page .dshpp-field > .dshpp-field-body {
  min-width: 0;
}
@container purge-page (max-width: 640px) {
  .dshpp-page .dshpp-field {
    grid-template-columns: 1fr;
  }
}

.dshpp-page .dshpp-muted,
.dshpp-page .dshpp-hint {
  color: var(--dshpp-mute) !important;
  font-size: 0.86em !important;
  line-height: 1.6;
  margin: 0;
}

.dshpp-page .dshpp-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  min-width: 0;
}
.dshpp-page input,
.dshpp-page select,
.dshpp-page textarea {
  font: inherit;
  color: var(--dshpp-fg);
  background: var(--dshpp-bg-2);
  border: 1px solid var(--dshpp-line);
  border-radius: 8px;
  padding: 7px 10px;
  max-width: 100%;
}
.dshpp-page input:focus-visible,
.dshpp-page select:focus-visible,
.dshpp-page textarea:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--dshpp-accent) 55%, transparent);
  outline-offset: 1px;
}
.dshpp-page textarea {
  width: 100%;
  min-height: 320px;
  resize: vertical;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.86em;
  line-height: 1.6;
}

.dshpp-page .dshpp-btn {
  font: inherit;
  font-size: 0.9em;
  border-radius: 8px;
  padding: 6px 12px;
  border: 1px solid var(--dshpp-line);
  background: var(--dshpp-bg-2);
  color: var(--dshpp-fg);
  cursor: pointer;
  white-space: nowrap;
}
.dshpp-page .dshpp-btn:hover:not(:disabled) {
  border-color: var(--dshpp-line-strong);
}
.dshpp-page .dshpp-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
/* Primary button: never use brand-primary as the background \u2014 in dark mode it is the highlight text
   color, so filling a block with it yields "white on white". Use a fixed solid green with white text. */
.dshpp-page {
  --dshpp-solid: #2f6b4f;
  --dshpp-solid-hover: #3a8260;
  --dshpp-solid-danger: #a63b3b;
  --dshpp-solid-danger-hover: #bd4747;
}
.dshpp-page .dshpp-btn-primary {
  background: var(--dshpp-solid);
  border-color: var(--dshpp-solid);
  color: #fff;
  font-weight: 600;
}
.dshpp-page .dshpp-btn-primary:hover:not(:disabled) {
  background: var(--dshpp-solid-hover);
  border-color: var(--dshpp-solid-hover);
}
.dshpp-page .dshpp-btn-solid-danger {
  background: var(--dshpp-solid-danger);
  border-color: var(--dshpp-solid-danger);
  color: #fff;
}
.dshpp-page .dshpp-btn-solid-danger:hover:not(:disabled) {
  background: var(--dshpp-solid-danger-hover);
  border-color: var(--dshpp-solid-danger-hover);
}
.dshpp-page .dshpp-btn-danger {
  color: var(--dshpp-bad);
  border-color: color-mix(in srgb, var(--dshpp-bad) 40%, transparent);
}
.dshpp-page .dshpp-btn-tiny {
  padding: 3px 8px;
  font-size: 0.82em;
}

.dshpp-page .dshpp-pill {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 0.8em;
  border: 1px solid var(--dshpp-line);
  color: var(--dshpp-mute);
}
.dshpp-page .dshpp-pill.is-ok {
  color: var(--dshpp-ok);
  border-color: color-mix(in srgb, var(--dshpp-ok) 35%, transparent);
}
.dshpp-page .dshpp-pill.is-wait {
  color: var(--dshpp-warn);
  border-color: color-mix(in srgb, var(--dshpp-warn) 35%, transparent);
}
.dshpp-page .dshpp-pill.is-bad {
  color: var(--dshpp-bad);
  border-color: color-mix(in srgb, var(--dshpp-bad) 40%, transparent);
}

.dshpp-page .dshpp-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.86em;
}
.dshpp-page .dshpp-table th,
.dshpp-page .dshpp-table td {
  text-align: left;
  padding: 7px 10px;
  border-bottom: 1px solid var(--dshpp-line);
  vertical-align: top;
  overflow-wrap: anywhere;
}
.dshpp-page .dshpp-table th {
  color: var(--dshpp-mute);
  font-weight: 500;
  font-size: 0.95em;
}
.dshpp-page .dshpp-group-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  padding: 8px 0;
  cursor: pointer;
}
.dshpp-page .dshpp-count {
  color: var(--dshpp-mute);
  font-size: 0.85em;
}

/* The Drill Bench fills the remaining height */
.dshpp-page-drill {
  min-height: 60vh;
}
.dshpp-page-drill .rt-dock.rt-embedded {
  width: 100%;
  min-width: 0;
}

.dshpp-page-foot {
  margin-top: 28px;
  padding-top: 14px;
  border-top: 1px solid var(--dshpp-line);
  font-size: 0.8em;
  color: var(--dshpp-mute);
}

/* Glossary: the small question mark after a title */
.dshpp-help {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.dshpp-help-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--dshpp-mute);
  font: inherit;
  font-size: 0.85em;
  line-height: 1;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid var(--dshpp-line);
  cursor: help;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.dshpp-help-btn:hover,
.dshpp-help-btn[aria-expanded="true"] {
  color: var(--dshpp-fg);
  border-color: var(--dshpp-line-strong);
  background: var(--dshpp-bg-2);
}
.dshpp-tip {
  position: absolute;
  left: 0;
  top: calc(100% + 6px);
  z-index: 2147483000;
  width: max-content;
  max-width: min(340px, 70vw);
  padding: 9px 11px;
  border-radius: 8px;
  border: 1px solid var(--dshpp-line);
  background: var(--dsw-alias-bg-overlay, canvas);
  color: var(--dshpp-fg);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
  font-size: 0.82em;
  line-height: 1.6;
  white-space: normal;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.dshpp-tip b {
  font-weight: 600;
}

.dshpp-page .dshpp-warn {
  margin: 10px 0 0;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, var(--dshpp-warn) 45%, transparent);
  color: var(--dshpp-warn);
  background: color-mix(in srgb, var(--dshpp-warn) 10%, transparent);
  font-size: 0.86em;
}

/* Action bar: the most-used Apply is pinned to the top of the content area */
.dshpp-page .dshpp-actions {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 0 12px;
  margin: -4px 0 6px;
  background: linear-gradient(
    var(--dsw-alias-bg-base, canvas) 78%,
    transparent
  );
  backdrop-filter: blur(2px);
  border-bottom: 1px solid var(--dshpp-line);
}
.dshpp-page .dshpp-actions .dshpp-pill {
  margin-left: auto;
}

/* Metrics: three compact columns */
.dshpp-page .dshpp-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 10px;
  margin: 4px 0 2px;
}
.dshpp-page .dshpp-metric {
  border: 1px solid var(--dshpp-line);
  border-radius: 10px;
  padding: 10px 12px;
  background: var(--dshpp-bg-2);
  min-width: 0;
}
.dshpp-page .dshpp-metric b {
  display: block;
  font-size: 1.05em;
  font-weight: 600;
  margin-bottom: 2px;
  overflow-wrap: anywhere;
}
.dshpp-page .dshpp-metric span {
  color: var(--dshpp-mute);
  font-size: 0.82em;
}

/* Collapsible blocks: patch detail / maintenance / self-check */
.dshpp-page .dshpp-fold,
.dshpp-page .dshpp-fold-inline {
  border: 1px solid var(--dshpp-line);
  border-radius: 10px;
  background: var(--dshpp-bg);
  padding: 0 12px;
}
.dshpp-page .dshpp-fold > summary,
.dshpp-page .dshpp-fold-inline > summary {
  cursor: pointer;
  padding: 10px 0;
  font-size: 0.92em;
  color: var(--dshpp-fg);
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
}
.dshpp-page .dshpp-fold > summary::-webkit-details-marker,
.dshpp-page .dshpp-fold-inline > summary::-webkit-details-marker {
  display: none;
}
.dshpp-page .dshpp-fold > summary::before,
.dshpp-page .dshpp-fold-inline > summary::before {
  content: "\u25B8";
  color: var(--dshpp-mute);
  font-size: 0.9em;
  transition: transform 0.12s ease;
}
.dshpp-page .dshpp-fold[open] > summary::before,
.dshpp-page .dshpp-fold-inline[open] > summary::before {
  transform: rotate(90deg);
}
.dshpp-page .dshpp-fold > summary b,
.dshpp-page .dshpp-fold-inline > summary b {
  color: var(--dshpp-mute);
  font-weight: 500;
  margin-left: auto;
}

/* Status row (self-check / boost tail) */
.dshpp-page .dshpp-line {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 6px 0;
}
.dshpp-page .dshpp-line + .dshpp-line {
  border-top: 1px solid var(--dshpp-line);
}
.dshpp-page .dshpp-line-main {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.92em;
  min-width: 0;
}
.dshpp-page .dshpp-line-main b {
  font-weight: 600;
}
.dshpp-page .dshpp-fold-inline {
  border: 0;
  padding: 0;
  background: transparent;
}
.dshpp-page .dshpp-fold-inline > summary {
  padding: 2px 0;
  color: var(--dshpp-mute);
  font-size: 0.86em;
}
.dshpp-page .dshpp-fold-inline[open] {
  flex-basis: 100%;
}

/* Per-layer self-check: a two/multi-column grid instead of one row per line */
.dshpp-page .dshpp-checks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2px 14px;
  padding: 6px 0 10px;
}
.dshpp-page .dshpp-check {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.84em;
  min-width: 0;
  padding: 2px 0;
}
.dshpp-page .dshpp-check.is-bad {
  color: var(--dshpp-bad);
}
.dshpp-page .dshpp-check-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.dshpp-page .dshpp-check-val {
  margin-left: auto;
  color: var(--dshpp-mute);
  font-variant-numeric: tabular-nums;
}

/* Status-page hero: see at a glance what the state is and what to click next */
.dshpp-page .dshpp-hero {
  border: 1px solid var(--dshpp-line);
  border-radius: var(--dsw-radius-md, 10px);
  background: var(--dshpp-bg);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dshpp-page .dshpp-hero-state {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.02em;
  min-width: 0;
}
.dshpp-page .dshpp-hero-state b {
  font-weight: 600;
}
.dshpp-page .dshpp-hero-sub {
  margin-left: auto;
  color: var(--dshpp-mute);
  font-size: 0.82em;
}
.dshpp-page .dshpp-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.dshpp-page .dshpp-btn-lead {
  padding: 9px 20px;
  font-size: 0.98em;
  font-weight: 600;
  border-radius: 10px;
}
.dshpp-page .dshpp-hero-hint {
  margin: 0;
  color: var(--dshpp-mute);
  font-size: 0.84em;
  line-height: 1.6;
}
.dshpp-check.is-warn {
  color: var(--dshpp-warn);
}

.dshpp-page .dshpp-probe-msg {
  margin: 6px 0 0;
  padding: 8px 10px;
  border-radius: 8px;
  border: 1px dashed var(--dshpp-line);
  background: var(--dshpp-bg-2);
  font-size: 0.82em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

@container purge-page (max-width: 520px) {
  .dshpp-page-head {
    gap: 8px;
  }
  .dshpp-page-tabs {
    gap: 0;
  }
  .dshpp-page-tabs button {
    flex: 1 0 auto;
    padding-inline: 6px;
    min-height: 44px;
  }
  .dshpp-page-body {
    padding-top: 12px;
  }
  .dshpp-sec {
    gap: 12px;
  }
  .dshpp-page :is(.dshpp-card, section.dshpp-panel, .dshpp-hero) {
    padding: 12px;
  }
  .dshpp-strip {
    column-gap: 12px;
  }
  .dshpp-page :is(.dshpp-row, .dshpp-sub, .dshpp-hero-state) {
    flex-wrap: wrap;
  }
  .dshpp-page :is(input, select, textarea) {
    max-width: 100%;
    min-width: 0;
  }
  .dshpp-page .dshpp-table {
    table-layout: fixed;
    overflow-wrap: anywhere;
  }
}

/* The detail route owns scrolling; the sidebar owns its own viewport. */
.dshpp-detail-settings .dshpp-page {
  height: auto;
  overflow: visible;
  padding-inline: 0;
}

/* \u2500\u2500 Status page rework (1.7.18): health / patch-group switches / filters / write flow \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */

.dshpp-scan {
  border: 0;
  background: transparent;
  color: var(--dshpp-mute);
  font: inherit;
  font-size: 12px;
  padding: 6px 2px;
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 2px;
  white-space: nowrap;
}
.dshpp-scan:hover {
  color: var(--dshpp-fg);
}
.dshpp-scan:disabled {
  cursor: default;
  opacity: 0.55;
}

.dshpp-health {
  border: 1px solid var(--dshpp-line);
  border-radius: 12px;
  padding: 14px 16px;
  margin-top: 12px;
  background: var(--dshpp-bg);
  min-width: 0;
}
.dshpp-health-top {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}
.dshpp-health-big {
  font-size: 26px;
  font-weight: 660;
  letter-spacing: -0.3px;
  font-variant-numeric: tabular-nums;
}
.dshpp-health-big small {
  font-size: 13px;
  font-weight: 500;
  color: var(--dshpp-mute);
  letter-spacing: 0;
}
.dshpp-health-verdict {
  font-size: 12.5px;
  color: var(--dshpp-mute);
  min-width: 0;
}
.dshpp-bar {
  display: flex;
  height: 7px;
  border-radius: 99px;
  overflow: hidden;
  background: var(--dshpp-bg-2);
  margin: 10px 0 12px;
}
.dshpp-bar i {
  display: block;
  height: 100%;
}
.dshpp-bar .is-ok {
  background: var(--dshpp-ok);
}
.dshpp-bar .is-wait {
  background: var(--dshpp-warn);
}
.dshpp-bar .is-off {
  background: var(--dshpp-mute);
  opacity: 0.45;
}
.dshpp-tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}
.dshpp-tile {
  border: 1px solid var(--dshpp-line);
  border-radius: 10px;
  padding: 8px 11px;
  background: var(--dshpp-bg-2);
  min-width: 0;
}
.dshpp-tile.is-na {
  border-style: dashed;
}
.dshpp-tile-k {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  color: var(--dshpp-mute);
  white-space: nowrap;
}
.dshpp-tile-v {
  margin-top: 2px;
  font-size: 18px;
  font-weight: 640;
  font-variant-numeric: tabular-nums;
}
.dshpp-tile.is-ok .dshpp-tile-v {
  color: var(--dshpp-ok);
}
.dshpp-tile.is-wait .dshpp-tile-v {
  color: var(--dshpp-warn);
}
.dshpp-tile.is-off .dshpp-tile-v,
.dshpp-tile.is-na .dshpp-tile-v {
  color: var(--dshpp-mute);
}

.dshpp-switches {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}
.dshpp-sw {
  border: 1px solid var(--dshpp-line);
  border-radius: 12px;
  padding: 12px 14px;
  background: var(--dshpp-bg);
  min-width: 0;
}
.dshpp-sw.is-on {
  box-shadow: inset 3px 0 0 var(--dshpp-accent);
}
.dshpp-sw-h {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.dshpp-sw-t {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  min-width: 0;
}
.dshpp-sw-d {
  margin: 6px 0 8px;
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--dshpp-mute);
}
.dshpp-sw-f {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.dshpp-chip {
  border: 1px solid var(--dshpp-line);
  border-radius: 99px;
  padding: 2px 8px;
  font-size: 11.5px;
  color: var(--dshpp-mute);
}
.dshpp-chip.is-on {
  color: var(--dshpp-accent);
  border-color: currentColor;
}
.dshpp-track {
  position: relative;
  width: 42px;
  height: 24px;
  flex: none;
  padding: 0;
  border: 1px solid var(--dshpp-line);
  border-radius: 99px;
  background: var(--dshpp-bg-2);
  cursor: pointer;
}
.dshpp-track.is-on {
  background: var(--dshpp-accent);
  border-color: var(--dshpp-accent);
}
.dshpp-track:disabled {
  cursor: default;
  opacity: 0.55;
}
.dshpp-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 18px;
  height: 18px;
  border-radius: 99px;
  background: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  transition: transform 0.15s ease;
}
.dshpp-track.is-on .dshpp-knob {
  transform: translateX(18px);
}
.dshpp-sw-note {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: var(--dshpp-ok);
}
.dshpp-sw-note.is-bad {
  color: var(--dshpp-bad);
}
.dshpp-sw-hint {
  margin: 6px 2px 0;
  font-size: 11.5px;
  color: var(--dshpp-mute);
}

.dshpp-filter {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin: 10px 0 8px;
}
.dshpp-fbtn {
  border: 1px solid transparent;
  background: transparent;
  color: var(--dshpp-mute);
  border-radius: 99px;
  padding: 4px 10px;
  min-height: 32px;
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
}
.dshpp-fbtn:hover {
  background: var(--dshpp-bg-2);
}
.dshpp-fbtn.is-cur {
  color: var(--dshpp-accent);
  border-color: currentColor;
  background: color-mix(in srgb, var(--dshpp-accent) 10%, transparent);
}
.dshpp-fbtn-n {
  margin-left: 5px;
  opacity: 0.7;
  font-variant-numeric: tabular-nums;
}
.dshpp-filter-hint {
  margin-left: auto;
  font-size: 11.5px;
  color: var(--dshpp-mute);
}

.dshpp-caret {
  width: 12px;
  flex: none;
  color: var(--dshpp-mute);
  font-size: 10px;
}
.dshpp-group-chips {
  margin-left: auto;
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  justify-content: flex-end;
}
.dshpp-group-notes {
  margin: 0;
  padding: 0 12px 8px 30px;
  font-size: 11.5px;
  color: var(--dshpp-mute);
}
.dshpp-row-note {
  display: block;
  margin-top: 1px;
  font-size: 11px;
  color: var(--dshpp-mute);
}

.dshpp-flow {
  border: 1px solid var(--dshpp-line);
  border-radius: 12px;
  padding: 13px 15px;
  margin-top: 12px;
  background: var(--dshpp-bg);
}
.dshpp-flow h4 {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 600;
}
.dshpp-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.dshpp-step {
  display: flex;
  gap: 9px;
  min-width: 0;
}
.dshpp-step-no {
  width: 20px;
  height: 20px;
  flex: none;
  border: 1px solid var(--dshpp-line);
  border-radius: 99px;
  display: grid;
  place-items: center;
  font-size: 11px;
  color: var(--dshpp-mute);
}
.dshpp-step b {
  display: block;
  font-size: 12.5px;
  font-weight: 600;
}
.dshpp-step span {
  font-size: 11.5px;
  color: var(--dshpp-mute);
}
.dshpp-flow-foot {
  margin: 10px 0 0;
  font-size: 11px;
  color: var(--dshpp-mute);
}

/* Narrow screens: two columns \u2192 one, four tiles \u2192 2\xD72, switches get larger touch targets */
@container purge-page (max-width: 640px) {
  .dshpp-health-big {
    font-size: 22px;
  }
  .dshpp-tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dshpp-switches {
    grid-template-columns: 1fr;
  }
  .dshpp-steps {
    grid-template-columns: 1fr;
  }
  .dshpp-filter-hint {
    display: none;
  }
  .dshpp-track {
    width: 46px;
    height: 26px;
  }
  .dshpp-knob {
    width: 20px;
    height: 20px;
  }
  .dshpp-track.is-on .dshpp-knob {
    transform: translateX(20px);
  }
  .dshpp-group-notes {
    padding-left: 12px;
  }
  /* Narrow screens: the group header may wrap and the status pill takes its own row, otherwise only the first shows */
  .dshpp-group-h {
    flex-wrap: wrap;
    row-gap: 4px;
  }
  .dshpp-group-chips {
    flex: 1 0 100%;
    margin-left: 0;
    justify-content: flex-start;
  }
  .dshpp-group-h {
    justify-content: flex-start;
    column-gap: 8px;
  }
  .dshpp-group-h .dshpp-count {
    margin-left: auto;
  }
  /* A three-column table bursts the container at 360px: fixed column widths + status words may wrap */
  .dshpp-page .dshpp-table {
    width: 100%;
    table-layout: fixed;
  }
  .dshpp-page .dshpp-table :is(th, td):first-child {
    width: 44px;
  }
  .dshpp-page .dshpp-table :is(th, td):last-child {
    width: 88px;
  }
  .dshpp-page .dshpp-table .dshpp-pill {
    white-space: normal;
    text-align: center;
  }
  .dshpp-sw-d,
  .dshpp-sw-hint,
  .dshpp-group-notes {
    overflow-wrap: anywhere;
  }
}

@container purge-page (max-width: 400px) {
  .dshpp-tile-k {
    white-space: normal;
  }
  .dshpp-fbtn {
    padding: 4px 8px;
    font-size: 12px;
  }
  .dshpp-sw {
    padding: 11px 12px;
  }
  .dshpp-health {
    padding: 12px;
  }
}

/* Patch detail is an always-visible block now (no longer a collapsible shell) */
.dshpp-patch-details {
  display: block;
}
.dshpp-fold-t {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 18px 0 6px;
  font-size: 13px;
  font-weight: 600;
}
.dshpp-fold-n {
  color: var(--dshpp-mute);
  font-weight: 500;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

/* \u2500\u2500 Visual alignment with the design (1.7.18): numbers, spacing, radii and colors unified to one scale \u2500\u2500\u2500\u2500\u2500\u2500
   DSH's own brand color is monochrome black and white while the design uses brand blue/green; these
   overrides apply only within this page so other panel blocks are unaffected. */
.dshpp-page {
  --pg-accent: #2563eb;
  --pg-ok: #15803d;
  --pg-warn: #b45309;
}

/* Title row: page name + action group + scan time */
.dshpp-status-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin: 2px 0 16px;
}
.dshpp-status-title {
  margin: 0;
  font-size: 19px;
  font-weight: 650;
  letter-spacing: -0.2px;
}
.dshpp-status-ops {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.dshpp-status-note {
  margin: -8px 0 12px;
  font-size: 12.5px;
  color: var(--dshpp-mute);
}

/* Primary buttons keep the solid palette above; the host page background may be transparent. */
.dshpp-page .dshpp-btn {
  font-size: 13px;
  padding: 7px 13px;
  border-radius: 9px;
  line-height: 1.2;
}

/* Health: the headline number and the four tiles */
.dshpp-health {
  padding: 18px 20px;
  border-radius: 12px;
}
.dshpp-health-big {
  font-size: 30px;
  font-weight: 680;
}
.dshpp-health-big small {
  font-size: 15px;
}
.dshpp-tile {
  padding: 10px 12px;
}
.dshpp-tile-k {
  font-size: 11.5px;
}
.dshpp-tile-v {
  font-size: 19px;
  font-weight: 640;
}

/* Switches: brand blue instead of monochrome black */
.dshpp-sw {
  padding: 15px 17px;
  border-radius: 12px;
}
.dshpp-sw-t {
  font-size: 14px;
}
.dshpp-sw-d {
  font-size: 12.5px;
}
.dshpp-chip {
  font-size: 11.5px;
  padding: 2px 8px;
}
.dshpp-track.is-on {
  background: var(--pg-accent);
  border-color: var(--pg-accent);
}

/* Filter bar: the selected state uses the design's blue outline + light fill */
.dshpp-fbtn {
  font-size: 12.5px;
}
.dshpp-fbtn.is-cur {
  color: var(--pg-accent);
  border-color: var(--pg-accent);
  background: color-mix(in srgb, var(--pg-accent) 10%, transparent);
}

/* Detail table: 13px body text, 11.5px status pills */
.dshpp-page .dshpp-table {
  font-size: 13px;
}
.dshpp-page .dshpp-table th {
  font-size: 11.5px;
  letter-spacing: 0.03em;
  padding: 7px 15px;
}
.dshpp-page .dshpp-table td {
  padding: 7px 15px;
}
.dshpp-page .dshpp-pill {
  font-size: 11.5px;
  padding: 2px 8px;
}
.dshpp-caret {
  font-size: 10px;
}
.dshpp-group-notes {
  font-size: 11.5px;
}

/* Write flow */
.dshpp-flow {
  padding: 16px 18px;
  border-radius: 12px;
}
.dshpp-flow h4 {
  font-size: 13.5px;
}
.dshpp-step b {
  font-size: 13px;
}
.dshpp-step span {
  font-size: 12.5px;
}

/* Version label in the maintenance header */
.dshpp-maint-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}
.dshpp-maint-head h3 {
  margin: 0;
}
.dshpp-maint-ver {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: var(--dshpp-mute);
}
.dshpp-maint-ver b {
  font-weight: 600;
  color: var(--pg-ok);
  border: 1px solid color-mix(in srgb, var(--pg-ok) 40%, transparent);
  border-radius: 99px;
  padding: 0 6px;
  font-size: 11px;
}

/* Second table row: the English identifier (matching the design's two-line structure) */
.dshpp-row-en {
  display: block;
  margin-top: 1px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: var(--dshpp-mute);
  letter-spacing: 0.01em;
}

.dshpp-scope-head,
.dshpp-scope-toolbar,
.dshpp-scope-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}
.dshpp-scope-head {
  justify-content: space-between;
  margin-bottom: 18px;
}
.dshpp-scope-body {
  min-width: 0;
}
.dshpp-scope-muted {
  color: var(--dshpp-mute);
  font-size: 13px;
}
.dshpp-scope-ok {
  color: var(--dshpp-ok);
  margin: 0 0 10px;
}
.dshpp-scope-info {
  border-radius: 12px;
  padding: 14px 16px;
  border: 1px solid color-mix(in srgb, var(--dshpp-accent) 22%, transparent);
  background: color-mix(in srgb, var(--dshpp-accent) 5%, transparent);
  margin: 12px 0;
}
.dshpp-scope-info p {
  margin: 4px 0;
  font-size: 13px;
  line-height: 1.65;
}
.dshpp-scope-info button {
  margin-top: 6px;
}
.dshpp-scope-modes {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 3px;
  background: var(--dshpp-bg-2);
  padding: 4px;
  border-radius: 12px;
  border: 1px solid var(--dshpp-line);
}
.dshpp-scope-modes button {
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--dshpp-mute);
  font: inherit;
  padding: 8px 2px;
  cursor: pointer;
}
.dshpp-scope-modes button:hover,
.dshpp-scope-row:hover {
  background: var(--dshpp-bg-2);
}
.dshpp-scope-modes button[aria-pressed="true"] {
  font-weight: 600;
  color: var(--dshpp-accent);
  background: color-mix(in srgb, var(--dshpp-accent) 10%, transparent);
}
.dshpp-scope-toolbar {
  margin: 22px 0 10px;
}
.dshpp-scope-toolbar input {
  margin-left: auto;
  color: inherit;
  font: inherit;
  padding: 7px 12px;
  border-radius: 9px;
  border: 1px solid var(--dshpp-line);
  background: transparent;
  min-width: 0;
}
.dshpp-scope-list {
  border: 1px solid var(--dshpp-line);
  border-radius: 12px;
  overflow: hidden;
}
.dshpp-scope-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  overflow-wrap: anywhere;
}
label.dshpp-scope-row {
  cursor: pointer;
}
.dshpp-scope-row + .dshpp-scope-row {
  border-top: 1px solid var(--dshpp-line);
}
.dshpp-scope-row input {
  flex: none;
  width: 17px;
  height: 17px;
  margin: 0;
  accent-color: var(--dshpp-accent);
}
.dshpp-scope-row code {
  display: block;
  font-size: 12px;
  color: var(--dshpp-mute);
  margin-top: 2px;
}
.dshpp-scope-row .dshpp-chip {
  margin-left: auto;
  flex-shrink: 0;
}
.dshpp-scope-row.is-checked {
  background: color-mix(in srgb, var(--dshpp-accent) 5%, transparent);
}
.dshpp-presets :focus-visible {
  outline: 2px solid var(--dshpp-accent);
  outline-offset: 1px;
}
@container purge-page (max-width: 520px) {
  .dshpp-scope-toolbar input {
    width: 100%;
  }
  .dshpp-scope-row {
    padding: 12px;
  }
  .dshpp-scope-head {
    gap: 14px;
  }
  .dshpp-scope-modes button {
    font-size: 13px;
  }
}

.dshpp-scope-dialog {
  width: min(420px, calc(100vw - 32px));
  max-height: calc(100dvh - 48px);
  overflow: auto;
  border-radius: 18px;
  border: 1px solid var(--dshpp-line);
  background: var(--dsw-alias-bg-layer-1, Canvas);
  color: var(--dsw-alias-label-primary, CanvasText);
  box-shadow: 0 16px 68px #0003;
  padding: 24px;
  margin: auto;
  text-align: left;
  font: inherit;
}
.dshpp-scope-dialog::backdrop {
  background: rgb(0 0 0 / 36%);
}
.dshpp-scope-dialog h3 {
  font-size: 18px;
  margin: 0 0 12px;
}
.dshpp-scope-dialog p {
  font-size: 14px;
  line-height: 1.65;
  margin: 8px 0;
}
.dshpp-scope-dialog .dshpp-scope-actions {
  justify-content: flex-end;
  margin-top: 20px;
}
`;

// src/styles/index.js
var PURGE_CSS = base_default + "\n" + compaction_guard_default;

// src/shared/category-counts.js
var validCount = (n) => Number.isSafeInteger(n) && n >= 0 ? n : null;
function categoryCounts(files) {
  const fileCount = validCount(files.total);
  const rows = Array.isArray(files.byCategory) ? files.byCategory : [];
  const counts = /* @__PURE__ */ new Map();
  let conflict = false;
  for (const row of rows) {
    if (!row?.code) continue;
    const n = validCount(row.n);
    if (fileCount != null && n != null && n > fileCount || counts.has(row.code) && counts.get(row.code) !== n) {
      conflict = true;
      counts.set(row.code, null);
    } else {
      counts.set(row.code, n);
    }
  }
  const localCount = ({ code }) => counts.has(code) ? counts.get(code) : fileCount === 0 ? 0 : null;
  const catShown = (category) => {
    const local = localCount(category);
    const stored = validCount(category.n);
    if (local == null || stored == null) return stored ? "KB " + stored : "\u2014";
    return String(stored + local);
  };
  return { fileCount, localCount, catShown, conflict };
}

// src/vendor/drill.js
var import_react2 = __toESM(require("react"), 1);

// ../../lib/platform-display.js
function platformDisplay(nodePlatform, configuredMode) {
  if (configuredMode === "windows" || configuredMode === "linux") return configuredMode;
  if (nodePlatform === "win32") return "windows";
  if (nodePlatform === "darwin") return "macos";
  return nodePlatform || "unknown";
}
function platformLabel(platform) {
  switch (platform) {
    case "macos":
      return "macOS";
    case "windows":
      return "Windows";
    case "linux":
      return "Linux";
    case "unknown":
      return "Unknown platform";
    default:
      return platform;
  }
}

// src/vendor/drill.js
var __dshPurgeDrill = (() => {
  var module2 = { exports: {} };
  var exports = module2.exports;
  var module2 = { exports: {} };
  var exports = module2.exports;
  Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
  const h2 = import_react2.default.createElement;
  const CSS = `
.rt-dock{position:fixed;top:12px;right:12px;z-index:20;display:flex;flex-direction:column;box-sizing:border-box;
  background:color-mix(in srgb,var(--dsw-alias-bg-layer-1,#1c1c1c) 52%,transparent);
  backdrop-filter:blur(20px) saturate(1.3);-webkit-backdrop-filter:blur(20px) saturate(1.3);
  border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#444) 70%,transparent);
  border-radius:12px;
  box-shadow:0 18px 48px color-mix(in srgb,#000 28%,transparent);pointer-events:auto;color:var(--dsw-alias-label-primary);
  font-size:13px;line-height:1.5}
.rt-dock.rt-embedded{position:relative;inset:auto;width:100%;height:100%;max-width:none;border:0;border-radius:0;box-shadow:none;background:transparent!important;backdrop-filter:none;-webkit-backdrop-filter:none}
.rt-grip,.rt-resize-r,.rt-resize-b,.rt-resize-c{position:absolute;z-index:3;touch-action:none}
.rt-grip{left:-3px;top:0;bottom:0;width:8px;cursor:ew-resize;background:transparent}
.rt-resize-r{right:-3px;top:0;bottom:14px;width:8px;cursor:ew-resize}
.rt-resize-b{left:8px;right:14px;bottom:-3px;height:8px;cursor:ns-resize}
.rt-resize-c{right:0;bottom:0;width:16px;height:16px;cursor:nwse-resize}
.rt-head{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-title{font-weight:600;font-size:14px;display:flex;align-items:center;gap:6px;white-space:nowrap}
.rt-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.rt-spacer{flex:1}
.rt-btn{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:inherit;
  border-radius:6px;padding:3px 9px;font-size:12px;cursor:pointer;font-family:inherit;white-space:nowrap}
.rt-btn:hover{border-color:var(--dsw-alias-border-l2)}
/* brand-primary is near-white in the dark theme (#f9fafb); using it as a background with #fff text gives white on white.
   Use the host's inverted label token. Wallpapers may make bg-base transparent, so it cannot serve as a text color. */
.rt-btn-primary{background:var(--dsw-alias-label-primary,#111);border-color:var(--dsw-alias-label-primary,#111);color:var(--dsw-alias-label-primary-inverted,var(--dsw-alias-bg-layer-1,#fff))}
.rt-btn-primary:hover{opacity:.9}
.rt-btn:disabled{opacity:.5;cursor:default}
.rt-tabs{display:flex;flex-wrap:wrap;gap:2px;padding:6px 12px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-tab{padding:8px 10px 7px;border-radius:0;cursor:pointer;font-size:12.5px;color:var(--dsw-alias-label-secondary);
  display:inline-flex;align-items:center;gap:5px;border-bottom:2px solid transparent;margin-bottom:-1px;background:transparent}
.rt-tab:hover{color:var(--dsw-alias-label-primary)}
.rt-tab.on{color:var(--dsw-alias-label-primary);background:transparent;font-weight:600;border-bottom-color:var(--dsw-alias-brand-primary,#6dbf8c)}
/* Unread dot: this tab has new content (new asset / new finding / new score / new step...); it disappears once you open it */
.rt-tab-dot{width:7px;height:7px;border-radius:50%;background:#ef4444;flex:none;
  box-shadow:0 0 0 2px color-mix(in srgb, #ef4444 22%, transparent)}
.rt-body{flex:1;min-height:0;display:flex;flex-direction:column}
.rt-split{flex:1;min-height:0;display:flex}
.rt-side{width:200px;flex:none;border-right:1px solid var(--dsw-alias-border-l1);overflow:auto;padding:8px}
.rt-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.rt-seg{padding:7px 8px;border-radius:6px;cursor:pointer;margin-bottom:4px;border:1px solid transparent}
.rt-seg:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-seg.on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-brand-primary)}
.rt-seg-cidr{font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
.rt-seg-meta{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.rt-toolbar{display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap;align-items:center}
.rt-input{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);color:inherit;
  border-radius:6px;padding:4px 8px;font-size:12px;font-family:inherit;outline:none;min-width:0}
.rt-input:focus{border-color:var(--dsw-alias-brand-primary)}
.rt-input option,.rt-eng-select option{background:var(--dsw-alias-bg-layer-1,#1c1c1c);color:var(--dsw-alias-label-primary,#f2f2f2)}
.rt-eng-select{color:var(--dsw-alias-label-primary,#f2f2f2);background:var(--dsw-alias-bg-layer-2,#2a2a2a)}
.rt-table{flex:1;overflow:auto}
.rt-row{display:grid;grid-template-columns:150px 74px 104px 1.15fr 1fr;gap:8px;padding:6px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;cursor:pointer;font-size:12.5px}
.rt-row:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-row.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;position:sticky;top:0;
  background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-row.head:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-mono{font-family:ui-monospace,Menlo,monospace}
.rt-tag{display:inline-block;padding:0 5px;border-radius:4px;font-size:11px;margin-right:4px;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-tag-passive{color:#8b5cf6;border-color:#8b5cf655;background:#8b5cf61a}
.rt-tag-active{color:#f59e0b;border-color:#f59e0b55;background:#f59e0b1a}
.rt-tag-live{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-tag-warn{color:#ef4444;border-color:#ef444455;background:#ef44441a}
/* Discipline hint bar: pinned to the top of the block when delivery requirements are unmet (not a Behinder/Godzilla shell, no suo5 tunnel) */
.rt-hint{border-radius:6px;padding:7px 9px;margin-bottom:8px;font-size:11.5px;line-height:1.6;
  border:1px dashed #ef444488;background:#ef44440f;color:var(--dsw-alias-label-primary)}
.rt-hint b{color:#ef4444}
.rt-tag-dead{color:var(--dsw-alias-label-secondary)}
.rt-expand{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-kv{display:flex;gap:8px;margin-bottom:3px;align-items:baseline}
.rt-kv b{color:var(--dsw-alias-label-primary);font-weight:600;min-width:64px;flex:none}
/* Graph view removed (see AssetsTab: asset relationships are handled by the "domain dimension" and the redteam_attack_path tool) */
.rt-pane{flex:1;min-height:0;overflow:auto;padding:12px}
.rt-card{border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1,#444) 75%,transparent);border-radius:8px;padding:10px;margin-bottom:10px;
  background:color-mix(in srgb,var(--dsw-alias-bg-layer-2,#2a2a2a) 48%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}
.rt-card h4{margin:0 0 6px;font-size:13px}
.rt-env-head,.rt-env-line{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-env-head{justify-content:space-between}
.rt-env-head h4{margin:0}
.rt-env-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr));gap:6px 18px;margin:10px 0}
.rt-env-line{min-width:0;justify-content:space-between;border-bottom:1px solid var(--dsw-alias-border-l1);padding:5px 0}
.rt-env-line .rt-tag{white-space:normal;overflow-wrap:anywhere;margin:0}
.rt-env-note{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin:6px 0 0}
.rt-textarea{width:100%;min-height:260px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);
  color:inherit;border-radius:6px;padding:8px;font-size:12.5px;font-family:ui-monospace,Menlo,monospace;
  line-height:1.6;resize:vertical;outline:none;box-sizing:border-box}
.rt-textarea:focus{border-color:var(--dsw-alias-brand-primary)}
.rt-list{width:210px;flex:none;border-right:1px solid var(--dsw-alias-border-l1);overflow:auto;padding:8px}
.rt-item{padding:7px 8px;border-radius:6px;cursor:pointer;margin-bottom:4px;border:1px solid transparent}
.rt-item:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-item.on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-brand-primary)}
.rt-item-name{font-weight:600;font-size:12.5px}
.rt-item-desc{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:2px;
  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rt-empty{padding:24px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12.5px}
.rt-err{color:var(--dsw-alias-state-error-primary);font-size:12px;padding:6px 10px}
.rt-foot{padding:8px 12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:11px;
  color:var(--dsw-alias-label-secondary);display:flex;gap:12px;flex-wrap:wrap;align-items:center}
.rt-icon-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;border:1px solid var(--dsw-alias-border-l1);
  background:transparent;color:inherit;border-radius:6px;padding:6px 8px;cursor:pointer;font-family:inherit;font-size:12.5px}
.rt-icon-btn:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-icon-btn.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.rt-hbtn{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:inherit;border-radius:6px;
  padding:2px 8px;font-size:12px;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:5px}
.rt-hbtn:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-hbtn.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
.rt-test{display:inline-block;padding:0 5px;border-radius:4px;font-size:11px;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.rt-test-testing{color:#f59e0b;border-color:#f59e0b55;background:#f59e0b1a}
.rt-test-tested{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-test-blocked{color:#fff;background:#ef4444;border-color:#ef4444}
.rt-test-abandoned{color:#94a3b8;border-color:#94a3b855;background:#94a3b81a}
.rt-test-no_surface{color:#6366f1;border-color:#6366f155;background:#6366f11a}
.rt-scope-testing{color:#5b21b6;background:#ddd6fe}
.rt-pri{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;white-space:nowrap}
.rt-pri-high{color:#fff;background:#ef4444}
.rt-pri-medium{color:#fff;background:#f59e0b}
.rt-pri-low{color:#fff;background:#94a3b8}
.rt-score-row{display:grid;grid-template-columns:16px 62px minmax(0,1fr) 116px 66px;gap:8px;padding:7px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;font-size:12.5px;cursor:pointer}
.rt-score-row:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-score-row.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;
  position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-score-detail{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
/* Score targets are grouped by the 8 categories of the merged edition: a category header plus the group sorted by score ascending */
.rt-score-group{display:flex;align-items:center;gap:8px;padding:7px 10px 5px;margin-top:2px;
  font-size:12px;font-weight:600;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2)}
.rt-score-group:first-child{border-top:none}
.rt-score-group .rt-sg-sub{font-weight:400;font-size:11px;color:var(--dsw-alias-label-secondary)}
/* \u2500\u2500 Sessions and entry points: every card is split into "title row / key facts / usable commands / notes" so a line does not blur into one blob \u2500\u2500 */
.rt-sess-facts{display:flex;flex-direction:column;gap:2px;margin-top:5px}
.rt-sess-fact{display:flex;gap:6px;font-size:11.5px;line-height:1.5}
.rt-sess-fact>b{flex:none;min-width:62px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.rt-sess-fact>span{min-width:0;overflow-wrap:anywhere}
.rt-sess-cmd{margin-top:6px}
.rt-sess-cmd>b{display:block;font-size:11px;color:var(--dsw-alias-label-secondary);margin-bottom:3px;font-weight:600}
.rt-sess-fold{margin-top:6px;font-size:11.5px}
.rt-sess-fold>summary{cursor:pointer;color:var(--dsw-alias-label-secondary);user-select:none}
.rt-sess-fold>summary:hover{color:var(--dsw-alias-label-primary)}
.rt-score-row .rt-scope{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.rt-score-form{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px}
.rt-score-form input,.rt-score-form select{width:100%;box-sizing:border-box}
.rt-vrow{display:grid;grid-template-columns:62px minmax(0,1fr) 132px 108px 74px 52px;gap:8px;padding:6px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center;font-size:12.5px;cursor:pointer}
.rt-vrow:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-vrow.head{cursor:default;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:600;
  position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);z-index:1}
.rt-vdetail{grid-column:1/-1;padding:8px 4px 10px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-vdetail .rt-kv{margin-bottom:4px}
.rt-actions{display:flex;gap:6px;margin-top:6px}
.rt-section{padding:8px 10px 2px;font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.rt-link{color:var(--dsw-alias-brand-primary);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-link:hover{text-decoration:underline}
.rt-full{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;
  background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5;
  border-top:3px solid var(--dsw-alias-brand-primary)}
.rt-full .rt-head{padding:12px 18px}
.rt-full .rt-tabs{padding:10px 18px 0;gap:6px;flex-wrap:wrap}
.rt-full .rt-side{width:260px}
.rt-full .rt-list{width:280px}
.rt-full .rt-row{grid-template-columns:190px 90px 130px 1.4fr 1.2fr}
.rt-full .rt-vrow{grid-template-columns:80px minmax(0,1.6fr) 200px 150px 90px 64px}
.rt-full .rt-pane{padding:18px}
.rt-full .rt-textarea{min-height:60vh}
.rt-full .rt-foot{padding:10px 18px;font-size:12px}
.rt-full .rt-body{max-width:1400px;width:100%;margin:0 auto;flex:1;min-height:0;display:flex;flex-direction:column}
.rt-chain{flex:1;overflow:auto;padding:10px 12px}
.rt-step{display:flex;gap:10px;padding:8px 6px;border-left:2px solid var(--dsw-alias-border-l1);margin-left:6px}
.rt-step:last-child{border-left-color:transparent}
.rt-step-dot{width:22px;height:22px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:11px;font-weight:700;color:#fff;background:#64748b;margin-left:-13px}
.rt-step-body{min-width:0}
.rt-step-title{font-weight:600;font-size:13px}
.rt-step-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:2px;word-break:break-word}
.rt-stage-recon{background:#6366f1}
.rt-stage-vuln{background:#f59e0b}
.rt-stage-exploit{background:#ef4444}
.rt-stage-access{background:#10b981}
.rt-stage-pivot{background:#8b5cf6}
.rt-stage-data{background:#0ea5e9}
.rt-stage-other{background:#64748b}
.rt-step-head{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.rt-step-time{font-size:11px;color:var(--dsw-alias-label-secondary);margin-left:auto;white-space:nowrap}
.rt-step-detail{font-size:12px;margin-top:5px;white-space:pre-wrap;word-break:break-word;
  border-left:2px solid var(--dsw-alias-border-l1);padding:2px 0 2px 9px;line-height:1.6}
.rt-chip{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;padding:1px 7px;border-radius:5px;
  border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);margin:4px 5px 0 0;max-width:100%}
.rt-chip>i{font-style:normal;color:var(--dsw-alias-label-secondary);font-size:10.5px}
.rt-chip>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:420px}
.rt-stage-tag{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;color:#fff;font-weight:600}
.rt-st-recon{background:#6366f1}.rt-st-vuln{background:#f59e0b}.rt-st-exploit{background:#ef4444}
.rt-st-access{background:#10b981}.rt-st-pivot{background:#8b5cf6}.rt-st-data{background:#0ea5e9}.rt-st-other{background:#64748b}
.rt-sev{display:inline-block;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;border:1px solid transparent}
.rt-sev-critical{color:#fff;background:#b91c1c}.rt-sev-high{color:#fff;background:#ef4444}
.rt-sev-medium{color:#7c2d12;background:#fdba74}.rt-sev-low{color:#1e3a8a;background:#bfdbfe}
.rt-sev-info{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}
.rt-dot-on{display:inline-block;width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 0 3px #10b98133}
.rt-dot-off{display:inline-block;width:7px;height:7px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 3px #ef444433}
.rt-dot-unk{display:inline-block;width:7px;height:7px;border-radius:50%;background:#94a3b8;box-shadow:0 0 0 3px #94a3b833}
.rt-sess-grid{display:grid;grid-template-columns:1fr;gap:8px;padding:10px 12px}
.rt-sess{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:9px 10px;background:var(--dsw-alias-bg-layer-2)}
.rt-sess-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-sess-title{font-weight:600;font-size:12.5px;font-family:ui-monospace,Menlo,monospace;word-break:break-all}
.rt-sess-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:3px;word-break:break-word}
.rt-code{font-family:ui-monospace,Menlo,monospace;font-size:11px;background:var(--dsw-alias-bg-base);
  border:1px solid var(--dsw-alias-border-l1);border-radius:4px;padding:1px 5px;cursor:pointer;word-break:break-all}
.rt-code:hover{border-color:var(--dsw-alias-brand-primary)}
.rt-evi{border:1px solid var(--dsw-alias-border-l1);border-radius:8px;overflow:hidden;margin-top:8px}
.rt-evi-head{display:flex;align-items:center;gap:8px;padding:5px 9px;background:var(--dsw-alias-bg-layer-2);
  font-size:11.5px;font-weight:600;border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-evi-body{margin:0;padding:9px 11px;font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.6;
  white-space:pre-wrap;word-break:break-word;max-height:340px;overflow:auto;background:var(--dsw-alias-bg-base)}
.rt-evi-body.req{max-height:220px}
.rt-hl-req{color:#10b981;font-weight:600}
.rt-hl-res{color:#0ea5e9;font-weight:600}
.rt-gain{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:12px;
  color:#065f46;background:#a7f3d0;border:1px solid #10b98155}
.rt-total{font-size:20px;font-weight:700;font-family:ui-monospace,Menlo,monospace}
.rt-sidehead{padding:7px 8px 2px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);
  display:flex;align-items:center;gap:5px}
.rt-sidehead-btn{cursor:pointer;outline:none;padding:6px 6px 5px;border-radius:5px;user-select:none}
.rt-sidehead-btn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1)}
.rt-sidehead-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-scope{display:inline-block;padding:0 4px;border-radius:3px;font-size:10px;font-weight:700;line-height:15px;flex:none}
.rt-scope-internal{color:#0e7490;background:#a5f3fc}
.rt-scope-external{color:#9a3412;background:#fed7aa}
.rt-hits{display:flex;flex-direction:column;gap:6px;margin-top:7px}
.rt-hit{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:7px 9px;background:var(--dsw-alias-bg-layer-2)}
.rt-hit-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-hit-idx{width:16px;height:16px;border-radius:50%;background:#10b981;color:#fff;font-size:10.5px;font-weight:700;
  display:inline-flex;align-items:center;justify-content:center;flex:none}
.rt-hit-target{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12px;word-break:break-all}
.rt-hit-time{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-hit-evi{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;word-break:break-word;
  background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:6px 8px;margin-top:5px}
.rt-hit-note{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:4px}
.rt-cred{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #f59e0b;border-radius:6px;
  padding:8px 10px;background:var(--dsw-alias-bg-layer-2);margin-bottom:7px}
.rt-cred-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-cred-host{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12.5px;word-break:break-all}
.rt-secret{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;line-height:1.6;background:#fef3c7;color:#78350f;
  border:1px solid #f59e0b66;border-radius:5px;padding:6px 9px;margin-top:6px;white-space:pre-wrap;word-break:break-all;
  user-select:all;cursor:text}
.rt-secret-none{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;color:var(--dsw-alias-state-error-primary);
  border:1px dashed var(--dsw-alias-state-error-primary);border-radius:5px;padding:5px 9px;margin-top:6px}
.rt-cred-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:5px;word-break:break-word}
.rt-stage-score{background:#10b981}
.rt-counted{font-family:ui-monospace,Menlo,monospace;font-size:12px;font-weight:700;color:#065f46;background:#a7f3d0;border:1px solid #10b98155;border-radius:9px;padding:0 7px}
.rt-scorepts{font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;border:1px solid #10b98155;
  border-radius:10px;padding:0 7px;white-space:nowrap}
.rt-livebar{display:flex;align-items:center;gap:7px;padding:7px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);flex-wrap:wrap}
.rt-live-dot{width:8px;height:8px;border-radius:50%;background:#10b981;flex:none;animation:rt-pulse 1.6s ease-in-out infinite}
.rt-live-dot.idle{background:#94a3b8;animation:none}
@keyframes rt-pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 #10b98166}50%{opacity:.5;box-shadow:0 0 0 5px #10b98100}}
.rt-live-body{padding:8px 12px 2px;max-height:44vh;overflow:auto}
.rt-atest{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:7px 10px;background:var(--dsw-alias-bg-layer-2);margin-bottom:6px}
.rt-atest.past{border-left-color:#94a3b8;opacity:.85}
.rt-atest-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-atest-ip{font-family:ui-monospace,Menlo,monospace;font-weight:600;font-size:12.5px;word-break:break-all}
.rt-atest-meta{font-size:11.5px;color:var(--dsw-alias-label-secondary);margin-top:3px;word-break:break-word}
.rt-atest-notes{font-family:ui-monospace,Menlo,monospace;font-size:11px;line-height:1.6;white-space:pre-wrap;
  word-break:break-word;background:var(--dsw-alias-bg-base);border-radius:4px;padding:5px 7px;margin-top:4px;max-height:76px;overflow:auto}
.rt-concl{display:flex;align-items:center;gap:4px;padding:6px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);
  background:var(--dsw-alias-bg-layer-2);flex-wrap:wrap}
.rt-concl-i{display:inline-flex;align-items:baseline;gap:4px;padding:2px 8px;border-radius:6px;cursor:pointer;
  border:1px solid transparent}
.rt-concl-i:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.rt-concl-i.on{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-1)}
.rt-concl-i b{font-family:ui-monospace,Menlo,monospace;font-size:14px;font-weight:700}
.rt-concl-i>span{color:var(--dsw-alias-label-secondary);font-size:11.5px}
.rt-more{color:var(--dsw-alias-brand-primary);font-size:11.5px;cursor:pointer;user-select:none;margin-top:4px;display:inline-block}
.rt-more:hover{text-decoration:underline}
.rt-subtabs{display:flex;gap:4px;padding:6px 10px 0;border-bottom:1px solid var(--dsw-alias-border-l1);align-items:center}
.rt-subtab{padding:4px 10px;border-radius:6px 6px 0 0;cursor:pointer;font-size:12px;color:var(--dsw-alias-label-secondary)}
.rt-subtab.on{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);font-weight:600}
.rt-sevbar{width:3px;border-radius:2px;align-self:stretch;flex:none;margin-right:2px}
/* \u2500\u2500 Fold level hierarchy \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
   L1 fold head .rt-sec: full width, no radius, no border, left color bar, deep background -- always "flat"
   L2 content card .rt-atest/.rt-hit/.rt-cred/.rt-evi: inset, bordered, rounded -- stands up
   L3 detail/long text .rt-clip-body / .rt-evi-body: no border, lightest, monospace
   L4 child container .rt-sec-body: left indent + vertical guide line, saying it "belongs to the head above"
   \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.rt-sec-wrap{margin:0}
.rt-sec{display:flex;align-items:center;gap:8px;padding:7px 12px 7px 9px;cursor:pointer;
  background:var(--dsw-alias-bg-layer-2);border-left:3px solid var(--dsw-alias-border-l2);
  border-top:1px solid var(--dsw-alias-border-l1);user-select:none;outline:none}
.rt-sec:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-sec:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-sec.flat{cursor:default}
.rt-sec.flat:hover{background:var(--dsw-alias-bg-layer-2)}
.rt-sec-caret{flex:none;width:11px;font-size:10px;color:var(--dsw-alias-label-secondary);text-align:center}
.rt-sec-title{font-weight:600;font-size:13px;white-space:nowrap}
.rt-sec-count{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-sec-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-sec-right{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap;flex:none}
.rt-sec.t-stage{border-left-color:#8b5cf6}
.rt-sec.t-target{border-left-color:#0ea5e9}
.rt-sec.t-folder{border-left-color:#64748b}
.rt-sec.t-test{border-left-color:#10b981}
.rt-sec.t-queue{border-left-color:#f59e0b}
.rt-sec.t-past{border-left-color:#94a3b8}
.rt-sec-body{margin-left:12px;border-left:1px solid var(--dsw-alias-border-l1);padding:7px 0 3px 10px}
.rt-sec-body>.rt-atest:last-child,.rt-sec-body>.rt-hit:last-child{margin-bottom:2px}
/* Long-text fold (L3): a 2-line fading preview by default, height-capped scrolling once expanded */
.rt-clip{margin-top:6px}
.rt-clip-head{display:flex;align-items:center;gap:6px}
.rt-clip-label{font-size:11px;color:var(--dsw-alias-label-secondary);font-weight:600}
.rt-clip-body{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.65;white-space:pre-wrap;
  word-break:break-word;background:var(--dsw-alias-bg-base);border-radius:5px;padding:6px 8px;margin-top:3px}
.rt-clip:not(.open) .rt-clip-body{max-height:46px;overflow:hidden;
  -webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}
.rt-clip.open .rt-clip-body{max-height:340px;overflow:auto}
.rt-flow{padding:10px 12px 16px}
.rt-flow-start,.rt-flow-end{font-size:11.5px;color:var(--dsw-alias-label-secondary);padding:4px 0}
.rt-flow-end{font-weight:600;color:var(--dsw-alias-label-primary)}
.rt-flow-link{display:flex;align-items:center;gap:8px;padding:3px 0 3px 10px}
.rt-flow-arrow{color:var(--dsw-alias-border-l2);font-size:11px;flex:none}
.rt-flow-action{font-size:11.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-flow-action.inferred{opacity:.7;font-style:italic}
.rt-flow-node{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:8px;
  padding:8px 11px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;outline:none}
.rt-flow-node:hover{border-color:var(--dsw-alias-border-l2)}
.rt-flow-node:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-flow-node.overflow{border-left-color:#94a3b8;opacity:.75}
.rt-flow-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-flow-idx{width:18px;height:18px;border-radius:50%;background:#10b981;color:#fff;font-size:11px;font-weight:700;
  display:inline-flex;align-items:center;justify-content:center;flex:none}
.rt-flow-node.overflow .rt-flow-idx{background:#94a3b8}
.rt-flow-name{font-weight:600;font-size:13px}
.rt-flow-pts{margin-left:auto;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;font-weight:700;color:#065f46;
  background:#a7f3d0;border:1px solid #10b98155;border-radius:10px;padding:0 8px;white-space:nowrap}
.rt-flow-pts.off{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.rt-flow-times{font-size:11px;color:var(--dsw-alias-label-secondary)}
.rt-flow-target{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;margin-top:4px;word-break:break-all;
  color:var(--dsw-alias-label-secondary)}
.rt-flow-gain{font-size:12px;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-flow-detail{margin-top:7px;padding-top:7px;border-top:1px dashed var(--dsw-alias-border-l1)}
.rt-hflow-wrap{flex:1;min-height:0;display:flex;flex-direction:column;overflow:auto}
.rt-hflow{display:flex;align-items:center;gap:0;padding:16px 12px;overflow-x:auto;flex-wrap:nowrap}
.rt-hflow-item{display:flex;align-items:center;flex:none}
.rt-hflow-start,.rt-hflow-end{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;padding:0 4px}
.rt-hflow-end{font-weight:600;color:var(--dsw-alias-label-primary)}
.rt-hflow-arrow{color:var(--dsw-alias-border-l2);padding:0 5px;font-size:13px;flex:none}
.rt-hflow-node{display:flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-border-l1);
  border-left:3px solid #10b981;border-radius:7px;padding:5px 8px;background:var(--dsw-alias-bg-layer-2);
  cursor:pointer;white-space:nowrap;outline:none}
.rt-hflow-node:hover{border-color:var(--dsw-alias-border-l2)}
.rt-hflow-node:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-hflow-node.overflow{border-left-color:#94a3b8;opacity:.72}
.rt-hflow-node.open{border-color:var(--dsw-alias-brand-primary)}
.rt-hflow-pts{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border-radius:8px;padding:0 6px}
.rt-hflow-node.overflow .rt-hflow-pts{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}
.rt-hflow-name{font-size:11.5px}
.rt-hflow-n{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.rt-rep-list{padding:10px 12px 14px}
.rt-rep-tools{display:flex;gap:6px;justify-content:flex-end;margin-bottom:8px}
.rt-rep{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:8px;
  padding:9px 11px;margin-bottom:10px;background:var(--dsw-alias-bg-layer-2)}
.rt-rep-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rt-rep-idx{font-size:15px;color:#10b981;font-weight:700;flex:none}
.rt-rep-name{font-weight:600;font-size:13px}
.rt-rep-meta{font-size:12px;margin-top:4px;color:var(--dsw-alias-label-secondary);word-break:break-word}
.rt-rep-meta b{color:var(--dsw-alias-label-primary);font-weight:600;margin-right:2px}
.rt-rep-missing{font-size:11.5px;color:var(--dsw-alias-state-error-primary);margin-top:6px;
  border:1px dashed var(--dsw-alias-state-error-primary);border-radius:5px;padding:5px 8px}
.rt-rep-req{margin-top:7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;overflow:hidden}
.rt-rep-req-head{display:flex;align-items:center;gap:7px;padding:4px 8px;font-size:11.5px;font-weight:600;
  background:var(--dsw-alias-bg-layer-1);border-bottom:1px solid var(--dsw-alias-border-l1)}
.rt-rep-http{margin:0;padding:8px 10px;font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;max-height:240px;overflow:auto;background:var(--dsw-alias-bg-base)}
/* \u2500\u2500 "Where did this step come from" in the report: action steps / commands / credentials / tunnel \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.rt-rep-trace{margin-top:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;padding:8px 10px;
  background:var(--dsw-alias-bg-base)}
.rt-rep-trace-head{display:flex;align-items:center;gap:7px;margin-bottom:5px}
.rt-rep-trace-title{font-weight:600;font-size:12.5px}
.rt-rep-trace-how{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:6px}
.rt-rep-step{border-left:2px solid var(--dsw-alias-border-l1);padding:2px 0 6px 9px;margin-bottom:6px}
.rt-rep-step-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.rt-rep-step-no{width:17px;height:17px;border-radius:50%;background:var(--dsw-alias-label-primary,#111);color:var(--dsw-alias-label-primary-inverted,var(--dsw-alias-bg-layer-1,#fff));
  font-size:10.5px;display:flex;align-items:center;justify-content:center;flex:none}
.rt-rep-step-title{font-weight:600;font-size:12.5px}
.rt-rep-step-detail{font-size:12px;color:var(--dsw-alias-label-secondary);margin-top:2px}
.rt-rep-step-cmd{font-size:11.5px;margin-top:4px;display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap}
.rt-rep-step-cmd .rt-mono{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);
  border-radius:5px;padding:2px 6px;word-break:break-all}
.rt-rep-step-result{font-size:11.5px;margin-top:3px;word-break:break-word}
.rt-rep-src{margin-top:6px;padding-top:6px;border-top:1px dashed var(--dsw-alias-border-l1)}
.rt-rep-src-title{font-weight:600;font-size:12px;margin-bottom:3px}
/* \u2500\u2500 Full-chain attack path graph \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.rt-ap{padding:10px 12px 18px;overflow:auto}
.rt-ap-stage{margin-bottom:2px}
.rt-ap-head{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--dsw-alias-bg-layer-2);
  border-left:4px solid #64748b;border-top:1px solid var(--dsw-alias-border-l1);border-radius:6px 6px 0 0}
.rt-ap-no{width:20px;height:20px;border-radius:5px;color:#fff;font-size:11px;font-weight:700;flex:none;
  display:inline-flex;align-items:center;justify-content:center}
.rt-ap-name{font-weight:700;font-size:13.5px}
.rt-ap-en{font-size:10px;color:var(--dsw-alias-label-secondary);letter-spacing:.3px}
.rt-ap-phase{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-goal{display:flex;align-items:baseline;gap:8px;padding:6px 10px 6px 9px;font-size:12px;
  border-left:4px solid #64748b;background:var(--dsw-alias-bg-layer-1)}
.rt-ap-goal-tag{font-size:10.5px;font-weight:700;border:1px solid;border-radius:4px;padding:0 5px;white-space:nowrap;flex:none}
.rt-ap-result{padding:7px 10px 3px;border-left:4px solid transparent}
.rt-ap-result-head{display:flex;align-items:center;gap:8px;margin-bottom:5px;flex-wrap:wrap}
.rt-ap-pts{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border:1px solid #10b98155;border-radius:10px;padding:0 7px;white-space:nowrap}
.rt-ap-pts.off{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
/* Hits capped per service or self-built and therefore unscored: the score is greyed out (+0) so it does not look like points were added */
.rt-ap-pts.uncounted{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border-color:var(--dsw-alias-border-l1)}
.rt-ap-nth{font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-hit{border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #10b981;border-radius:6px;
  padding:6px 9px;margin-bottom:5px;background:var(--dsw-alias-bg-layer-2);cursor:pointer;outline:none}
.rt-ap-hit:hover{border-color:var(--dsw-alias-border-l2)}
.rt-ap-hit:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-ap-hit.overflow{border-left-color:#94a3b8;opacity:.75}
.rt-ap-hit-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.rt-ap-hit-name{font-weight:600;font-size:12.5px}
.rt-ap-hit-target{font-family:ui-monospace,Menlo,monospace;font-size:11px;color:var(--dsw-alias-label-secondary);
  margin-left:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:46%}
.rt-ap-act{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:3px}
.rt-ap-act.inferred{font-style:italic;opacity:.75}
.rt-ap-none{font-size:11.5px;color:var(--dsw-alias-label-secondary);padding:2px 0 4px}
.rt-ap-trans{display:flex;align-items:center;gap:7px;padding:2px 0 2px 14px}
.rt-ap-trans-t{font-size:11px;color:var(--dsw-alias-label-secondary)}
/* Lateral path graph */
.rt-ap-h{display:flex;align-items:stretch;padding:10px 12px 14px;overflow-x:auto;flex:1;min-height:0}
.rt-ap-col{display:flex;align-items:stretch;flex:none}
.rt-ap-col-arrow{align-self:center;color:var(--dsw-alias-border-l2);padding:0 6px;font-size:12px;flex:none}
.rt-hcol{width:228px;display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l1);
  border-top:3px solid #64748b;border-radius:7px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.rt-hcol-goal{font-size:11px;color:var(--dsw-alias-label-secondary);padding:5px 8px;line-height:1.45;
  border-bottom:1px solid var(--dsw-alias-border-l1);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rt-hcol-body{padding:6px 8px;flex:1;min-height:0;overflow:auto}
.rt-hcol-hit{display:flex;align-items:center;gap:5px;font-size:11px;margin-bottom:3px}
.rt-hcol-hit.off{opacity:.6}
.rt-hcol-pts{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;font-weight:700;color:#065f46;background:#a7f3d0;
  border-radius:7px;padding:0 5px;flex:none}
.rt-hcol-hit.off .rt-hcol-pts{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}
.rt-hcol-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-hcol-none{font-size:11px;color:var(--dsw-alias-label-secondary)}
.rt-hcol-secs{display:flex;flex-wrap:wrap;gap:3px;margin-top:6px}
.rt-hcol-sec{font-size:10px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);
  border-radius:4px;padding:0 4px}
.rt-hcol-attck{font-family:ui-monospace,Menlo,monospace;font-size:9.5px;color:var(--dsw-alias-label-secondary);
  padding:4px 8px;border-top:1px solid var(--dsw-alias-border-l1);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-ap-cum{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.rt-ap-sub{font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);margin:6px 0 3px}
.rt-ap-assets,.rt-ap-tunnels{display:flex;flex-direction:column;gap:3px}
.rt-ap-asset{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:3px 6px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1)}
.rt-ap-tunnel{display:flex;align-items:center;gap:6px;font-size:11.5px;padding:4px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-left:3px solid #f59e0b}
.rt-hcol-sub{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-bottom:2px;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:flex;gap:5px;align-items:center}
.rt-hcol-sub.off{opacity:.6}
.rt-hit-row{display:flex;flex-wrap:wrap;align-items:center;gap:2px 7px;font-size:11.5px;padding:4px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);margin-bottom:3px}
/* Assets and content both wrap: long domains, long passwords and long results always wrap instead of being cut off with an ellipsis */
.rt-hit-asset{font-family:ui-monospace,Menlo,monospace;font-weight:600;flex:0 1 auto;max-width:100%;
  overflow-wrap:anywhere;word-break:break-word}
.rt-hit-txt{flex:1 1 100%;color:var(--dsw-alias-label-primary);line-height:1.55;
  white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word}
.rt-hit-txt.none{color:var(--dsw-alias-state-error-primary)}
.rt-hit-row .rt-hit-time{flex:none;margin-left:auto}
/* Accounts we registered or built ourselves: kept as a trace but not scored, and the whole row is dimmed */
.rt-hit-row.self-created{opacity:.72;border-left:3px solid #ef444488}
/* Duplicate accounts / database privileges on the same asset and port: that service is already maxed out, so no score (trace only) */
.rt-hit-row.service-capped{opacity:.72;border-left:3px solid #f59e0b88}
.rt-hit-row.service-capped .rt-hit-idx{background:#f59e0b}
.rt-rep-group{margin-bottom:14px}
.rt-rep-stage{display:flex;align-items:center;gap:8px;padding:7px 10px;margin-bottom:7px;
  background:var(--dsw-alias-bg-layer-2);border-left:4px solid #64748b;border-radius:6px;
  cursor:pointer;outline:none;user-select:none}
.rt-rep-stage:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-rep-stage:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-rep-no{width:20px;height:20px;border-radius:5px;color:#fff;font-size:11px;font-weight:700;flex:none;
  display:inline-flex;align-items:center;justify-content:center}
.rt-rep-stage-name{font-weight:700;font-size:13px}
.rt-rep-stage-n{font-size:11px;color:var(--dsw-alias-label-secondary)}
/* The header must still show at a glance "how many points this stage took", so the score stays on the head */
.rt-rep-pts{font-size:11px;font-weight:600;padding:1px 6px;border-radius:5px;border:1px solid transparent;flex:none}
.rt-rep-body{padding-left:6px}
/* \u2500\u2500 Knowledge base (POC/EXP) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */
.rt-kb-filter{display:flex;align-items:center;gap:7px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
/* Knowledge base category overview: one row of tags; click one to filter by that category */
.rt-kb-cats{display:flex;flex-wrap:wrap;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
/* Knowledge base group header (one per group when grouping by category) */
.rt-kb-cat{display:flex;align-items:center;gap:7px;padding:7px 10px;background:var(--dsw-alias-bg-layer-2);
  border-bottom:1px solid var(--dsw-alias-border-l1);position:sticky;top:0;z-index:1}
.rt-kb-cat-name{font-weight:600;font-size:12.5px}
/* Skill availability badge (skill library tab) */
.rt-avail{display:inline-block;padding:0 5px;border-radius:4px;font-size:10.5px;white-space:nowrap;
  border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.rt-avail-available{color:#10b981;border-color:#10b98155;background:#10b9811a}
.rt-avail-broken{color:#ef4444;border-color:#ef444455;background:#ef44441a}
.rt-avail-unknown{color:#94a3b8;border-color:#94a3b855;background:#94a3b81a}
/* Version / update dialog */
.rt-modal{position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center}
.rt-modal-box{width:min(560px,92vw);max-height:80vh;overflow:auto;background:var(--dsw-alias-bg-layer-1);
  border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:14px 16px;font-size:12.5px;line-height:1.7;
  box-shadow:0 18px 48px rgba(0,0,0,.35);color:var(--dsw-alias-label-primary)}
.rt-modal-box .rt-kv b{min-width:76px}
.rt-kb-check{display:flex;align-items:center;gap:5px;font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer}
.rt-kb{border:1px solid var(--dsw-alias-border-l1);border-radius:7px;margin:0 0 8px;overflow:hidden;
  background:var(--dsw-alias-bg-layer-2)}
.rt-kb.open{border-color:var(--dsw-alias-brand-primary)}
.rt-kb-head{display:flex;align-items:center;gap:7px;padding:7px 9px;cursor:pointer;outline:none;flex-wrap:wrap}
.rt-kb-head:hover{background:var(--dsw-alias-bg-layer-1)}
.rt-kb-head:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}
.rt-kb-title{font-weight:600;font-size:12.5px;overflow-wrap:anywhere}
.rt-kb-kind{font-size:10px;font-weight:700;letter-spacing:.4px;padding:1px 5px;border-radius:4px;
  color:#fff;background:#64748b;flex:none}
.rt-kb-kind.k-exp{background:#ef4444}
.rt-kb-kind.k-poc{background:#f59e0b}
.rt-kb-kind.k-template{background:#8b5cf6}
.rt-kb-kind.k-script{background:#0ea5e9}
.rt-kb-kind.k-payload{background:#10b981}
.rt-kb-sub{font-size:11px;color:var(--dsw-alias-label-secondary);padding:0 9px 7px;overflow-wrap:anywhere}
.rt-kb-body{padding:0 9px 9px}
.rt-kb-actions{display:flex;gap:6px;margin:7px 0}
.rt-kb-body .rt-kv span{overflow-wrap:anywhere;word-break:break-word}
/* Local nuclei template hits: the path must be fully visible (so it can be copied into a command and run as is) */
.rt-kb-tpl{margin-top:12px;border-top:1px dashed var(--dsw-alias-border-l1);padding-top:8px}
.rt-kb-tpl-row{display:flex;align-items:center;gap:7px;font-size:11.5px;padding:3px 7px;border-radius:5px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);margin-bottom:3px}
.rt-kb-tpl-path{flex:0 1 auto;font-weight:600;overflow-wrap:anywhere}
.rt-kb-tpl-name{flex:1 1 auto;min-width:0;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.rt-md{flex:1;overflow:auto;margin:0;padding:14px 16px;font-family:ui-monospace,Menlo,monospace;font-size:12.5px;
  line-height:1.65;white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-base)}
.rt-weblink{display:block;font-size:11.5px;margin-top:1px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rt-shots{margin:8px 0 4px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;
  background:var(--dsw-alias-bg-layer-1)}
.rt-shots-head{display:flex;align-items:baseline;gap:8px;font-size:11.5px;margin-bottom:6px}
.rt-shots-n{color:var(--dsw-alias-label-secondary)}
.rt-shot-row{display:flex;gap:8px;flex-wrap:wrap}
.rt-shot{display:flex;flex-direction:column;gap:3px;max-width:220px}
.rt-shot-thumb{border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:#0b1020;
  object-fit:contain;display:block;width:auto;max-width:216px}
.rt-shot-loading{display:flex;align-items:center;justify-content:center;width:150px;font-size:11px;
  color:var(--dsw-alias-label-secondary)}
.rt-shot-cap{display:flex;align-items:center;gap:5px;font-size:10.5px;overflow-wrap:anywhere}
.rt-shot-label{color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px}
.rt-shot-zoom{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.82);display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:10px;cursor:zoom-out;padding:18px}
.rt-shot-zoom img{max-width:96vw;max-height:86vh;border-radius:6px;box-shadow:0 18px 48px rgba(0,0,0,.5)}
.rt-shot-zoom-cap{color:#e5e7eb;font-size:12px;text-align:center;max-width:90vw;overflow-wrap:anywhere}`;
  const isFullWindow = () => {
    try {
      return String(window.location.hash || "") === "#redteam-full";
    } catch {
      return false;
    }
  };
  const api = (req) => fetch(apiUrl("/redteam/api"), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...req.op === "ordinaryInstall" || req.op === "manageEngagements" ? { "x-purge-action": req.op } : {}
    },
    body: JSON.stringify(req)
  }).then(async (res) => {
    const text = await res.text().catch(() => "");
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      return {
        ok: false,
        error: res.status + " non-json: " + String(text).slice(0, 120)
      };
    }
    if (!res.ok) {
      return Object.assign({}, data || {}, {
        ok: false,
        error: data && (data.error || data.message) || res.status + " " + res.statusText
      });
    }
    return data;
  });
  let ui = { open: true, tab: "assets" };
  const subs = /* @__PURE__ */ new Set();
  const setUI = (patch) => {
    ui = Object.assign({}, ui, patch);
    const snap = Object.assign({}, ui);
    for (const f of Array.from(subs)) {
      try {
        f(snap);
      } catch {
      }
    }
  };
  let dockWidthTag = null;
  const setDockWidth = () => {
  };
  const useUI = () => {
    const [st, setSt] = import_react2.default.useState(() => Object.assign({}, ui));
    import_react2.default.useEffect(() => {
      const f = (snap) => setSt(Object.assign({}, snap || ui));
      subs.add(f);
      setSt(Object.assign({}, ui));
      return () => {
        subs.delete(f);
      };
    }, []);
    return st;
  };
  const POC_CAT_NAME = {
    rce: "Remote command execution",
    deserialization: "Deserialization",
    "file-upload": "File upload getshell",
    sqli: "SQL injection",
    unauthorized: "Unauthorized access",
    "auth-bypass": "Auth bypass / broken access control",
    "weak-password": "Weak password / brute force",
    ssrf: "SSRF",
    xxe: "XXE",
    "path-traversal": "Path traversal / arbitrary file read",
    "info-leak": "Information disclosure",
    privesc: "Privilege escalation / lateral",
    tunnel: "Tunnel / proxy",
    other: "Other"
  };
  const POC_CAT_ORDER = Object.keys(POC_CAT_NAME);
  const ROLE_LABEL = {
    plan: "Main session (commander)",
    recon: "Recon",
    assess: "Asset inventory",
    "vuln-scan": "Vulnerability discovery",
    exploit: "Exploitation",
    internal: "Internal network penetration"
  };
  const fmt = (s) => s ? String(s).replace("T", " ").slice(0, 16) : "\u2014";
  const shotCache = /* @__PURE__ */ new Map();
  const shotLoading = /* @__PURE__ */ new Map();
  const shotSrc = (eng, id) => shotCache.get(eng + ":" + id) || null;
  const loadShot = (eng, id) => {
    const key = eng + ":" + id;
    if (shotCache.has(key) || shotLoading.has(key)) return;
    const p = api({ op: "shotData", engagement: eng, id }).then((r) => {
      shotCache.set(
        key,
        r && r.base64 ? "data:" + (r.mime || "image/png") + ";base64," + r.base64 : ""
      );
      shotLoading.delete(key);
      const snap = Object.assign({}, ui);
      for (const f of Array.from(subs)) {
        try {
          f(snap);
        } catch {
        }
      }
    }).catch(() => {
      shotLoading.delete(key);
    });
    shotLoading.set(key, p);
  };
  const SHOT_KIND = {
    screenshot: "On-site screenshot",
    card: "Evidence excerpt generated from records"
  };
  const ShotImage = ({ eng, shot, height }) => {
    const [zoom, setZoom] = import_react2.default.useState(false);
    const src = shotSrc(eng, shot.id);
    if (src === null) {
      loadShot(eng, shot.id);
    }
    const card = shot.kind === "card";
    return h2(
      "div",
      { className: "rt-shot" },
      src === null ? h2(
        "div",
        {
          className: "rt-shot-thumb rt-shot-loading",
          style: { height: (height || 96) + "px" }
        },
        "Loading..."
      ) : h2("img", {
        className: "rt-shot-thumb",
        src,
        alt: shot.label || "Evidence " + shot.id,
        style: { height: (height || 96) + "px", cursor: "zoom-in" },
        onClick: () => setZoom(true)
      }),
      h2(
        "div",
        { className: "rt-shot-cap" },
        h2(
          "span",
          {
            className: "rt-tag " + (card ? "rt-tag-warn" : "rt-tag-live"),
            title: card ? "Evidence excerpt generated from that day's records, not an on-site screenshot -- the report flags it the same way" : "On-site screenshot"
          },
          SHOT_KIND[shot.kind] || shot.kind || "Evidence"
        ),
        h2(
          "span",
          { className: "rt-shot-label", title: shot.label || shot.note || "" },
          shot.label || shot.target || "#" + shot.id
        )
      ),
      zoom ? h2(
        "div",
        { className: "rt-shot-zoom", onClick: () => setZoom(false) },
        h2("img", { src, alt: shot.label || "" }),
        h2(
          "div",
          { className: "rt-shot-zoom-cap" },
          (shot.label || shot.target || "") + (card ? "  \xB7  generated from that day's records (not an on-site screenshot)" : "") + (shot.captured_at ? "  \xB7  " + fmt(shot.captured_at) : "") + "  \xB7  click anywhere to close"
        )
      ) : null
    );
  };
  const ShotStrip = ({ eng, shots, total, title }) => {
    const list = shots || [];
    if (list.length === 0) return null;
    return h2(
      "div",
      { className: "rt-shots" },
      h2(
        "div",
        { className: "rt-shots-head" },
        h2("b", null, title || "Evidence screenshots"),
        h2(
          "span",
          { className: "rt-shots-n" },
          "Showing " + list.length + " shots" + (total && total > list.length ? " (" + total + " in total for this score item, representative images shown)" : "")
        )
      ),
      h2(
        "div",
        { className: "rt-shot-row" },
        list.map(
          (sh) => h2(ShotImage, { key: "sh" + sh.id, eng, shot: sh })
        )
      )
    );
  };
  const fmtShort = (s) => {
    const t = String(s || "").replace("T", " ");
    return t.length >= 16 ? t.slice(5, 16) : t || "\u2014";
  };
  const provLabel = (p) => p === "passive" ? "Passive" : p === "active" ? "Active" : "Unknown";
  const clickable = (onActivate, options = {}) => {
    const props = {
      role: "button",
      tabIndex: 0,
      onClick: onActivate,
      onKeyDown: (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onActivate(e);
        }
      }
    };
    if (options.label !== void 0)
      props["aria-label"] = String(options.label);
    if (options.expanded !== void 0)
      props["aria-expanded"] = options.expanded ? "true" : "false";
    return props;
  };
  const copyText = async (text) => {
    const value = text === void 0 || text === null ? "" : String(text);
    if (value === "") return false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch (e) {
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const okFlag = document.execCommand("copy");
      document.body.removeChild(ta);
      return okFlag === true;
    } catch (e) {
      return false;
    }
  };
  const copyWithFeedback = async (text, label, onResult) => {
    const okFlag = await copyText(text);
    const message = okFlag ? "Copied: " + label : "Copy failed (the browser did not grant clipboard access) -- select the text and copy it manually";
    if (typeof onResult === "function") onResult(okFlag, message);
    return okFlag;
  };
  function ProvTag(props) {
    if (!props.p) return h2("span", { className: "rt-tag" }, "Unknown");
    return h2(
      "span",
      { className: "rt-tag rt-tag-" + props.p },
      provLabel(props.p)
    );
  }
  const TEST_LABEL = {
    untested: "Untested",
    testing: "In test",
    tested: "Tested",
    blocked: "Banned",
    abandoned: "Abandoned",
    no_surface: "No attack surface"
  };
  const PRI_LABEL = { high: "High", medium: "Medium", low: "Low" };
  function PriTag(props) {
    if (!props.p) return h2("span", { className: "rt-tag" }, "Unrated");
    return h2(
      "span",
      { className: "rt-pri rt-pri-" + props.p, title: props.title || "" },
      PRI_LABEL[props.p] || props.p
    );
  }
  function TestTag(props) {
    const st = props.s || "untested";
    return h2(
      "span",
      { className: "rt-test rt-test-" + st },
      TEST_LABEL[st] || st
    );
  }
  function AssetsTab(props) {
    const eng = props.engagement;
    const snapshot = props.snapshot;
    const refreshKey = props.refreshKey || 0;
    const onRefresh = props.onRefresh;
    const [view, setView] = import_react2.default.useState("list");
    const [cidr, setCidr] = import_react2.default.useState(null);
    const [q, setQ] = import_react2.default.useState("");
    const [qApplied, setQApplied] = import_react2.default.useState("");
    const [service, setService] = import_react2.default.useState("");
    const [port, setPort] = import_react2.default.useState("");
    const [prov, setProv] = import_react2.default.useState("");
    const [testStatus, setTestStatus] = import_react2.default.useState("");
    const [priority, setPriority] = import_react2.default.useState("");
    const [scope, setScope] = import_react2.default.useState("");
    const [assetState, setAssetState] = import_react2.default.useState("");
    const [sort, setSort] = import_react2.default.useState("priority");
    const [showAll, setShowAll] = import_react2.default.useState(null);
    const [state, setState] = import_react2.default.useState({
      loading: false,
      error: null,
      total: 0,
      items: []
    });
    const [domains, setDomains] = import_react2.default.useState(null);
    const [web, setWeb] = import_react2.default.useState(null);
    const [openId, setOpenId] = import_react2.default.useState(null);
    const [detail, setDetail] = import_react2.default.useState(null);
    const sideCollapse = useCollapse("assets-side:" + eng);
    const seq = import_react2.default.useRef(0);
    const onData = props.onData;
    import_react2.default.useEffect(() => {
      if (!eng) return;
      const my = ++seq.current;
      setState((s) => Object.assign({}, s, { loading: true, error: null }));
      api({
        op: "assets",
        engagement: eng,
        cidr: cidr || void 0,
        q: qApplied || void 0,
        service: service || void 0,
        port: port || void 0,
        provenance: prov || void 0,
        test_status: testStatus || void 0,
        priority: priority || void 0,
        scope: scope || void 0,
        state: assetState || void 0,
        sort,
        limit: 400
      }).then(
        (r) => {
          if (my !== seq.current) return;
          if (!r || r.ok === false) {
            setState({
              loading: false,
              error: r && r.error || "Query failed",
              total: 0,
              items: []
            });
            return;
          }
          setState({
            loading: false,
            error: null,
            total: r.total,
            items: r.items || []
          });
          if (onData) onData();
        },
        (e) => {
          if (my === seq.current)
            setState({
              loading: false,
              error: String(e && e.message || e),
              total: 0,
              items: []
            });
        }
      );
    }, [
      eng,
      cidr,
      qApplied,
      service,
      port,
      prov,
      testStatus,
      priority,
      scope,
      assetState,
      sort,
      refreshKey
    ]);
    import_react2.default.useEffect(() => {
      if (!eng || view !== "domain") return;
      setDomains(null);
      api({ op: "domains", engagement: eng, cidr: cidr || void 0 }).then(
        (r) => setDomains(r && r.items || []),
        () => setDomains([])
      );
    }, [eng, view, cidr, refreshKey]);
    import_react2.default.useEffect(() => {
      if (!eng || view !== "web") return;
      setWeb(null);
      api({ op: "web", engagement: eng, cidr: cidr || void 0 }).then(
        (r) => setWeb(r && r.items || []),
        () => setWeb([])
      );
    }, [eng, view, cidr, refreshKey]);
    const toggleRow = (id) => {
      if (openId === id) {
        setOpenId(null);
        setDetail(null);
        return;
      }
      setOpenId(id);
      setDetail(null);
      api({ op: "asset", engagement: eng, id }).then(
        (r) => {
          if (r && r.ok && r.asset) setDetail(r.asset);
        },
        () => {
        }
      );
    };
    const segs = snapshot && snapshot.segments || [];
    const sideChildren = [];
    sideChildren.push(
      h2(
        "div",
        Object.assign(
          {
            key: "all",
            className: "rt-seg" + (cidr === null && view !== "testing" ? " on" : "")
          },
          clickable(
            () => {
              setView("list");
              setCidr(null);
            },
            {
              label: "All C segments",
              expanded: cidr === null && view !== "testing"
            }
          )
        ),
        h2("div", { className: "rt-seg-cidr" }, "All C segments"),
        h2("div", { className: "rt-seg-meta" }, segs.length + " segments")
      )
    );
    sideChildren.push(
      h2(
        "div",
        Object.assign(
          {
            key: "testing",
            className: "rt-seg" + (view === "testing" ? " on" : ""),
            title: "Scans / probes currently running, with progress (auto-refresh every 5s)"
          },
          clickable(
            () => {
              setView("testing");
              setCidr(null);
            },
            { label: "Current test", expanded: view === "testing" }
          )
        ),
        h2(
          "div",
          {
            className: "rt-seg-cidr",
            style: { display: "flex", alignItems: "baseline", gap: 5 }
          },
          h2(
            "span",
            {
              className: "rt-scope rt-scope-testing",
              title: "Current test (neither internal nor external)"
            },
            "T"
          ),
          h2("span", { style: { flex: 1 } }, "Current test")
        ),
        h2(
          "div",
          { className: "rt-seg-meta" },
          "Scans and probes currently running"
        )
      )
    );
    const segBlock = (title, list, kind) => {
      const open = sideCollapse.isOpen("scope:" + kind, true);
      const toggle = sideCollapse.toggle("scope:" + kind, true);
      const out = [
        h2(
          "div",
          {
            key: "h" + kind,
            className: "rt-sidehead rt-sidehead-btn",
            role: "button",
            tabIndex: 0,
            "aria-expanded": open ? "true" : "false",
            title: (open ? "Collapse this group" : "Expand this group") + " (and switch back to the asset list)",
            onClick: () => {
              setView("list");
              toggle();
            },
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setView("list");
                toggle(e);
              }
            }
          },
          h2("span", { className: "rt-sec-caret" }, open ? "\u25BE" : "\u25B8"),
          h2(
            "span",
            { className: "rt-scope rt-scope-" + kind },
            kind === "internal" ? "Internal" : "External"
          ),
          h2("span", null, title + " \xB7 " + list.length + " C segments"),
          h2("span", { className: "rt-spacer" }),
          h2(
            "span",
            { style: { fontWeight: 400 } },
            list.reduce((n, x) => n + (x.assets || 0), 0) + " assets"
          )
        )
      ];
      if (!open) return out;
      for (const s of list) {
        out.push(
          h2(
            "div",
            Object.assign(
              {
                key: s.cidr,
                className: "rt-seg" + (cidr === s.cidr ? " on" : ""),
                title: (s.org || "Unknown owner") + " \xB7 live " + (s.live || 0) + "/" + (s.assets || 0) + " hosts"
              },
              clickable(
                () => {
                  setView("list");
                  setCidr(s.cidr);
                },
                {
                  label: "Filter C segment " + s.cidr,
                  expanded: cidr === s.cidr && view !== "testing"
                }
              )
            ),
            h2(
              "div",
              {
                className: "rt-seg-cidr",
                style: { display: "flex", alignItems: "baseline", gap: 5 }
              },
              h2(
                "span",
                { className: "rt-scope rt-scope-" + kind },
                kind === "internal" ? "I" : "E"
              ),
              h2("span", { style: { flex: 1 } }, s.cidr),
              h2(
                "span",
                {
                  className: "rt-seg-meta",
                  style: { margin: 0, whiteSpace: "nowrap" }
                },
                s.assets + " hosts"
              )
            )
          )
        );
      }
      return out;
    };
    const segExternal = segs.filter((x) => x.scope !== "internal");
    const segInternal = segs.filter((x) => x.scope === "internal");
    if (segExternal.length)
      sideChildren.push(
        ...segBlock("External assets", segExternal, "external")
      );
    if (segInternal.length)
      sideChildren.push(
        ...segBlock("Internal assets", segInternal, "internal")
      );
    const side = h2("div", { className: "rt-side" }, sideChildren);
    const toolbar = h2(
      "div",
      { className: "rt-toolbar" },
      h2("input", {
        className: "rt-input",
        style: { flex: "1 1 150px" },
        placeholder: "Search IP / domain / fingerprint (Enter)",
        value: q,
        onChange: (e) => setQ(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") setQApplied(q);
        }
      }),
      h2(
        "button",
        { className: "rt-btn", onClick: () => setQApplied(q) },
        "Search"
      ),
      h2("input", {
        className: "rt-input",
        style: { width: "78px" },
        placeholder: "Service",
        value: service,
        onChange: (e) => setService(e.target.value)
      }),
      h2("input", {
        className: "rt-input",
        style: { width: "60px" },
        placeholder: "Port",
        value: port,
        onChange: (e) => setPort(e.target.value)
      }),
      h2(
        "select",
        {
          className: "rt-input",
          value: scope,
          onChange: (e) => setScope(e.target.value)
        },
        h2("option", { value: "" }, "Any scope"),
        h2("option", { value: "external" }, "External assets only"),
        h2("option", { value: "internal" }, "Internal assets only")
      ),
      h2(
        "select",
        {
          className: "rt-input",
          value: prov,
          onChange: (e) => setProv(e.target.value),
          title: "Filter by port provenance (no longer shown as its own column; visible in the detail view)"
        },
        h2("option", { value: "" }, "Any provenance"),
        h2("option", { value: "passive" }, "Passive only"),
        h2("option", { value: "active" }, "Active only")
      ),
      h2(
        "select",
        {
          className: "rt-input",
          value: priority,
          onChange: (e) => setPriority(e.target.value)
        },
        h2("option", { value: "" }, "Any attackability"),
        h2("option", { value: "high" }, "Easy (high)"),
        h2("option", { value: "medium" }, "Moderate (medium)"),
        h2("option", { value: "low" }, "Hard (low)")
      ),
      h2(
        "select",
        {
          className: "rt-input",
          value: testStatus,
          onChange: (e) => setTestStatus(e.target.value)
        },
        h2("option", { value: "" }, "Any test status"),
        h2("option", { value: "untested" }, "Untested"),
        h2("option", { value: "testing" }, "In test"),
        h2("option", { value: "tested" }, "Tested"),
        h2("option", { value: "blocked" }, "Banned"),
        h2("option", { value: "abandoned" }, "Abandoned"),
        h2("option", { value: "no_surface" }, "No attack surface")
      ),
      h2("div", { className: "rt-spacer" }),
      h2(
        "button",
        {
          className: "rt-btn",
          title: "Re-fetch the snapshot and the data for the current view",
          onClick: () => {
            if (onRefresh) onRefresh();
          }
        },
        "Refresh"
      ),
      h2(
        "button",
        {
          className: "rt-btn" + (view === "list" ? " rt-btn-primary" : ""),
          onClick: () => setView("list")
        },
        "List"
      ),
      h2(
        "button",
        {
          className: "rt-btn" + (view === "timeline" ? " rt-btn-primary" : ""),
          title: "View assets by discovery time (when it was found, how much came in on which day)",
          onClick: () => setView("timeline")
        },
        "Discovered"
      ),
      h2(
        "button",
        {
          className: "rt-btn" + (view === "domain" ? " rt-btn-primary" : ""),
          onClick: () => setView("domain")
        },
        "Domains"
      ),
      h2(
        "button",
        {
          className: "rt-btn" + (view === "web" ? " rt-btn-primary" : ""),
          onClick: () => setView("web")
        },
        "Web"
      )
    );
    const tests = snapshot && snapshot.tests || {};
    const snapStats = snapshot && snapshot.stats || {};
    const noFilter = !testStatus && !priority && !scope && !prov && !assetState && !cidr;
    const conclItem = (key, label, value, active, onClick) => h2(
      "span",
      Object.assign(
        {
          key,
          className: "rt-concl-i" + (active ? " on" : ""),
          title: "Click to filter / click again to clear"
        },
        clickable(onClick, {
          label: 'Filter by "' + label + '" (' + (value || 0) + ")",
          expanded: active
        })
      ),
      h2("b", null, String(value || 0)),
      h2("span", null, label)
    );
    const toggleTest = (v) => {
      setTestStatus((cur) => cur === v ? "" : v);
      setAssetState("");
    };
    const conclusion = h2(
      "div",
      { className: "rt-concl" },
      conclItem("all", "assets", snapStats.assets, noFilter, () => {
        setTestStatus("");
        setPriority("");
        setScope("");
        setProv("");
        setAssetState("");
        setCidr(null);
      }),
      conclItem(
        "live",
        "Live",
        snapStats.liveAssets,
        assetState === "live",
        () => {
          setAssetState((v) => v === "live" ? "" : "live");
          setTestStatus("");
        }
      ),
      conclItem(
        "untested",
        "Pending",
        tests.untested,
        testStatus === "untested",
        () => toggleTest("untested")
      ),
      conclItem(
        "testing",
        "In test",
        tests.testing,
        testStatus === "testing",
        () => toggleTest("testing")
      ),
      conclItem(
        "tested",
        "Tested",
        tests.tested,
        testStatus === "tested",
        () => toggleTest("tested")
      ),
      conclItem(
        "giveup",
        "Given up",
        (tests.abandoned || 0) + (tests.blocked || 0),
        testStatus === "abandoned,blocked",
        () => toggleTest("abandoned,blocked")
      ),
      h2("div", { className: "rt-spacer" }),
      h2(
        "select",
        {
          className: "rt-input",
          value: sort,
          onChange: (e) => setSort(e.target.value),
          title: "How the list is sorted"
        },
        h2("option", { value: "priority" }, "Sort: attackability first"),
        h2("option", { value: "todo" }, "Sort: pending first"),
        h2(
          "option",
          { value: "discovered" },
          "Sort: most recently discovered first"
        ),
        h2("option", { value: "ports" }, "Sort: most ports first"),
        h2("option", { value: "ip" }, "Sort: by IP")
      )
    );
    const head = h2(
      "div",
      { className: "rt-row head" },
      h2("span", null, "IP"),
      h2("span", null, "Ease"),
      h2("span", null, "Test status"),
      h2("span", null, "Open ports / services"),
      h2("span", null, "Fingerprint")
    );
    const rowNodes = [];
    for (const it of state.items) {
      const openPorts = it.ports.filter((p) => p.state === "open");
      const portText = openPorts.map((p) => p.port + (p.service ? "/" + p.service : "")).join(", ") || "\u2014";
      const fpText = it.fingerprints.map(
        (f) => [f.vendor, f.product, f.version].filter(Boolean).join(" ")
      ).join(" / ") || "\u2014";
      const shownPorts = openPorts.slice(0, 3).map((p) => p.port + (p.service ? "/" + p.service : "")).join(", ");
      const morePorts = openPorts.length > 3 ? " +" + (openPorts.length - 3) : "";
      rowNodes.push(
        h2(
          "div",
          Object.assign(
            {
              key: "r" + it.id,
              className: "rt-row"
            },
            clickable(() => toggleRow(it.id), {
              label: "Expand asset " + it.ip,
              expanded: openId === it.id
            })
          ),
          h2(
            "span",
            {
              className: "rt-mono",
              style: {
                display: "flex",
                alignItems: "baseline",
                gap: 4,
                flexWrap: "wrap"
              }
            },
            h2(
              "span",
              {
                className: "rt-scope rt-scope-" + (it.scope === "internal" ? "internal" : "external")
              },
              it.scope === "internal" ? "I" : "E"
            ),
            h2("span", {
              title: it.state === "live" ? "Live" : String(it.state),
              style: {
                width: 7,
                height: 7,
                borderRadius: "50%",
                flex: "none",
                marginTop: 4,
                background: it.state === "live" ? "#10b981" : "#94a3b8"
              }
            }),
            h2(
              "span",
              { style: { overflow: "hidden", textOverflow: "ellipsis" } },
              it.ip
            ),
            /* Discovery time sits on a second line under the IP: the IP column is narrow, so no extra column is opened (any width change would force the whole table to be retuned) */
            h2(
              "span",
              {
                style: {
                  fontSize: 10.5,
                  color: "var(--dsw-alias-label-secondary)",
                  whiteSpace: "nowrap"
                },
                title: "Discovered: " + (it.discovered_at ? fmt(it.discovered_at) : "not recorded") + (it.last_seen ? "\nLast collected: " + fmt(it.last_seen) : "")
              },
              it.discovered_at ? fmtShort(it.discovered_at) : "Discovery time unknown"
            )
          ),
          h2(
            "span",
            null,
            h2(PriTag, { p: it.priority, title: it.potential || "" })
          ),
          h2(
            "span",
            null,
            h2(TestTag, { s: it.test_status }),
            it.blocked_count ? h2(
              "span",
              {
                className: "rt-tag",
                style: {
                  color: "#ef4444",
                  borderColor: "#ef444455",
                  marginLeft: 4
                }
              },
              "Banned " + it.blocked_count
            ) : null
          ),
          h2("span", { title: portText }, (shownPorts || "\u2014") + morePorts),
          h2(
            "span",
            { title: fpText },
            fpText.length > 30 ? fpText.slice(0, 30) + "\u2026" : fpText
          )
        )
      );
      if (openId !== it.id) continue;
      const d = detail && detail.id === it.id ? detail : null;
      const portRows = [];
      const fpRows = [];
      const obsRows = [];
      if (d) {
        for (const p of d.ports || []) {
          if (p.state !== "open") continue;
          portRows.push(
            h2(
              "div",
              { key: "p" + p.port, className: "rt-kv" },
              h2("b", { className: "rt-mono" }, p.port + "/" + p.proto),
              h2(
                "span",
                null,
                [p.service, p.product, p.version].filter(Boolean).join(" ") || "Unknown service"
              ),
              p.url ? h2(
                "a",
                {
                  className: "rt-link",
                  href: p.url,
                  target: "_blank",
                  rel: "noreferrer",
                  title: p.url
                },
                p.title ? p.title : p.url
              ) : null,
              h2(ProvTag, { p: p.provenance })
            )
          );
        }
        for (const f of d.fingerprints || []) {
          fpRows.push(
            h2(
              "div",
              {
                key: "f" + (f.product || "") + (f.version || "") + (f.evidence || ""),
                className: "rt-kv"
              },
              h2("b", null, f.category || "\u2014"),
              h2(
                "span",
                null,
                [f.vendor, f.product, f.version].filter(Boolean).join(" ") + (f.evidence ? " (" + f.evidence + ")" : "")
              ),
              h2(ProvTag, { p: f.provenance })
            )
          );
        }
        for (const o of (d.observations || []).slice(0, 8)) {
          obsRows.push(
            h2(
              "div",
              {
                key: "o" + (o.attr || "") + (o.value || "") + (o.collected_at || ""),
                className: "rt-kv"
              },
              h2("b", null, o.attr || "\u2014"),
              h2(
                "span",
                null,
                (o.value || "") + " \xB7 " + (o.tool || "unknown tool") + " \xB7 " + fmt(o.collected_at)
              ),
              h2(ProvTag, { p: o.provenance })
            )
          );
        }
      }
      const all = showAll === it.id;
      const noteLines = d && d.test_notes ? d.test_notes.split("\n").filter(Boolean) : [];
      const inner = d ? h2(
        "div",
        null,
        /* the three must-read rows */
        h2(
          "div",
          { className: "rt-kv" },
          h2("b", null, "Test"),
          h2(
            "span",
            null,
            h2(TestTag, { s: d.test_status }),
            d.blocked_count ? h2(
              "span",
              {
                className: "rt-tag",
                style: {
                  marginLeft: 6,
                  color: "#ef4444",
                  borderColor: "#ef444455"
                }
              },
              "Banned " + d.blocked_count + " times"
            ) : null,
            h2(
              "span",
              {
                style: {
                  marginLeft: 8,
                  color: "var(--dsw-alias-label-secondary)"
                }
              },
              (d.test_updated_at ? fmt(d.test_updated_at) : "never tested") + (d.test_updated_by ? " \xB7 " + d.test_updated_by : "")
            )
          )
        ),
        h2(
          "div",
          { className: "rt-kv" },
          h2("b", null, "Attackability"),
          h2(
            "span",
            null,
            h2(PriTag, { p: d.priority }),
            h2(
              "span",
              { style: { marginLeft: 8 } },
              d.potential || "not assessed"
            ),
            d.assess_reason ? h2(
              "span",
              {
                style: {
                  marginLeft: 8,
                  color: "var(--dsw-alias-label-secondary)"
                }
              },
              d.assess_reason
            ) : null
          )
        ),
        h2(
          "div",
          { className: "rt-kv" },
          h2("b", null, "Attack surface"),
          h2(
            "span",
            null,
            d.test_surface || (portRows.length ? "not recorded (see open ports below)" : "no open ports"),
            d.scope ? h2(
              "span",
              {
                className: "rt-scope rt-scope-" + (d.scope === "internal" ? "internal" : "external"),
                style: { marginLeft: 8 }
              },
              d.scope === "internal" ? "Internal asset" : "External asset"
            ) : null
          )
        ),
        h2(
          "span",
          Object.assign(
            { className: "rt-more" },
            clickable(() => setShowAll(all ? null : it.id), {
              label: all ? "Collapse asset details" : "Expand asset details",
              expanded: all
            })
          ),
          all ? "Collapse all \u25B2" : "Expand all (ports \xB7 fingerprints \xB7 collection trace \xB7 test records) \u25BC"
        ),
        all ? h2(
          "div",
          null,
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Hostname"),
            h2(
              "span",
              null,
              (d.names || []).map((n) => n.name).join(", ") || "\u2014"
            )
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Discovered"),
            h2(
              "span",
              {
                title: 'the moment this asset first entered the asset library (repeat collection only refreshes "last collected")'
              },
              fmt(d.discovered_at)
            ),
            h2(
              "b",
              { style: { minWidth: 0, marginLeft: 8 } },
              "Last collected"
            ),
            h2("span", null, fmt(d.last_seen)),
            h2(
              "b",
              { style: { minWidth: 0, marginLeft: 8 } },
              "First seen by data source"
            ),
            h2("span", null, fmt(d.first_seen))
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "C segment"),
            h2("span", null, d.segment_cidr)
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Attackability"),
            h2(
              "span",
              null,
              (d.priority || "not assessed") + (d.potential ? " \xB7 expected: " + d.potential : "") + (d.assess_reason ? " \xB7 basis: " + d.assess_reason : "") + (d.assessed_at ? " (" + fmt(d.assessed_at) + ")" : "")
            )
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Provenance"),
            h2(
              "span",
              null,
              "Passive ports " + (d.passive || 0) + " \xB7 active ports " + (d.active || 0)
            )
          ),
          h2(
            "div",
            { style: { margin: "6px 0 3px", fontWeight: 600 } },
            "Open ports / services"
          ),
          h2("div", null, portRows.length ? portRows : "\u2014"),
          h2(
            "div",
            { style: { margin: "6px 0 3px", fontWeight: 600 } },
            "Fingerprints"
          ),
          h2("div", null, fpRows.length ? fpRows : "\u2014"),
          noteLines.length ? h2(Clip, {
            key: "notes",
            label: "Test records (" + noteLines.length + ")",
            text: noteLines.join("\n")
          }) : null,
          h2(
            "div",
            { style: { margin: "6px 0 3px", fontWeight: 600 } },
            "Collection trace (latest 8)"
          ),
          h2("div", null, obsRows.length ? obsRows : "\u2014")
        ) : null
      ) : h2("div", null, "Loading...");
      rowNodes.push(
        h2(
          "div",
          {
            key: "d" + it.id,
            className: "rt-row",
            style: { cursor: "default", gridTemplateColumns: "1fr" }
          },
          h2("div", { className: "rt-expand" }, inner)
        )
      );
    }
    const listPane = h2(
      "div",
      { className: "rt-table" },
      head,
      rowNodes,
      !state.loading && !state.items.length ? h2("div", { className: "rt-empty" }, "No matching assets") : null
    );
    const domainPane = h2(
      "div",
      { className: "rt-table" },
      domains === null ? h2("div", { className: "rt-empty" }, "Loading...") : domains.length ? domains.map(
        (g) => h2(
          "div",
          { key: g.domain },
          h2(
            "div",
            {
              className: "rt-section",
              style: { padding: "8px 10px 4px" }
            },
            h2(
              "a",
              {
                className: "rt-link",
                href: "http://" + g.domain,
                target: "_blank",
                rel: "noreferrer"
              },
              g.domain
            ),
            h2(
              "span",
              { className: "rt-tag", style: { marginLeft: 8 } },
              g.count + " assets"
            )
          ),
          g.assets.map(
            (a) => h2(
              "div",
              {
                key: String(g.domain) + "\0" + a.id + "\0" + a.ip,
                className: "rt-row",
                style: {
                  gridTemplateColumns: "150px 130px 70px 1fr",
                  cursor: "pointer"
                },
                onClick: () => {
                  setView("list");
                  setQ("");
                  setQApplied(a.ip);
                }
              },
              h2("span", { className: "rt-mono" }, a.ip),
              h2("span", { className: "rt-mono" }, a.segment),
              h2(
                "span",
                null,
                h2(
                  "span",
                  {
                    className: "rt-tag rt-tag-" + (a.state === "live" ? "live" : "dead")
                  },
                  a.state === "live" ? "Live" : a.state
                )
              ),
              h2(
                "span",
                {
                  style: {
                    fontSize: 11,
                    color: "var(--dsw-alias-label-secondary)"
                  }
                },
                (a.names || []).join(", ")
              )
            )
          )
        )
      ) : h2(
        "div",
        { className: "rt-empty" },
        cidr ? 'No domains under this C segment (switch to "All C segments" to see everything)' : "No domain data yet (domains are written during the recon stage)"
      )
    );
    const webPane = h2(
      "div",
      { className: "rt-table" },
      h2(
        "div",
        {
          className: "rt-row head",
          style: { gridTemplateColumns: "1.6fr 1.2fr 130px 110px" }
        },
        h2("span", null, "URL (clickable)"),
        h2("span", null, "Title"),
        h2("span", null, "Asset"),
        h2("span", null, "Service")
      ),
      (web || []).map((w) => {
        const url = w.url || "http" + (w.port === 443 || w.port === 8443 || w.port === 9443 ? "s" : "") + "://" + w.ip + (w.port === 80 || w.port === 443 ? "" : ":" + w.port);
        return h2(
          "div",
          {
            key: "w" + w.port_id,
            className: "rt-row",
            style: {
              gridTemplateColumns: "1.6fr 1.2fr 130px 110px",
              cursor: "default"
            }
          },
          h2(
            "a",
            {
              className: "rt-link rt-mono",
              href: url,
              target: "_blank",
              rel: "noreferrer",
              title: url
            },
            url
          ),
          h2("span", { title: w.title || "" }, w.title || "\u2014"),
          h2("span", { className: "rt-mono" }, w.ip + " \xB7 " + w.segment_cidr),
          h2(
            "span",
            { style: { fontSize: 11 } },
            [w.service, w.product, w.version].filter(Boolean).join(" ")
          )
        );
      }),
      web === null ? h2("div", { className: "rt-empty" }, "Loading...") : !web.length ? h2(
        "div",
        { className: "rt-empty" },
        cidr ? "No web assets under this C segment" : "No web assets yet (URLs and titles are written after HTTP probing)"
      ) : null
    );
    let pane = listPane;
    if (view === "testing")
      pane = h2(TestingTab, { engagement: eng, refreshKey });
    else if (view === "domain") pane = domainPane;
    else if (view === "web") pane = webPane;
    else if (view === "timeline")
      pane = h2(DiscoveryView, { engagement: eng, refreshKey });
    return h2(
      "div",
      { className: "rt-split" },
      side,
      h2(
        "div",
        { className: "rt-main" },
        view === "testing" ? null : toolbar,
        conclusion,
        state.error ? h2("div", { className: "rt-err" }, state.error) : null,
        pane
      )
    );
  }
  function DiscoveryView(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [day, setDay] = import_react2.default.useState("");
    import_react2.default.useEffect(() => {
      if (!eng) return;
      setData(null);
      api({ op: "discoveryTimeline", engagement: eng, limit: 200 }).then(
        (r) => {
          if (!r || r.ok === false) setErr(r && r.error || "Load failed");
          else {
            setErr(null);
            setData(r);
          }
        },
        (e) => setErr(String(e && e.message || e))
      );
    }, [eng, refreshKey]);
    if (err)
      return h2(
        "div",
        { className: "rt-pane" },
        h2("div", { className: "rt-err" }, err)
      );
    if (!data) return h2("div", { className: "rt-empty" }, "Loading...");
    const recent = (data.recent || []).filter(
      (a) => day === "" || String(a.discovered_at || "").slice(0, 10) === day
    );
    return h2(
      "div",
      { className: "rt-pane", style: { flex: 1, minHeight: 0 } },
      h2(
        "div",
        { className: "rt-card" },
        h2("h4", null, "Asset discovery timeline"),
        h2(
          "div",
          {
            style: { fontSize: 12, color: "var(--dsw-alias-label-secondary)" }
          },
          "Total " + (data.span && data.span.total || 0) + " \xB7 earliest " + (data.span && data.span.first ? fmt(data.span.first) : "\u2014") + " \xB7 latest " + (data.span && data.span.last ? fmt(data.span.last) : "\u2014") + '(discovery time = the moment it first entered the asset library; repeat collection only refreshes "last collected")'
        )
      ),
      (data.days || []).length === 0 ? h2("div", { className: "rt-empty" }, "No assets yet.") : null,
      h2(
        "div",
        { className: "rt-card" },
        h2(
          "h4",
          null,
          "Per-day stats",
          day ? h2(
            "span",
            Object.assign(
              {
                className: "rt-tag",
                style: { marginLeft: 6, cursor: "pointer" }
              },
              clickable(() => setDay(""), {
                label: "Clear the per-day filter: " + day
              })
            ),
            "Clear filter: " + day
          ) : null
        ),
        h2(
          "div",
          { style: { display: "flex", flexWrap: "wrap", gap: 8 } },
          (data.days || []).map(
            (d) => h2(
              "div",
              Object.assign(
                {
                  key: d.day,
                  className: "rt-seg" + (day === d.day ? " on" : ""),
                  style: { marginBottom: 0, cursor: "pointer" },
                  title: d.day + " - added " + d.assets + " hosts (internal " + d.internal + " / external " + d.external + ")"
                },
                clickable(() => setDay(day === d.day ? "" : d.day), {
                  label: "Filter assets discovered on " + d.day,
                  expanded: day === d.day
                })
              ),
              h2("div", { className: "rt-seg-cidr" }, d.day),
              h2(
                "div",
                { className: "rt-seg-meta" },
                d.assets + " hosts \xB7 int " + d.internal + " / ext " + d.external
              )
            )
          )
        )
      ),
      h2(
        "div",
        { className: "rt-card" },
        h2(
          "h4",
          null,
          day ? day + " discovered assets (" + recent.length + ")" : "Recently discovered assets (" + recent.length + ")"
        ),
        recent.length === 0 ? h2(
          "div",
          { className: "rt-empty" },
          "No assets were added on this day."
        ) : null,
        recent.map(
          (a) => h2(
            "div",
            { key: a.id, className: "rt-kv" },
            h2(
              "b",
              { className: "rt-mono", style: { minWidth: 110 } },
              h2(
                "span",
                {
                  className: "rt-scope rt-scope-" + (a.scope === "internal" ? "internal" : "external"),
                  style: { marginRight: 4 }
                },
                a.scope === "internal" ? "I" : "E"
              ),
              a.ip
            ),
            h2(
              "span",
              {
                style: {
                  minWidth: 132,
                  fontSize: 11.5,
                  color: "var(--dsw-alias-label-secondary)"
                }
              },
              a.discovered_at ? fmt(a.discovered_at) : "time unknown"
            ),
            h2(
              "span",
              { style: { flex: 1 } },
              (a.primary_name || "\u2014") + (a.open_ports ? " \xB7 " + a.open_ports + " ports" : "")
            ),
            h2(PriTag, { p: a.priority })
          )
        )
      )
    );
  }
  function PromptsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [roles, setRoles] = import_react2.default.useState([]);
    const [active, setActive] = import_react2.default.useState(null);
    const [draft, setDraft] = import_react2.default.useState("");
    const [msg, setMsg] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    import_react2.default.useEffect(() => {
      api(eng ? { op: "prompts", engagement: eng } : { op: "prompts" }).then(
        (r) => {
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Read failed" });
            return;
          }
          setRoles(r.roles || []);
          if (r.roles && r.roles.length)
            setActive((cur2) => cur2 || r.roles[0].role);
          if (r.builtin)
            setMsg({
              ok: "Currently on the built-in default prompt (create a target to save changes per target)"
            });
        },
        (e) => setMsg({ err: String(e && e.message || e) })
      );
    }, [eng, refreshKey]);
    import_react2.default.useEffect(() => {
      const r = roles.find((x) => x.role === active);
      if (r) setDraft(r.content || "");
    }, [active, roles]);
    const save = () => {
      if (!eng) {
        setMsg({ err: "Create a target first, then save the prompts" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({
        op: "savePrompt",
        engagement: eng,
        role: active,
        content: draft
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Save failed" });
            return;
          }
          setRoles(
            (list) => list.map(
              (x) => x.role === active ? Object.assign({}, x, {
                content: draft,
                updated_at: (/* @__PURE__ */ new Date()).toISOString()
              }) : x
            )
          );
          setMsg({ ok: "Saved" });
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const reset = (all) => {
      if (!eng) {
        setMsg({
          err: "Create a target first, then restore the default prompts"
        });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({
        op: "resetPrompts",
        engagement: eng,
        role: all ? void 0 : active
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Restore failed" });
            return;
          }
          setMsg({
            ok: "Restored the built-in default: " + (r.reset || []).join(", ")
          });
          api({ op: "prompts", engagement: eng }).then(
            (rr) => {
              if (rr && rr.ok) {
                setRoles(rr.roles || []);
                const cur2 = (rr.roles || []).find((x) => x.role === active);
                if (cur2) setDraft(cur2.content || "");
              }
            },
            () => {
            }
          );
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const cur = roles.find((x) => x.role === active);
    const items = roles.map(
      (r) => h2(
        "div",
        Object.assign(
          {
            key: r.role,
            className: "rt-item" + (active === r.role ? " on" : "")
          },
          clickable(
            () => {
              setActive(r.role);
              setMsg(null);
            },
            {
              label: 'View the "' + r.title + '" prompt',
              expanded: active === r.role
            }
          )
        ),
        h2("div", { className: "rt-item-name" }, r.title),
        h2(
          "div",
          { className: "rt-item-desc" },
          (r.content || "").replace(/[#*`]/g, "").slice(0, 60) || "(empty)"
        )
      )
    );
    return h2(
      "div",
      { className: "rt-split" },
      h2("div", { className: "rt-list" }, items),
      h2(
        "div",
        { className: "rt-main" },
        h2(
          "div",
          { className: "rt-toolbar" },
          h2(
            "span",
            { style: { fontWeight: 600 } },
            cur ? cur.title : "Prompts"
          ),
          h2(
            "span",
            { className: "rt-tag" },
            "Updated " + fmt(cur && cur.updated_at)
          ),
          h2("div", { className: "rt-spacer" }),
          h2(
            "button",
            {
              className: "rt-btn",
              disabled: busy || !active,
              title: "Restore the current role to the latest built-in prompt",
              onClick: () => reset(false)
            },
            "Restore default for this role"
          ),
          h2(
            "button",
            {
              className: "rt-btn",
              disabled: busy,
              title: "Restore all four roles to the latest built-in prompt",
              onClick: () => reset(true)
            },
            "Restore all defaults"
          ),
          h2(
            "button",
            {
              className: "rt-btn rt-btn-primary",
              disabled: busy || !active,
              onClick: save
            },
            busy ? "Saving..." : "Save"
          )
        ),
        msg ? h2(
          "div",
          { className: msg.err ? "rt-err" : "rt-foot" },
          msg.err || msg.ok
        ) : null,
        h2(
          "div",
          { className: "rt-pane" },
          h2("textarea", {
            className: "rt-textarea",
            value: draft,
            spellCheck: false,
            onChange: (e) => setDraft(e.target.value),
            placeholder: "System prompt for this role (Markdown)"
          }),
          h2(
            "div",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)",
                marginTop: 6
              }
            },
            "After saving it is written to agents/" + (active || "role") + ".md. When the first line of a subsession task reads redteamRole: recon, assess, vuln-scan, exploit or internal, the matching file becomes part of the system prompt."
          )
        )
      )
    );
  }
  function SkillsTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [items, setItems] = import_react2.default.useState([]);
    const [meta, setMeta] = import_react2.default.useState({});
    const [err, setErr] = import_react2.default.useState(null);
    const [q, setQ] = import_react2.default.useState("");
    const [srcOnly, setSrcOnly] = import_react2.default.useState(false);
    const [active, setActive] = import_react2.default.useState(null);
    const [detail, setDetail] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [brokenOnly, setBrokenOnly] = import_react2.default.useState(false);
    const load = (force) => {
      setBusy(true);
      api({ op: "skillCatalog", refresh: force === true }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setMeta(r || {});
          setItems(r.items || []);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [refreshKey]);
    const open = (skill) => {
      const name2 = skill && skill.name;
      const key = (skill && skill.library ? skill.library : "redteam") + ":" + name2;
      if (active === key) {
        setActive(null);
        setDetail(null);
        return;
      }
      setActive(key);
      setDetail(null);
      api({
        op: "skillRead",
        name: name2,
        library: skill.library || "redteam"
      }).then(
        (r) => {
          if (r && r.ok) setDetail(r);
          else setErr(r && r.error || "Read failed");
        },
        (e) => setErr(String(e && e.message || e))
      );
    };
    const needle = q.trim().toLowerCase();
    let filtered = needle ? items.filter(
      (s) => (s.name + " " + s.description + " " + s.whenToUse).toLowerCase().indexOf(needle) >= 0
    ) : items;
    if (srcOnly)
      filtered = filtered.filter(
        (s) => s.library !== "official" && s.fromPlugin === true
      );
    if (brokenOnly)
      filtered = filtered.filter(
        (s) => s.library !== "official" && (s.availability === "broken" || s.availability === "unknown")
      );
    const dirs = (meta.byDir || []).filter((d) => d.n > 0).slice(0, 6);
    const availSummary = meta.availability ? meta.availability.summary : null;
    const needRestart = err !== null && String(err).indexOf("unknown op") >= 0;
    const renderSkill = (s) => h2(
      "div",
      Object.assign(
        {
          key: (s.library || "redteam") + ":" + s.name,
          className: "rt-item" + (active === (s.library || "redteam") + ":" + s.name ? " on" : "")
        },
        clickable(() => open(s), {
          label: "View skill " + s.name,
          expanded: active === (s.library || "redteam") + ":" + s.name
        })
      ),
      h2(
        "div",
        { className: "rt-item-name" },
        s.name,
        s.modelInvocable === false ? h2(
          "span",
          { className: "rt-tag", style: { marginLeft: 6 } },
          "Manual only"
        ) : null,
        s.library === "official" ? h2(
          "span",
          {
            className: "rt-tag",
            style: { marginLeft: 6 },
            title: "Official skill directory; not checked against the red team tool paths"
          },
          "Official"
        ) : h2(
          "span",
          {
            className: "rt-avail rt-avail-" + (s.availability || "unknown"),
            style: { marginLeft: 6 },
            title: s.availability === "available" ? "Available: the skill body loads. Missing external tools or keys are listed in the detail and do not block the call." : (s.problems || []).join("\n") || "unknown"
          },
          s.availability === "available" ? "Available" : s.availability === "broken" ? "Unavailable" : "Unknown"
        ),
        h2(
          "div",
          { className: "rt-item-desc" },
          s.description || "(no description)"
        ),
        h2(
          "div",
          { className: "rt-kb-sub" },
          [
            s.source ? "source " + s.source : null,
            s.fromPlugin ? "bundled with this plugin" : null,
            s.provider ? s.provider : null,
            s.dir ? s.dir : null
          ].filter(Boolean).join(" \xB7 ")
        ),
        (s.problems || []).length > 0 && s.availability !== "available" && s.library !== "official" ? h2(
          "div",
          {
            className: "rt-kb-sub",
            style: {
              color: "var(--dsw-alias-state-warn-primary, #f59e0b)"
            }
          },
          "\u26A0 " + String(s.problems[0]).slice(0, 60)
        ) : null
      )
    );
    const redteamRows = filtered.filter((s) => s.library !== "official").map(renderSkill);
    const officialRows = filtered.filter((s) => s.library === "official").map(renderSkill);
    const listItems = [];
    if (redteamRows.length > 0) {
      listItems.push(
        h2(
          "div",
          {
            key: "head-redteam",
            className: "rt-kb-sub",
            style: { margin: "8px 0 4px", fontWeight: 600 }
          },
          "Red team skills"
        )
      );
      listItems.push.apply(listItems, redteamRows);
    }
    if (officialRows.length > 0) {
      listItems.push(
        h2(
          "div",
          {
            key: "head-official",
            className: "rt-kb-sub",
            style: { margin: "8px 0 4px", fontWeight: 600 }
          },
          "Official skills"
        )
      );
      listItems.push.apply(listItems, officialRows);
    }
    return h2(
      "div",
      { className: "rt-split" },
      h2(
        "div",
        { className: "rt-list" },
        h2("input", {
          className: "rt-input",
          style: { width: "100%", marginBottom: 8, boxSizing: "border-box" },
          placeholder: "Filter skills",
          value: q,
          onChange: (e) => setQ(e.target.value)
        }),
        h2(
          "label",
          {
            className: "rt-kb-check",
            style: { display: "flex", margin: "0 0 6px" }
          },
          h2("input", {
            type: "checkbox",
            checked: srcOnly,
            onChange: (e) => setSrcOnly(e.target.checked)
          }),
          "Only the ones bundled here (" + (meta.fromPlugin || 0) + ")"
        ),
        availSummary && (availSummary.broken > 0 || availSummary.unknown > 0) ? h2(
          "label",
          {
            className: "rt-kb-check",
            style: { display: "flex", margin: "0 0 8px" },
            title: "Only skills with a concrete gap (missing key / missing local path / infrastructure still a placeholder) or whose availability cannot be judged"
          },
          h2("input", {
            type: "checkbox",
            checked: brokenOnly,
            onChange: (e) => setBrokenOnly(e.target.checked)
          }),
          "Only unavailable/unknown (" + ((availSummary.broken || 0) + (availSummary.unknown || 0)) + ")"
        ) : null,
        availSummary ? h2(
          "div",
          {
            style: {
              display: "flex",
              gap: 4,
              flexWrap: "wrap",
              marginBottom: 6
            }
          },
          h2(
            "span",
            { className: "rt-avail rt-avail-available" },
            "Available " + (availSummary.available || 0)
          ),
          availSummary.broken > 0 ? h2(
            "span",
            { className: "rt-avail rt-avail-broken" },
            "Unavailable " + availSummary.broken
          ) : null,
          availSummary.unknown > 0 ? h2(
            "span",
            { className: "rt-avail rt-avail-unknown" },
            "Unknown " + availSummary.unknown
          ) : null,
          h2(
            "span",
            Object.assign(
              {
                className: "rt-tag",
                style: { cursor: "pointer" },
                title: "Just changed a skill body or env var? Click here to skip the 30-second cache and look again"
              },
              clickable(() => load(true), {
                label: "Re-check skill availability"
              })
            ),
            "Re-check availability"
          )
        ) : null,
        h2(
          "div",
          {
            style: {
              fontSize: 11,
              color: "var(--dsw-alias-label-secondary)",
              marginBottom: 6
            }
          },
          "Red team " + (meta.libraries && meta.libraries.redteam || 0) + " \xB7 official " + (meta.libraries && meta.libraries.official || 0),
          items.length > 100 ? h2(
            "div",
            { style: { marginTop: 3 } },
            "(most skills come from roots registered by other plugins or from your own skill directories; this plugin only bundles " + (meta.fromPlugin || 0) + ")"
          ) : null
        ),
        listItems
      ),
      h2(
        "div",
        { className: "rt-main" },
        h2(
          "div",
          { className: "rt-toolbar" },
          h2(
            "span",
            { style: { fontWeight: 600 } },
            detail ? detail.name : "Skill directory (DSH native)"
          ),
          h2("div", { className: "rt-spacer" }),
          h2(
            "button",
            { className: "rt-btn", disabled: busy, onClick: () => load(true) },
            busy ? "Refreshing..." : "Refresh"
          )
        ),
        err ? needRestart ? h2(
          "div",
          { className: "rt-empty" },
          "The host code for this module has been updated; restart the current host (official exe / community build / dsh web) once for the change to take effect"
        ) : h2("div", { className: "rt-err" }, err) : null,
        detail ? h2(
          "div",
          { className: "rt-pane" },
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Description"),
            h2("span", null, detail.description || "\u2014")
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "When to use"),
            h2("span", null, detail.whenToUse || "\u2014")
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Source"),
            h2(
              "span",
              null,
              (detail.provider || "\u2014") + " / " + (detail.source || "\u2014")
            )
          ),
          (() => {
            const s2 = items.find(
              (x) => (x.library || "redteam") + ":" + x.name === active
            );
            if (!s2) return null;
            if (s2.library === "official") {
              return h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Kind"),
                h2(
                  "span",
                  null,
                  "Official skill. Invoked by the host per task; not checked against red team tool paths."
                )
              );
            }
            const avail = s2.availability || "unknown";
            return h2(
              "div",
              null,
              h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Availability"),
                h2(
                  "span",
                  { className: "rt-avail rt-avail-" + avail },
                  avail === "available" ? "Available" : avail === "broken" ? "Unavailable (concrete gaps)" : "Unknown (the body cannot be read)"
                )
              ),
              (s2.problems || []).length > 0 ? h2(
                "div",
                { className: "rt-kv" },
                h2(
                  "b",
                  null,
                  avail === "available" ? "External tools not installed" : "Gaps"
                ),
                h2(
                  "span",
                  null,
                  s2.problems.map(
                    (x, i) => h2("div", { key: "p" + i }, "\xB7 " + x)
                  )
                )
              ) : null,
              (s2.needs_user || []).length > 0 ? h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Needs from you"),
                h2(
                  "span",
                  {
                    style: {
                      color: "var(--dsw-alias-state-warn-primary, #f59e0b)"
                    }
                  },
                  s2.needs_user.map(
                    (x, i) => h2("div", { key: "n" + i }, "\xB7 " + x)
                  )
                )
              ) : null
            );
          })(),
          detail.path ? h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "File"),
            h2(
              "span",
              {
                className: "rt-mono",
                style: { wordBreak: "break-all" }
              },
              detail.path
            )
          ) : null,
          h2(
            "pre",
            {
              className: "rt-md",
              style: {
                border: "1px solid var(--dsw-alias-border-l1)",
                borderRadius: 6,
                maxHeight: "52vh"
              }
            },
            detail.content || "(empty)"
          )
        ) : h2(
          "div",
          { className: "rt-pane" },
          h2(
            "div",
            {
              style: {
                fontSize: 12,
                color: "var(--dsw-alias-label-secondary)",
                marginBottom: 8
              }
            },
            meta.note || "Skills are managed by the native DSH skill system; the red team agent calls them through the skill tool."
          ),
          availSummary ? h2(
            "div",
            {
              style: {
                fontSize: 12,
                marginBottom: 8,
                display: "flex",
                gap: 6,
                flexWrap: "wrap",
                alignItems: "center"
              }
            },
            h2(
              "span",
              { className: "rt-avail rt-avail-available" },
              "Available " + (availSummary.available || 0)
            ),
            availSummary.broken > 0 ? h2(
              "span",
              { className: "rt-avail rt-avail-broken" },
              "Unavailable " + availSummary.broken
            ) : null,
            availSummary.unknown > 0 ? h2(
              "span",
              { className: "rt-avail rt-avail-unknown" },
              "Unknown " + availSummary.unknown
            ) : null,
            h2(
              "span",
              { style: { color: "var(--dsw-alias-label-secondary)" } },
              "(" + (meta.availability && meta.availability.cached ? "cached at " : "checked at ") + (meta.availability && meta.availability.checked_at ? fmt(meta.availability.checked_at) : "\u2014") + ")"
            )
          ) : null,
          meta.availability && (meta.availability.broken || []).length > 0 ? h2(
            "div",
            { className: "rt-hint" },
            h2(
              "div",
              { style: { fontWeight: 600, marginBottom: 4 } },
              "Skills that cannot run right now:"
            ),
            meta.availability.broken.slice(0, 12).map(
              (b) => h2(
                "div",
                { key: b.name },
                "\xB7 " + b.name + (b.problems && b.problems.length ? " \u2014 " + b.problems[0] : "")
              )
            )
          ) : null,
          (meta.byDir || []).slice(0, 6).map(
            (d) => h2(
              "div",
              {
                key: d.key,
                className: "rt-mono",
                style: {
                  fontSize: 11,
                  marginBottom: 2,
                  overflowWrap: "anywhere"
                }
              },
              d.n + " \xB7 " + d.key
            )
          ),
          (meta.byDir || []).length > 6 ? h2(
            "div",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)"
              }
            },
            "\u2026plus " + ((meta.byDir || []).length - 6) + " more directories (" + items.length + " skills in total)"
          ) : null,
          h2(
            "div",
            { className: "rt-empty" },
            "Pick a skill on the left to see its content"
          )
        )
      )
    );
  }
  const SEV_LABEL = {
    critical: "Critical",
    high: "High",
    medium: "Medium",
    low: "Low",
    info: "Info"
  };
  const STATUS_LABEL = {
    candidate: "To verify",
    confirmed: "Confirmed",
    "false-positive": "False positive",
    exploited: "Exploited",
    fixed: "Fixed"
  };
  const sevClass = (s) => "rt-sev rt-sev-" + (SEV_LABEL[s] ? s : "info");
  function targetKeyOf(v) {
    const t = String(v.target || "").trim();
    if (t !== "") {
      const url = /^([a-z][a-z0-9+.-]*:\/\/[^/?#\s]+)/i.exec(t);
      if (url) return url[1];
      const head = /^([^\s/?#]+)/.exec(t);
      if (head) return head[1];
      return t;
    }
    return v.asset_ip || "(no target specified)";
  }
  function HttpBlock(props) {
    const text = String(props.text || "");
    if (!text) return null;
    const lines = text.split(/\r?\n/);
    const nodes = lines.map((ln, i) => {
      let cls = null;
      if (i === 0 && /^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH|TRACE)\s/.test(ln))
        cls = "rt-hl-req";
      else if (i === 0 && /^HTTP\//.test(ln)) cls = "rt-hl-res";
      else if (/^[A-Za-z0-9-]+:/.test(ln)) {
        const name2 = ln.split(":")[0].toLowerCase();
        if (name2 === "host" || name2 === "cookie" || name2 === "authorization" || name2 === "content-type")
          cls = "rt-hl-req";
      }
      return h2(
        "div",
        { key: "l" + i, className: cls || void 0 },
        ln === "" ? "\xA0" : ln
      );
    });
    return h2(
      "pre",
      { className: "rt-evi-body" + (props.compact ? " req" : "") },
      nodes
    );
  }
  function detailEvidence(v) {
    const evi = String(v.evidence || "").trim();
    const looksHttp = /^(GET|POST|PUT|DELETE|HEAD|OPTIONS|PATCH|HTTP\/)/m.test(evi) || /\n[A-Za-z-]+: /.test(evi);
    const blocks = [];
    if (evi) {
      blocks.push(
        h2(
          "div",
          { key: "ev", className: "rt-evi" },
          h2(
            "div",
            { className: "rt-evi-head" },
            "Evidence summary",
            h2(
              "span",
              { className: "rt-tag" },
              looksHttp ? "raw message" : "text"
            ),
            h2("div", { className: "rt-spacer" }),
            h2(
              "button",
              {
                className: "rt-btn",
                style: { padding: "0 6px", fontSize: 11 },
                onClick: (e) => {
                  e.stopPropagation();
                  copyText(evi);
                }
              },
              "Copy"
            )
          ),
          looksHttp ? h2(HttpBlock, { text: evi }) : h2("pre", { className: "rt-evi-body" }, evi)
        )
      );
    }
    const http = v.http_evidence || [];
    for (const e of http) {
      blocks.push(
        h2(
          "div",
          { key: "h" + e.id, className: "rt-evi" },
          h2(
            "div",
            { className: "rt-evi-head" },
            e.label || "HTTP evidence",
            h2(
              "span",
              { className: "rt-tag" },
              (e.method || "") + " " + (e.status === null || e.status === void 0 ? "" : e.status)
            ),
            h2("div", { className: "rt-spacer" }),
            h2(
              "span",
              {
                style: {
                  fontWeight: 400,
                  color: "var(--dsw-alias-label-secondary)"
                }
              },
              fmt(e.captured_at || e.created_at)
            )
          ),
          e.request ? h2(
            "div",
            null,
            h2(
              "div",
              { className: "rt-evi-head", style: { borderTop: "none" } },
              "\u25B8 Request (paste straight into Burp Repeater)"
            ),
            h2(HttpBlock, { text: e.request, compact: true })
          ) : null,
          e.response ? h2(
            "div",
            null,
            h2("div", { className: "rt-evi-head" }, "\u25B8 Response"),
            h2(HttpBlock, { text: e.response })
          ) : null,
          e.note ? h2(
            "pre",
            { className: "rt-evi-body", style: { maxHeight: 80 } },
            e.note
          ) : null
        )
      );
    }
    if (blocks.length === 0) {
      blocks.push(
        h2(
          "div",
          { key: "none", className: "rt-kv" },
          h2("b", null, "Evidence"),
          h2(
            "span",
            { style: { color: "var(--dsw-alias-state-error-primary)" } },
            "Missing -- a finding without verification or evidence is not counted in the report; add it with redteam_http_evidence_add"
          )
        )
      );
    }
    return h2("div", { key: "eviwrap" }, blocks);
  }
  function FindingsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [sev, setSev] = import_react2.default.useState("");
    const [status, setStatus] = import_react2.default.useState("");
    const [q, setQ] = import_react2.default.useState("");
    const [qApplied, setQApplied] = import_react2.default.useState("");
    const [state, setState] = import_react2.default.useState({
      loading: false,
      error: null,
      total: 0,
      items: [],
      stats: null
    });
    const [creds, setCreds] = import_react2.default.useState([]);
    const [accesses, setAccesses] = import_react2.default.useState([]);
    const [files, setFiles] = import_react2.default.useState([]);
    const [openId, setOpenId] = import_react2.default.useState(null);
    const [msg, setMsg] = import_react2.default.useState(null);
    const [subTab, setSubTab] = import_react2.default.useState("vulns");
    const [grouped, setGrouped] = import_react2.default.useState(true);
    const collapse = useCollapse("findings:" + eng);
    const load = () => {
      if (!eng) return;
      api({
        op: "vulns",
        engagement: eng,
        severity: sev || void 0,
        status: status || void 0,
        q: qApplied || void 0,
        limit: 200
      }).then(
        (r) => {
          if (!r || r.ok === false) {
            setState({
              loading: false,
              error: r && r.error || "Query failed",
              total: 0,
              items: [],
              stats: null
            });
            return;
          }
          setState({
            loading: false,
            error: null,
            total: r.total,
            items: r.items || [],
            stats: r.stats || null
          });
        },
        (e) => setState({
          loading: false,
          error: String(e && e.message || e),
          total: 0,
          items: [],
          stats: null
        })
      );
      api({ op: "credentials", engagement: eng }).then(
        (r) => setCreds(r && r.items || []),
        () => {
        }
      );
      api({ op: "access", engagement: eng }).then(
        (r) => setAccesses(r && r.items || []),
        () => {
        }
      );
      api({ op: "attackFiles", engagement: eng }).then(
        (r) => setFiles(r && r.items || []),
        () => {
        }
      );
    };
    import_react2.default.useEffect(load, [eng, sev, status, qApplied, refreshKey]);
    const setVulnStatus = (id, next) => {
      setMsg(null);
      api({
        op: "updateVuln",
        engagement: eng,
        id,
        patch: { status: next }
      }).then(
        (r) => {
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Update failed" });
            return;
          }
          setMsg({ ok: 'Updated to "' + (STATUS_LABEL[next] || next) + '"' });
          load();
        },
        (e) => setMsg({ err: String(e && e.message || e) })
      );
    };
    const stats = state.stats && state.stats.bySeverity ? state.stats : { bySeverity: {}, byStatus: {} };
    const needRestart = state.error !== null && String(state.error).indexOf("unknown op") >= 0;
    const allFiles = (files || []).flatMap(
      (g) => (g.files || []).map((f) => Object.assign({ target: g.target }, f))
    );
    const filesByVuln = /* @__PURE__ */ new Map();
    const orphanFiles = [];
    for (const f of allFiles) {
      const vid = f.vuln_id === null || f.vuln_id === void 0 ? null : Number(f.vuln_id);
      if (vid === null) {
        orphanFiles.push(f);
        continue;
      }
      if (!filesByVuln.has(vid)) filesByVuln.set(vid, []);
      filesByVuln.get(vid).push(f);
    }
    const concl = (key, label, value, active, onClick) => h2(
      "span",
      Object.assign(
        {
          key,
          className: "rt-concl-i" + (active ? " on" : ""),
          title: "Click to filter / click again to clear"
        },
        clickable(onClick, {
          label: 'Filter by "' + label + '" (' + (value || 0) + ")",
          expanded: active
        })
      ),
      h2("b", null, String(value || 0)),
      h2("span", null, label)
    );
    const conclusion = h2(
      "div",
      { className: "rt-concl" },
      concl(
        "conf",
        "Confirmed",
        stats.byStatus.confirmed || 0,
        status === "confirmed",
        () => setStatus((v) => v === "confirmed" ? "" : "confirmed")
      ),
      concl(
        "exp",
        "Exploited",
        stats.byStatus.exploited || 0,
        status === "exploited",
        () => setStatus((v) => v === "exploited" ? "" : "exploited")
      ),
      concl(
        "crit",
        "Critical",
        stats.bySeverity.critical || 0,
        sev === "critical",
        () => setSev((v) => v === "critical" ? "" : "critical")
      ),
      concl(
        "high",
        "High",
        stats.bySeverity.high || 0,
        sev === "high",
        () => setSev((v) => v === "high" ? "" : "high")
      ),
      concl(
        "med",
        "Medium",
        stats.bySeverity.medium || 0,
        sev === "medium",
        () => setSev((v) => v === "medium" ? "" : "medium")
      ),
      concl("gain", "Gained access", stats.withGained || 0, false, () => {
      }),
      h2("div", { className: "rt-spacer" }),
      h2(
        "span",
        { style: { fontSize: 11, color: "var(--dsw-alias-label-secondary)" } },
        "Grouped by target by default \xB7 " + (stats.targetGroups || 0) + " targets"
      )
    );
    const head = h2(
      "div",
      { className: "rt-vrow head" },
      h2("span", null, "Severity"),
      h2("span", null, "Vulnerability / ID"),
      h2("span", null, "Target"),
      h2("span", null, "What we got"),
      h2("span", null, "Status"),
      h2("span", null, "Confidence")
    );
    const vulnRows = (v, compact) => {
      const out = [];
      const gainedList = String(v.gained || "").split(/[\u3001,;\uff0c\uff1b]/).map((x) => x.trim()).filter(Boolean);
      const open = openId === v.id;
      out.push(
        h2(
          "div",
          {
            key: "v" + v.id,
            className: "rt-vrow",
            role: "button",
            tabIndex: 0,
            style: compact ? {
              cursor: "pointer",
              gridTemplateColumns: "58px minmax(0,1fr) 104px 68px"
            } : { cursor: "pointer" },
            onClick: () => setOpenId(open ? null : v.id),
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setOpenId(open ? null : v.id);
              }
            }
          },
          h2(
            "span",
            null,
            h2(
              "span",
              { className: sevClass(v.severity) },
              SEV_LABEL[v.severity] || v.severity
            )
          ),
          h2(
            "span",
            { title: v.title || "" },
            h2("span", { className: "rt-sec-caret" }, open ? "\u25BE" : "\u25B8"),
            (v.cve ? v.cve + " " : "") + (v.title || "")
          ),
          compact ? null : h2(
            "span",
            { className: "rt-mono", title: v.target || "" },
            v.target || v.asset_ip || "\u2014"
          ),
          h2(
            "span",
            { title: v.gained || "" },
            gainedList.length ? h2(
              "span",
              {
                className: "rt-gain",
                style: {
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  display: "inline-block"
                }
              },
              gainedList[0] + (gainedList.length > 1 ? " +" + (gainedList.length - 1) : "")
            ) : h2(
              "span",
              { style: { color: "var(--dsw-alias-label-secondary)" } },
              "\u2014"
            )
          ),
          h2(
            "span",
            null,
            h2(
              "span",
              { className: "rt-tag" },
              STATUS_LABEL[v.status] || v.status
            )
          ),
          compact ? null : h2(
            "span",
            null,
            v.confidence === null || v.confidence === void 0 ? "\u2014" : Math.round(v.confidence * 100) + "%"
          )
        )
      );
      if (openId !== v.id) return out;
      out.push(
        h2(
          "div",
          {
            key: "vd" + v.id,
            className: "rt-vrow",
            style: { cursor: "default", gridTemplateColumns: "1fr" }
          },
          h2(
            "div",
            { className: "rt-vdetail" },
            h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "What we got"),
              gainedList.length ? h2(
                "span",
                null,
                gainedList.map(
                  (g, gi) => h2(
                    "span",
                    {
                      key: "g" + gi,
                      className: "rt-gain",
                      style: { marginRight: 6 }
                    },
                    g
                  )
                )
              ) : h2(
                "span",
                { style: { color: "var(--dsw-alias-label-secondary)" } },
                "Not recorded -- after you gain privileges or results, use redteam_vuln_update to fill in gained (e.g. server access, internal tunnel, admin account on the console)"
              )
            ),
            h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Target"),
              h2(
                "span",
                { className: "rt-mono", style: { wordBreak: "break-all" } },
                v.target || "\u2014"
              )
            ),
            h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Asset"),
              h2(
                "span",
                null,
                (v.asset_ip || "\u2014") + " \xB7 " + (v.segment_cidr || "")
              )
            ),
            h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Source"),
              h2(
                "span",
                null,
                (v.source || "\u2014") + " \xB7 " + (v.found_by_agent || "\u2014") + " \xB7 " + fmt(v.found_at)
              )
            ),
            detailEvidence(v),
            (() => {
              const mine = filesByVuln.get(Number(v.id)) || [];
              return h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Attack files"),
                mine.length ? h2(
                  "span",
                  null,
                  mine.map(
                    (f, fi) => h2(
                      "div",
                      { key: "af" + fi, style: { marginBottom: 3 } },
                      "\xB7 " + (f.kind ? "[" + f.kind + "] " : "") + (f.name || "(unnamed)") + (f.description ? " \u2014 " + f.description : ""),
                      h2(
                        "div",
                        {
                          className: "rt-mono",
                          style: {
                            fontSize: 11,
                            marginLeft: 12,
                            color: "var(--dsw-alias-label-secondary)",
                            overflowWrap: "anywhere"
                          }
                        },
                        f.path || ""
                      )
                    )
                  )
                ) : h2(
                  "span",
                  { style: { color: "var(--dsw-alias-label-secondary)" } },
                  "(none) use redteam_attack_file_add to archive the script / shell / EXP that exploited this vulnerability, and pass vuln_id"
                )
              );
            })(),
            h2(
              "div",
              { className: "rt-actions" },
              h2(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "confirmed");
                  }
                },
                "Confirm"
              ),
              h2(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "exploited");
                  }
                },
                "Exploited"
              ),
              h2(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "false-positive");
                  }
                },
                "False positive"
              ),
              h2(
                "button",
                {
                  className: "rt-btn",
                  onClick: (e) => {
                    e.stopPropagation();
                    setVulnStatus(v.id, "fixed");
                  }
                },
                "Fixed"
              )
            )
          )
        )
      );
      return out;
    };
    const rows = [];
    if (grouped) {
      const groups = /* @__PURE__ */ new Map();
      for (const v of state.items) {
        const key = targetKeyOf(v);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(v);
      }
      const SEV_RANK = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
      const list = Array.from(groups.entries()).map(([key, vs]) => ({
        key,
        vulns: vs,
        top: vs.slice().sort(
          (a, b) => (SEV_RANK[a.severity] ?? 9) - (SEV_RANK[b.severity] ?? 9)
        )[0],
        gained: Array.from(
          new Set(
            vs.flatMap(
              (v) => String(v.gained || "").split(/[\u3001,;\uff0c\uff1b]/).map((x) => x.trim()).filter(Boolean)
            )
          )
        ),
        exploited: vs.filter((v) => v.status === "exploited").length
      })).sort(
        (a, b) => (SEV_RANK[a.top.severity] ?? 9) - (SEV_RANK[b.top.severity] ?? 9) || b.vulns.length - a.vulns.length
      );
      for (const g of list) {
        const key = "target:" + g.key;
        const defOpen = false;
        rows.push(
          h2(
            Section,
            {
              key: "sec:" + g.key,
              tone: "target",
              title: g.key,
              count: g.vulns.length + " vulnerabilities",
              sub: [
                SEV_LABEL[g.top.severity] || g.top.severity,
                g.exploited ? "exploited " + g.exploited : null,
                g.top.asset_ip && g.top.asset_ip !== g.key ? "asset " + g.top.asset_ip : null
              ].filter(Boolean).join(" \xB7 "),
              right: g.gained.length ? g.gained.slice(0, 2).join(" / ") + (g.gained.length > 2 ? " +" + (g.gained.length - 2) : "") : "no privileges recorded",
              open: collapse.isOpen(key, defOpen),
              onToggle: collapse.toggle(key, defOpen)
            },
            g.vulns.map((v) => vulnRows(v, true))
          )
        );
      }
      if (!list.length && !state.loading && !state.error) {
        rows.push(
          h2(
            "div",
            { key: "none", className: "rt-empty" },
            "No vulnerabilities recorded"
          )
        );
      }
    } else {
      for (const v of state.items) rows.push(...vulnRows(v));
    }
    const toolbar = h2(
      "div",
      { className: "rt-toolbar" },
      h2("input", {
        className: "rt-input",
        style: { flex: "1 1 140px" },
        placeholder: "Search title / CVE / target (Enter)",
        value: q,
        onChange: (e) => setQ(e.target.value),
        onKeyDown: (e) => {
          if (e.key === "Enter") setQApplied(q);
        }
      }),
      h2(
        "button",
        { className: "rt-btn", onClick: () => setQApplied(q) },
        "Search"
      ),
      h2(
        "select",
        {
          className: "rt-input",
          value: sev,
          onChange: (e) => setSev(e.target.value)
        },
        h2("option", { value: "" }, "All severities"),
        h2("option", { value: "critical" }, "Critical"),
        h2("option", { value: "high" }, "High"),
        h2("option", { value: "medium" }, "Medium"),
        h2("option", { value: "low" }, "Low"),
        h2("option", { value: "info" }, "Info")
      ),
      h2(
        "select",
        {
          className: "rt-input",
          value: status,
          onChange: (e) => setStatus(e.target.value)
        },
        h2("option", { value: "" }, "All statuses"),
        h2("option", { value: "candidate" }, "To verify"),
        h2("option", { value: "confirmed" }, "Confirmed"),
        h2("option", { value: "exploited" }, "Exploited"),
        h2("option", { value: "false-positive" }, "False positive"),
        h2("option", { value: "fixed" }, "Fixed")
      )
    );
    const credSection = h2(
      "div",
      null,
      h2(
        "div",
        { className: "rt-section" },
        "Credentials \xB7 " + creds.length + (creds.length ? " (plaintext shown inline, mind screen sharing / recording)" : "")
      ),
      creds.length ? h2(
        "div",
        { style: { padding: "4px 10px 0" } },
        creds.map(
          (c) => h2(
            "div",
            { key: "c" + c.id, className: "rt-cred" },
            h2(
              "div",
              { className: "rt-cred-head" },
              h2("span", { className: "rt-cred-host" }, c.host),
              c.username ? h2("span", { className: "rt-tag" }, c.username) : null,
              h2(
                "span",
                { className: "rt-tag rt-tag-passive" },
                c.secret_type || "password"
              ),
              c.privilege ? h2(
                "span",
                { className: "rt-tag rt-tag-active" },
                c.privilege
              ) : null,
              h2("div", { className: "rt-spacer" }),
              h2(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 11 },
                  onClick: (e) => {
                    e.stopPropagation();
                    copyText(String(c.secret_value || ""));
                  }
                },
                "Copy"
              )
            ),
            c.secret_value ? h2(
              "div",
              { className: "rt-secret", title: "Click to select all" },
              c.secret_value
            ) : h2(
              "div",
              { className: "rt-secret-none" },
              "No plaintext recorded -- fill in secret_value via redteam_credential_add so the panel can show it directly"
            ),
            h2(
              "div",
              { className: "rt-cred-meta" },
              [
                c.source ? "source " + c.source : null,
                c.tool ? "tool " + c.tool : null,
                c.secret_ref ? "evidence " + c.secret_ref : null,
                c.found_by_agent ? "by " + c.found_by_agent : null,
                c.found_at ? fmt(c.found_at) : null
              ].filter(Boolean).join(" \xB7 ")
            ),
            c.note ? h2("div", { className: "rt-cred-meta" }, "Note: " + c.note) : null
          )
        )
      ) : h2(
        "div",
        { className: "rt-empty" },
        "No credentials yet (once you capture a password / key / hash, record it with redteam_credential_add and it is reusable in seconds)"
      )
    );
    const accessSection = h2(
      "div",
      null,
      h2(
        "div",
        { className: "rt-section" },
        "Access sessions obtained \xB7 " + accesses.length
      ),
      accesses.length ? accesses.map(
        (a) => h2(
          "div",
          {
            key: "a" + a.id,
            className: "rt-vrow",
            style: {
              cursor: "default",
              gridTemplateColumns: "1fr 110px 80px 80px 1fr"
            }
          },
          h2("span", { className: "rt-mono" }, a.host),
          h2("span", null, a.username || "\u2014"),
          h2(
            "span",
            null,
            h2(
              "span",
              { className: "rt-tag rt-tag-active" },
              a.method || "\u2014"
            )
          ),
          h2("span", null, a.privilege || "\u2014"),
          h2(
            "span",
            { className: "rt-mono", title: a.session_ref || "" },
            a.session_ref || "\u2014"
          )
        )
      ) : h2("div", { className: "rt-empty" }, "None yet")
    );
    const subTabBtn = (key, label, n) => h2(
      "span",
      Object.assign(
        {
          className: "rt-subtab" + (subTab === key ? " on" : "")
        },
        clickable(() => setSubTab(key), {
          label: label + " (" + n + ")",
          expanded: subTab === key
        })
      ),
      label + " " + n
    );
    return h2(
      "div",
      { className: "rt-main" },
      toolbar,
      conclusion,
      h2(
        "div",
        { className: "rt-subtabs" },
        subTabBtn("vulns", "Vulnerabilities", state.total || 0),
        subTabBtn("files", "Attack files", allFiles.length),
        subTabBtn("creds", "Credentials", creds.length),
        subTabBtn("access", "Access sessions", accesses.length),
        h2("div", { className: "rt-spacer" }),
        grouped ? h2(
          "button",
          {
            className: "rt-btn",
            title: "Expand all targets",
            onClick: () => collapse.setAll(
              (state.items || []).map((v) => "target:" + targetKeyOf(v)),
              true
            )
          },
          "Expand all"
        ) : null,
        grouped ? h2(
          "button",
          {
            className: "rt-btn",
            title: "Collapse all targets",
            onClick: () => collapse.setAll(
              (state.items || []).map((v) => "target:" + targetKeyOf(v)),
              false
            )
          },
          "Collapse all"
        ) : null,
        h2(
          "button",
          {
            className: "rt-btn" + (grouped ? " rt-btn-primary" : ""),
            title: grouped ? "Current: grouped by target (see which host gave us what first)" : "Current: one row per vulnerability",
            onClick: () => setGrouped((g) => !g)
          },
          grouped ? "Group by target" : "Flat list"
        )
      ),
      msg ? h2(
        "div",
        { className: msg.err ? "rt-err" : "rt-foot" },
        msg.err || msg.ok
      ) : null,
      needRestart ? h2(
        "div",
        { className: "rt-empty" },
        "The host code for this module has been updated; restart the current host (official exe / community build / dsh web) once for the change to take effect"
      ) : null,
      state.error && !needRestart ? h2("div", { className: "rt-err" }, state.error) : null,
      subTab === "files" ? h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        h2(
          "div",
          { className: "rt-hint", style: { marginBottom: 8 } },
          'Attack files are organized per target directory (the former "Attack files" tab); the files attached to each vulnerability are also visible right in its detail view.' + (orphanFiles.length ? " Right now " + orphanFiles.length + " file(s) have no vuln_id attached; it is worth adding one so they line up with a vulnerability." : "")
        ),
        h2(AttackFilesTab, { engagement: eng, refreshKey })
      ) : subTab === "creds" ? h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        credSection
      ) : subTab === "access" ? h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        accessSection
      ) : h2(
        "div",
        { className: "rt-table" },
        grouped ? null : head,
        rows,
        !state.loading && !state.items.length && !state.error ? h2(
          "div",
          { className: "rt-empty" },
          "No vulnerabilities recorded"
        ) : null
      )
    );
  }
  const STAGE_LABEL = {
    recon: "Recon",
    vuln: "Vulnerability discovery",
    exploit: "Exploitation",
    access: "Access obtained",
    pivot: "Internal pivot",
    data: "Sensitive data",
    other: "Other"
  };
  function ChainTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [loading, setLoading] = import_react2.default.useState(false);
    const [view, setView] = import_react2.default.useState("A");
    const [openId, setOpenId] = import_react2.default.useState(null);
    const load = () => {
      if (!eng) return;
      setLoading(true);
      api({ op: "scoreChain", engagement: eng }).then(
        (r) => {
          setLoading(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => {
          setLoading(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const stages = data && data.stages || [];
    const summary = data && data.summary || null;
    const toggle = (id) => setOpenId((cur) => cur === id ? null : id);
    const CIRCLED = ["\u2460", "\u2461", "\u2462", "\u2463", "\u2464", "\u2465"];
    const hitDetail = (x) => h2(
      "div",
      { className: "rt-flow-detail" },
      h2(
        "div",
        { className: "rt-kv" },
        h2("b", null, "Target"),
        h2(
          "span",
          { className: "rt-mono", style: { wordBreak: "break-all" } },
          x.target || "\u2014"
        )
      ),
      x.asset_ip ? h2(
        "div",
        { className: "rt-kv" },
        h2("b", null, "Asset"),
        h2("span", { className: "rt-mono" }, x.asset_ip)
      ) : null,
      x.vuln_title ? h2(
        "div",
        { className: "rt-kv" },
        h2("b", null, "Exploited vulnerability"),
        h2(
          "span",
          null,
          [x.vuln_cve, x.vuln_title].filter(Boolean).join(" ")
        )
      ) : null,
      h2(
        "div",
        { className: "rt-kv" },
        h2("b", null, "Count"),
        h2(
          "span",
          null,
          "#" + x.nth_of_point + " of its kind \xB7 +" + (x.points || 0) + " pts"
        )
      ),
      h2(
        "div",
        { className: "rt-kv" },
        h2("b", null, "Record"),
        h2(
          "span",
          null,
          fmt(x.recorded_at) + (x.recorded_by ? " \xB7 " + x.recorded_by : "")
        )
      ),
      x.evidence ? h2(Clip, { label: "Results and evidence", text: x.evidence }) : null
    );
    const hitRow = (x) => h2(
      "div",
      {
        key: "h" + x.id,
        className: "rt-ap-hit" + (openId === x.id ? " open" : ""),
        role: "button",
        tabIndex: 0,
        onClick: () => toggle(x.id),
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle(x.id);
          }
        }
      },
      h2(
        "div",
        { className: "rt-ap-hit-head" },
        h2(
          "span",
          {
            className: "rt-ap-pts" + (x.counted ? "" : " uncounted"),
            title: x.capped_reason || void 0
          },
          "+" + (x.counted ? x.points || 0 : 0)
        ),
        h2("span", { className: "rt-ap-hit-name" }, x.point_name),
        x.capped ? h2(
          "span",
          {
            className: "rt-tag rt-tag-warn",
            title: x.capped_reason || "only the highest-scoring hit per asset and port counts"
          },
          "Service maxed out \xB7 no score"
        ) : null,
        x.nth_of_point > 1 ? h2("span", { className: "rt-ap-nth" }, "Hit #" + x.nth_of_point) : null,
        h2(
          "span",
          { className: "rt-ap-hit-target" },
          x.target || x.asset_ip || "\u2014"
        )
      ),
      x.action ? h2(
        "div",
        {
          className: "rt-ap-act" + (x.action_inferred ? " inferred" : "")
        },
        "Action: " + (x.action.title || "(unnamed step)") + (x.action_inferred ? " (inferred)" : "")
      ) : null,
      openId === x.id ? hitDetail(x) : null
    );
    const assetRow = (a) => h2(
      "div",
      { key: "a" + a.id, className: "rt-ap-asset" },
      h2(
        "span",
        {
          className: "rt-scope rt-scope-" + (a.scope === "internal" ? "internal" : "external")
        },
        a.scope === "internal" ? "I" : "E"
      ),
      h2("span", { className: "rt-mono", style: { fontWeight: 600 } }, a.ip),
      a.segment_cidr ? h2("span", { className: "rt-ap-nth" }, a.segment_cidr) : null,
      h2("span", { className: "rt-ap-nth" }, "Ports " + (a.open_ports || 0)),
      a.vulns ? h2("span", { className: "rt-ap-nth" }, "Vulns " + a.vulns) : null,
      a.priority ? h2("span", { className: "rt-tag" }, "Ease " + a.priority) : null,
      h2("div", { className: "rt-spacer" }),
      h2("span", { className: "rt-ap-pts" }, "+" + (a.points || 0) + " pts"),
      h2("span", { className: "rt-ap-nth" }, (a.hits || 0) + " hits")
    );
    const stageA = (st, i) => {
      const isRecon = st.code === "recon";
      const body = [];
      if (isRecon) {
        body.push(
          h2(
            "div",
            { key: "at", className: "rt-ap-sub" },
            "Assets that scored \xB7 " + st.assetCount
          )
        );
        body.push(
          h2(
            "div",
            { key: "al", className: "rt-ap-assets" },
            st.assets.length ? st.assets.map(assetRow) : h2(
              "div",
              { className: "rt-ap-none" },
              "No assets have scored yet"
            )
          )
        );
      } else {
        body.push(
          h2(
            "div",
            { key: "ht", className: "rt-ap-sub" },
            "Hit " + st.hits + " time(s)" + (st.points ? " \xB7 +" + st.points + " pts" : "")
          )
        );
        body.push(
          h2(
            "div",
            { key: "hl", className: "rt-ap-hits" },
            st.items.length ? st.items.map(hitRow) : h2(
              "div",
              { className: "rt-ap-none" },
              "No score in this stage yet"
            )
          )
        );
        if (st.code === "boundary") {
          const selfOnly = (st.tunnels_self_only || []).length;
          body.push(
            h2(
              "div",
              { key: "tt", className: "rt-ap-sub" },
              "Channels crossing the target boundary \xB7 " + st.tunnels.length + " total" + (selfOnly ? " (" + selfOnly + " more only sit on our own VPS / self-hosted server, so they do not count as a breach)" : "")
            )
          );
          if (selfOnly && st.tunnels.length === 0) {
            body.push(
              h2(
                "div",
                { key: "tw", className: "rt-ap-none" },
                "\u26A0\uFE0F Every existing channel lives on our own server and never touches the target -- that is not a boundary breach. You need a target-side channel (reverse shell back to us / an frp client running on the target / suo5 through the target's WebShell)."
              )
            );
          }
          body.push(
            h2(
              "div",
              { key: "tl", className: "rt-ap-tunnels" },
              st.tunnels.length ? st.tunnels.map(
                (t) => h2(
                  "div",
                  { key: "t" + t.id, className: "rt-ap-tunnel" },
                  h2(
                    "span",
                    { className: "rt-tag rt-tag-passive" },
                    t.kind || "tunnel"
                  ),
                  h2(
                    "span",
                    { className: "rt-mono", style: { fontWeight: 600 } },
                    t.listen || "\u2014"
                  ),
                  h2(
                    "span",
                    {
                      className: "rt-tag " + (t.status === "active" ? "rt-tag-live" : ""),
                      style: t.status === "active" ? {} : { opacity: 0.7 }
                    },
                    t.status === "active" ? "Up" : t.status || "unknown"
                  ),
                  h2(
                    "span",
                    {
                      className: "rt-ap-nth",
                      style: {
                        minWidth: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis"
                      }
                    },
                    "Reachable " + (t.reach || "\u2014")
                  )
                )
              ) : h2(
                "div",
                { className: "rt-ap-none" },
                "No tunnel established yet (once it is up, register it with redteam_tunnel_add)"
              )
            )
          );
        }
        if (st.assets.length && st.code !== "boundary") {
          body.push(
            h2(
              "div",
              { key: "at", className: "rt-ap-sub" },
              "Assets involved \xB7 " + st.assetCount
            )
          );
          body.push(
            h2(
              "div",
              { key: "al", className: "rt-ap-assets" },
              st.assets.map(assetRow)
            )
          );
        }
      }
      return h2(
        "div",
        { key: "st" + st.code, className: "rt-ap-stage" },
        h2(
          "div",
          { className: "rt-ap-head", style: { borderLeftColor: st.color } },
          h2(
            "span",
            { className: "rt-ap-no", style: { background: st.color } },
            CIRCLED[i] || "0" + (i + 1)
          ),
          h2("span", { className: "rt-ap-name" }, st.name),
          st.subtitle ? h2("span", { className: "rt-ap-en" }, st.subtitle) : null,
          h2("div", { className: "rt-spacer" }),
          st.points > 0 ? h2(
            "span",
            {
              className: "rt-ap-pts",
              style: {
                background: st.color + "22",
                color: st.color,
                borderColor: st.color + "66"
              }
            },
            "+" + st.points
          ) : null,
          h2(
            "span",
            { className: "rt-ap-cum" },
            "Running total " + st.cumulative + " pts"
          )
        ),
        h2(
          "div",
          { className: "rt-ap-goal", style: { borderLeftColor: st.color } },
          h2(
            "span",
            {
              className: "rt-ap-goal-tag",
              style: { color: st.color, borderColor: st.color + "66" }
            },
            "Stage target"
          ),
          h2("span", null, st.goal)
        ),
        h2(
          "div",
          { className: "rt-ap-result", style: { borderLeftColor: st.color } },
          body
        ),
        i < stages.length - 1 ? h2(
          "div",
          { className: "rt-ap-trans" },
          h2("span", { className: "rt-flow-arrow" }, "\u25BC"),
          st.transition ? h2("span", { className: "rt-ap-trans-t" }, st.transition) : null,
          h2(
            "span",
            { className: "rt-ap-trans-t", style: { marginLeft: "auto" } },
            "Running total " + st.cumulative + " pts"
          )
        ) : h2(
          "div",
          { className: "rt-ap-trans" },
          h2("span", { className: "rt-flow-arrow" }, "\u25BC"),
          h2(
            "span",
            { className: "rt-ap-trans-t" },
            "Total " + (summary && summary.points || 0) + " pts"
          )
        )
      );
    };
    const stageB = (st, i) => h2(
      "div",
      { key: "c" + st.code, className: "rt-ap-col" },
      i > 0 ? h2("span", { className: "rt-ap-col-arrow" }, "\u25B6") : null,
      h2(
        "div",
        { className: "rt-hcol", style: { borderTopColor: st.color } },
        h2(
          "div",
          {
            className: "rt-ap-head",
            style: { borderLeftColor: st.color, padding: "5px 8px" }
          },
          h2(
            "span",
            {
              className: "rt-ap-no",
              style: {
                background: st.color,
                width: 16,
                height: 16,
                fontSize: 10
              }
            },
            String(i + 1)
          ),
          h2(
            "span",
            { className: "rt-ap-name", style: { fontSize: 12 } },
            st.name
          ),
          h2("div", { className: "rt-spacer" }),
          h2(
            "span",
            { className: "rt-ap-cum", style: { fontWeight: 700 } },
            st.cumulative
          )
        ),
        h2("div", { className: "rt-hcol-goal", title: st.goal }, st.goal),
        h2(
          "div",
          { className: "rt-hcol-body" },
          st.code === "boundary" ? h2(
            "div",
            null,
            h2(
              "div",
              { className: "rt-hcol-hit" },
              h2("span", { className: "rt-hcol-pts" }, "+" + st.points),
              h2(
                "span",
                { className: "rt-hcol-name" },
                "Tunnels " + st.tunnels.length
              )
            ),
            st.tunnels.slice(0, 3).map(
              (t) => h2(
                "div",
                { key: "t" + t.id, className: "rt-hcol-sub" },
                "\u25B8 " + (t.kind || "") + " " + (t.listen || "")
              )
            )
          ) : st.code === "recon" ? h2(
            "div",
            null,
            h2(
              "div",
              { className: "rt-hcol-hit" },
              h2("span", { className: "rt-hcol-pts" }, st.assetCount),
              h2("span", { className: "rt-hcol-name" }, "assets scored")
            ),
            st.assets.slice(0, 6).map(
              (a) => h2(
                "div",
                {
                  key: "a" + a.id,
                  className: "rt-hcol-sub",
                  title: a.ip + "  +" + a.points + " pts"
                },
                (a.scope === "internal" ? "I " : "E ") + a.ip + "  +" + a.points
              )
            )
          ) : h2(
            "div",
            null,
            h2(
              "div",
              { className: "rt-hcol-hit" },
              h2("span", { className: "rt-hcol-pts" }, "+" + st.points),
              h2(
                "span",
                { className: "rt-hcol-name" },
                st.hits + " hits"
              )
            ),
            st.items.slice(0, 6).map(
              (x) => h2(
                "div",
                {
                  key: "c" + x.id,
                  className: "rt-hcol-sub",
                  title: x.point_name + "  " + (x.target || "")
                },
                h2("span", { className: "rt-hcol-pts" }, "+" + x.points),
                h2("span", { className: "rt-hcol-name" }, x.point_name)
              )
            ),
            st.items.length > 6 ? h2(
              "div",
              { className: "rt-hcol-none" },
              "\u2026plus " + (st.items.length - 6) + " more"
            ) : null,
            st.assetCount ? h2(
              "div",
              { className: "rt-hcol-none" },
              "Covers " + st.assetCount + " assets"
            ) : null
          )
        )
      )
    );
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Attack chain"),
        h2(
          "span",
          { className: "rt-tag", style: { fontSize: 10.5 } },
          "Recon \u2192 Internet asset access \u2192 Boundary breach \u2192 Internal asset access \u2192 Target access"
        ),
        summary ? h2(
          "span",
          { className: "rt-tag rt-tag-live" },
          "Total " + summary.points + " pts"
        ) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn" + (view === "A" ? " rt-btn-primary" : ""),
            title: "Vertical attack chain: stage by stage, top to bottom",
            onClick: () => setView("A")
          },
          "Chain A"
        ),
        h2(
          "button",
          {
            className: "rt-btn" + (view === "B" ? " rt-btn-primary" : ""),
            title: "Horizontal attack chain: all five stages on one screen",
            onClick: () => setView("B")
          },
          "Chain B"
        ),
        h2(
          "button",
          { className: "rt-btn", disabled: loading, onClick: load },
          loading ? "Loading..." : "Refresh"
        )
      ),
      err ? h2("div", { className: "rt-err" }, err) : null,
      !stages.length && !err && data !== null ? h2(
        "div",
        { className: "rt-empty" },
        "No scoring records yet. Once you get results, record them with redteam_score_hit and this chain will grow."
      ) : view === "A" ? h2("div", { className: "rt-ap" }, stages.map(stageA)) : h2("div", { className: "rt-ap-h" }, stages.map(stageB))
    );
  }
  function groupByStage(reportItems, chain) {
    const byId = new Map((reportItems || []).map((x) => [x.id, x]));
    const groups = [];
    const stageList = chain && chain.stages || [];
    stageList.forEach((st, si) => {
      const items = (st.items || []).map((x) => byId.get(x.id)).filter(Boolean);
      if (items.length === 0) return;
      groups.push({
        code: st.code,
        name: st.name,
        color: st.color || "#64748b",
        ordinal: st.ordinal || si + 1,
        points: st.points || 0,
        cumulative: st.cumulative || 0,
        items
      });
    });
    const grouped = new Set(
      groups.reduce((acc, g) => acc.concat(g.items.map((x) => x.id)), [])
    );
    const rest = (reportItems || []).filter((x) => !grouped.has(x.id));
    if (rest.length > 0) {
      groups.push({
        code: "other",
        name: "Other scores",
        color: "#64748b",
        ordinal: groups.length + 1,
        points: rest.reduce((n, x) => n + (x.counted ? x.points : 0), 0),
        cumulative: 0,
        items: rest
      });
    }
    return groups;
  }
  function ReportTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [msg, setMsg] = import_react2.default.useState(null);
    const collapse = useCollapse("report:" + eng);
    const load = () => {
      if (!eng) return;
      setBusy(true);
      setMsg(null);
      api({ op: "scoreReport", engagement: eng }).then(
        (r) => {
          if (!r || r.ok === false) {
            setBusy(false);
            setErr(r && r.error || "Generation failed");
            return;
          }
          if ((!r.stages || r.stages.length === 0) && (r.items || []).length > 0) {
            api({ op: "scoreChain", engagement: eng }).then(
              (c) => {
                setBusy(false);
                setErr(null);
                setData(
                  Object.assign({}, r, { stages: groupByStage(r.items, c) })
                );
              },
              () => {
                setBusy(false);
                setErr(null);
                setData(r);
              }
            );
            return;
          }
          setBusy(false);
          setErr(null);
          setData(r);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const copy = (text, label) => copyWithFeedback(text, label, (okFlag, message) => {
      setMsg(okFlag ? { ok: message } : { err: message });
    });
    const download = (text, label) => {
      try {
        const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "report-" + String(label || "score").replace(/[^\w.\-]/g, "_") + ".md";
        a.click();
        setTimeout(() => {
          try {
            URL.revokeObjectURL(url);
          } catch {
          }
        }, 1e3);
        setMsg({ ok: "Downloaded: " + label });
      } catch (e) {
        setMsg({ err: "Download failed: " + (e && e.message || e) });
      }
    };
    const items = data && data.items || [];
    const stages = data && data.stages || [];
    const summary = data && data.summary || null;
    const mdText = data && data.markdown || "";
    const CIRCLED = [
      "\u2460",
      "\u2461",
      "\u2462",
      "\u2463",
      "\u2464",
      "\u2465",
      "\u2466",
      "\u2467",
      "\u2468",
      "\u2469",
      "\u246A",
      "\u246B",
      "\u246C",
      "\u246D",
      "\u246E",
      "\u246F",
      "\u2470",
      "\u2471",
      "\u2472",
      "\u2473"
    ];
    const card = (x) => h2(
      "div",
      { key: "r" + x.id, className: "rt-rep" },
      h2(
        "div",
        { className: "rt-rep-head" },
        h2("span", { className: "rt-rep-idx" }, String(x.seq)),
        h2("span", { className: "rt-rep-name" }, x.point_name),
        h2("span", { className: "rt-flow-pts" }, "+" + x.points + " pts"),
        x.nth_of_point > 1 ? h2(
          "span",
          { className: "rt-tag" },
          "#" + x.nth_of_point + " of its kind"
        ) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn",
            style: { padding: "0 6px", fontSize: 11 },
            onClick: () => copy(
              (x.requests || []).map((v) => v.request || "").filter(Boolean).join("\n\n"),
              "Request #" + x.seq
            )
          },
          "Copy request"
        )
      ),
      h2(
        "div",
        { className: "rt-rep-meta" },
        h2("span", null, h2("b", null, "Target ")),
        h2("span", { className: "rt-mono" }, x.target || x.asset_ip || "\u2014")
      ),
      x.gained ? h2(
        "div",
        { className: "rt-rep-meta" },
        h2("b", null, "Gained "),
        h2("span", null, x.gained)
      ) : null,
      x.vuln ? h2(
        "div",
        { className: "rt-rep-meta" },
        h2("b", null, "Exploited vuln "),
        h2(
          "span",
          null,
          [x.vuln.cve, x.vuln.title].filter(Boolean).join(" ")
        )
      ) : null,
      x.evidence ? h2(
        "div",
        { className: "rt-rep-meta" },
        h2("b", null, "Result "),
        h2("span", null, String(x.evidence).replace(/\n+/g, " "))
      ) : null,
      x.recorded_at ? h2(
        "div",
        { className: "rt-rep-meta" },
        h2("b", null, "Acquired "),
        h2(
          "span",
          null,
          fmt(x.recorded_at) + (x.recorded_by ? " (" + (ROLE_LABEL[x.recorded_by] || x.recorded_by) + ")" : "")
        )
      ) : null,
      h2(ShotStrip, {
        eng,
        shots: x.shots,
        total: x.shot_total,
        title: "Evidence screenshots"
      }),
      /* ── Reproduction steps: action records (with the actual commands and output) + credentials + tunnels + WebShell ─────
         The entire delivery value of the report lives here: how the account and password were obtained, how the tunnel was set up -- the user can follow it and reproduce the work. */
      h2(
        "details",
        {
          className: "rt-rep-trace",
          open: x.incomplete === true || (x.steps || []).length === 0
        },
        h2(
          "summary",
          { className: "rt-rep-trace-head", style: { cursor: "pointer" } },
          h2(
            "span",
            { className: "rt-rep-trace-title" },
            "Reproduction steps (click to expand)"
          ),
          (x.steps || []).length ? h2(
            "span",
            { className: "rt-tag" },
            (x.steps || []).length + " actions"
          ) : null,
          (x.credentials || []).length ? h2(
            "span",
            { className: "rt-tag" },
            (x.credentials || []).length + " credentials"
          ) : null,
          (x.tunnels || []).length ? h2(
            "span",
            { className: "rt-tag" },
            (x.tunnels || []).length + " tunnels"
          ) : null,
          x.incomplete ? h2(
            "span",
            { className: "rt-tag rt-tag-warn" },
            "Reproduction material incomplete"
          ) : h2("span", { className: "rt-tag rt-tag-live" }, "Reproducible")
        ),
        h2(
          "div",
          { style: { paddingTop: 6 } },
          x.how ? h2("div", { className: "rt-rep-trace-how" }, x.how) : null,
          (x.steps || []).length === 0 ? h2(
            "div",
            { className: "rt-rep-missing" },
            "\u26A0\uFE0F No attack steps attached: there is no saying how this step was done. Add the action with redteam_chain_add (title / detail / tool / result); scoring can also carry point_code + evidence and do it in one go."
          ) : (x.steps || []).map(
            (s, si) => h2(
              "div",
              { key: "s" + s.id, className: "rt-rep-step" },
              h2(
                "div",
                { className: "rt-rep-step-head" },
                h2(
                  "span",
                  { className: "rt-rep-step-no" },
                  String(si + 1)
                ),
                h2(
                  "span",
                  { className: "rt-rep-step-title" },
                  s.title || "(unnamed action)"
                ),
                s.agent ? h2(
                  "span",
                  { className: "rt-tag" },
                  ROLE_LABEL[s.agent] || s.agent
                ) : null,
                s.stage_code ? h2("span", { className: "rt-tag" }, s.stage_code) : null,
                s.inferred ? h2(
                  "span",
                  { className: "rt-tag" },
                  "Inferred from the same asset"
                ) : null,
                h2("div", { className: "rt-spacer" }),
                s.recorded_at ? h2(
                  "span",
                  {
                    style: {
                      fontSize: 11,
                      color: "var(--dsw-alias-label-secondary)"
                    }
                  },
                  fmt(s.recorded_at)
                ) : null
              ),
              s.detail ? h2("div", { className: "rt-rep-step-detail" }, s.detail) : null,
              h2(
                "div",
                { className: "rt-rep-step-cmd" },
                h2("b", null, "Ran "),
                s.tool ? h2("span", { className: "rt-mono" }, s.tool) : h2(
                  "span",
                  {
                    style: {
                      color: "var(--dsw-alias-state-warn-primary, #f59e0b)"
                    }
                  },
                  "Actual command not recorded (tool of redteam_chain_add)"
                )
              ),
              s.tool ? h2(
                "div",
                { style: { marginTop: 3 } },
                h2(
                  "button",
                  {
                    className: "rt-btn",
                    style: { padding: "0 6px", fontSize: 11 },
                    onClick: () => copy(
                      String(s.tool),
                      "Command for step " + (si + 1)
                    )
                  },
                  "Copy command"
                )
              ) : null,
              s.result ? h2(
                "div",
                { className: "rt-rep-step-result" },
                h2("b", null, "Result "),
                String(s.result).replace(/\n+/g, " ")
              ) : null,
              s.evidence_ref ? h2(
                "div",
                { className: "rt-rep-step-result" },
                h2("b", null, "Evidence "),
                h2("span", { className: "rt-mono" }, s.evidence_ref)
              ) : null
            )
          ),
          /* Where the account and password came from: the credential's origin + how it was obtained */
          (x.credentials || []).length ? h2(
            "div",
            { className: "rt-rep-src" },
            h2(
              "div",
              { className: "rt-rep-src-title" },
              "Credentials obtained (origin traceable)"
            ),
            (x.credentials || []).map(
              (c) => h2(
                "div",
                { key: "c" + c.id, className: "rt-kv" },
                h2(
                  "b",
                  { className: "rt-mono", style: { minWidth: 120 } },
                  c.host || "\u2014"
                ),
                h2(
                  "span",
                  null,
                  (c.username || "(no username)") + " / " + (c.secret_type || "password") + (c.privilege ? " \xB7 privilege " + c.privilege : "") + " \xB7 source " + (c.source || "unlabeled") + (c.tool ? " \xB7 obtained via " + String(c.tool).replace(/\n+/g, " ").slice(0, 160) : "")
                )
              )
            )
          ) : null,
          /* how the tunnel was built */
          (x.tunnels || []).length ? h2(
            "div",
            { className: "rt-rep-src" },
            h2(
              "div",
              { className: "rt-rep-src-title" },
              "Tunnels / channels used"
            ),
            (x.tunnels || []).map(
              (t) => h2(
                "div",
                { key: "t" + t.id, className: "rt-kv" },
                h2(
                  "b",
                  { className: "rt-mono", style: { minWidth: 120 } },
                  (t.kind || "socks5") + " " + (t.listen || "")
                ),
                h2(
                  "span",
                  null,
                  "Entry " + (t.entry || "not registered") + (t.reach ? " \xB7 reachable " + t.reach : "") + " \xB7 target side " + (t.entry_kind || "not declared") + (t.legit === false ? " \xB7 \u26A0\uFE0F not counted as crossing the target boundary" : "") + (t.status ? " \xB7 " + t.status : "") + (t.command ? " \xB7 command " + String(t.command).replace(/\n+/g, " ").slice(0, 160) : "")
                )
              )
            )
          ) : null,
          (x.webshells || []).length ? h2(
            "div",
            { className: "rt-rep-src" },
            h2("div", { className: "rt-rep-src-title" }, "WebShell used"),
            (x.webshells || []).map(
              (w) => h2(
                "div",
                { key: "w" + w.id, className: "rt-kv" },
                h2(
                  "b",
                  { className: "rt-mono", style: { minWidth: 120 } },
                  w.shell_type || "shell"
                ),
                h2(
                  "span",
                  null,
                  (w.url || "") + (w.pass_key ? " \xB7 pass/key " + w.pass_key : "") + (w.privilege ? " \xB7 privilege " + w.privilege : "") + (w.status ? " \xB7 " + w.status : "")
                )
              )
            )
          ) : null,
          (x.gaps || []).length ? h2(
            "div",
            { className: "rt-rep-missing" },
            "\u26A0\uFE0F Reproduction gaps: " + x.gaps.join("; ")
          ) : null
        ),
        (x.requests || []).length === 0 ? h2(
          "div",
          { className: "rt-rep-missing" },
          "\u26A0\uFE0F This item has no raw request on record and cannot be reproduced directly -- add one with redteam_http_evidence_add"
        ) : (x.requests || []).map(
          (r, ri) => h2(
            "div",
            { key: "q" + ri, className: "rt-rep-req" },
            h2(
              "div",
              { className: "rt-rep-req-head" },
              h2(
                "span",
                null,
                "Reproduction request " + (ri + 1) + (r.source === "auto" ? " (auto-matched by target path, please verify)" : "")
              ),
              h2(
                "span",
                { className: "rt-tag" },
                (r.method || "GET") + " " + (r.status === null || r.status === void 0 ? "" : r.status)
              ),
              h2("div", { className: "rt-spacer" }),
              h2(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 11 },
                  onClick: () => copy(String(r.request || ""), "request " + (ri + 1))
                },
                "Copy to Yakit"
              )
            ),
            h2(
              "pre",
              { className: "rt-rep-http" },
              r.request || (r.method || "GET") + " " + (r.url || "") + " HTTP/1.1"
            ),
            r.response ? h2(
              "div",
              null,
              h2(
                "div",
                { className: "rt-rep-req-head" },
                h2("span", null, "Response summary")
              ),
              h2(
                "pre",
                {
                  className: "rt-rep-http",
                  style: { maxHeight: 160 }
                },
                String(r.response).slice(0, 1600)
              )
            ) : null
          )
        ),
        x.note ? h2(
          "div",
          { className: "rt-rep-meta" },
          h2("b", null, "Note "),
          h2("span", null, x.note)
        ) : null
      )
    );
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2(
          "span",
          { style: { fontWeight: 600 } },
          "Attack scoring chain reproduction report"
        ),
        summary ? h2(
          "span",
          { className: "rt-tag rt-tag-live" },
          "Total " + summary.points + " pts"
        ) : null,
        summary ? h2("span", { className: "rt-tag" }, summary.count + " scored items") : null,
        summary ? h2(
          "span",
          {
            className: "rt-tag" + (summary.missingRequests ? "" : " rt-tag-live")
          },
          summary.withRequests + "/" + summary.count + " items carry a raw request"
        ) : null,
        summary ? h2(
          "span",
          {
            className: "rt-tag" + (summary.incomplete ? " rt-tag-warn" : " rt-tag-live"),
            title: "Whether the reproduction chain is complete: attack steps present, actual commands written, vulnerabilities/credentials/tunnels linked"
          },
          "Reproducible " + (summary.count - (summary.incomplete || 0)) + "/" + summary.count
        ) : null,
        summary && summary.serviceCappedExcluded ? h2(
          "span",
          {
            className: "rt-tag rt-tag-warn",
            title: (summary.serviceCapped || []).map(
              (x) => (x.service || "") + " | " + (x.point_name || "")
            ).join("\n") || "Duplicate accounts / database privileges on the same asset and port: the service is maxed out, so they score nothing and stay out of the report"
          },
          "Service maxed out, not scored " + summary.serviceCappedExcluded
        ) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn",
            disabled: busy || !mdText,
            onClick: () => copy(mdText, "the whole report")
          },
          "Copy all"
        ),
        h2(
          "button",
          {
            className: "rt-btn",
            disabled: busy || !mdText,
            onClick: () => download(mdText, data && data.target || eng)
          },
          "Download .md"
        ),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Generating..." : "Regenerate"
        )
      ),
      msg ? h2(
        "div",
        { className: msg.err ? "rt-err" : "rt-foot" },
        msg.err || msg.ok
      ) : null,
      err ? h2("div", { className: "rt-err" }, err) : null,
      h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        stages.length ? h2(
          "div",
          { className: "rt-rep-list" },
          h2(
            "div",
            { className: "rt-rep-tools" },
            h2(
              "button",
              {
                className: "rt-btn",
                onClick: () => collapse.setAll(
                  stages.map((s) => "st:" + s.code),
                  true
                )
              },
              "Expand all"
            ),
            h2(
              "button",
              {
                className: "rt-btn",
                onClick: () => collapse.setAll(
                  stages.map((s) => "st:" + s.code),
                  false
                )
              },
              "Collapse all"
            )
          ),
          stages.map((st) => {
            const open = collapse.isOpen("st:" + st.code, true);
            const toggle = collapse.toggle("st:" + st.code, true);
            return h2(
              "div",
              { key: "g" + st.code, className: "rt-rep-group" },
              h2(
                "div",
                {
                  className: "rt-rep-stage",
                  role: "button",
                  tabIndex: 0,
                  style: { borderLeftColor: st.color },
                  "aria-expanded": open ? "true" : "false",
                  onClick: toggle,
                  onKeyDown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggle(e);
                    }
                  }
                },
                h2("span", { className: "rt-sec-caret" }, open ? "\u25BE" : "\u25B8"),
                h2(
                  "span",
                  {
                    className: "rt-rep-no",
                    style: { background: st.color }
                  },
                  CIRCLED[st.ordinal - 1] || st.ordinal
                ),
                h2("span", { className: "rt-rep-stage-name" }, st.name),
                h2(
                  "span",
                  { className: "rt-rep-stage-n" },
                  st.items.length + " items"
                ),
                h2("div", { className: "rt-spacer" }),
                h2(
                  "span",
                  {
                    className: "rt-rep-pts",
                    style: {
                      background: st.color + "22",
                      color: st.color,
                      borderColor: st.color + "66"
                    }
                  },
                  "+" + st.points + " pts"
                ),
                h2(
                  "span",
                  { className: "rt-ap-cum" },
                  "Running total " + st.cumulative + " pts"
                )
              ),
              open ? h2("div", { className: "rt-rep-body" }, st.items.map(card)) : null
            );
          })
        ) : data === null ? h2("div", { className: "rt-empty" }, "Loading...") : h2(
          "div",
          { className: "rt-empty" },
          h2("div", null, "No deliverable results yet."),
          h2(
            "div",
            { style: { marginTop: 6, fontSize: 12 } },
            "This report only lists results that actually scored; a vulnerability with no score never enters the report. After a result, record it with redteam_score_hit (target asset + what you got) and add redteam_http_evidence_add so it can be reproduced."
          )
        )
      ),
      h2(
        "div",
        { className: "rt-foot" },
        h2(
          "span",
          null,
          "Scope: only scored results are listed, each with a raw request you can paste into Yakit Repeater"
        )
      )
    );
  }
  const FILE_KIND = {
    poc: "POC",
    exp: "EXP",
    script: "Script",
    wordlist: "Wordlist",
    other: "Other"
  };
  function AttackFilesTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [folders, setFolders] = import_react2.default.useState([]);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const collapse = useCollapse("files:" + eng);
    const [detail, setDetail] = import_react2.default.useState(null);
    const load = () => {
      if (!eng) return;
      setBusy(true);
      api({ op: "attackFiles", engagement: eng }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setFolders(r.items || []);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const openFile = (f) => {
      if (detail && detail.id === f.id) {
        setDetail(null);
        return;
      }
      setDetail(null);
      api({ op: "readAttackFile", engagement: eng, id: f.id }).then(
        (r) => {
          if (r && r.ok) setDetail(r);
          else setErr(r && r.error || "Read failed");
        },
        (e) => setErr(String(e && e.message || e))
      );
    };
    const rows = [];
    for (const folder of folders) {
      const fKey = "folder:" + folder.folder;
      const fileNodes = [];
      for (const f of folder.files) {
        fileNodes.push(
          h2(
            "div",
            {
              key: "a" + f.id,
              className: "rt-vrow",
              style: {
                gridTemplateColumns: "18px 1.2fr 60px 1.6fr",
                cursor: "pointer"
              },
              role: "button",
              tabIndex: 0,
              onClick: () => openFile(f),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openFile(f);
                }
              }
            },
            h2(
              "span",
              { className: "rt-sec-caret" },
              detail && detail.id === f.id ? "\u25BE" : "\u25B8"
            ),
            h2("span", { className: "rt-mono" }, f.name),
            h2(
              "span",
              null,
              h2(
                "span",
                { className: "rt-tag rt-tag-active" },
                FILE_KIND[f.kind] || f.kind || "\u2014"
              )
            ),
            h2(
              "span",
              {
                style: {
                  fontSize: 11.5,
                  color: "var(--dsw-alias-label-secondary)"
                },
                title: f.description || ""
              },
              f.description || "\u2014"
            )
          )
        );
        if (!detail || detail.id !== f.id) continue;
        fileNodes.push(
          h2(
            "div",
            {
              key: "ad" + f.id,
              className: "rt-vrow",
              style: { cursor: "default", gridTemplateColumns: "1fr" }
            },
            h2(
              "div",
              { className: "rt-vdetail" },
              h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Effect"),
                h2("span", null, detail.evidence || "\u2014")
              ),
              h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Path"),
                h2(
                  "span",
                  { className: "rt-mono", style: { wordBreak: "break-all" } },
                  detail.path
                )
              ),
              h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Record"),
                h2(
                  "span",
                  null,
                  fmt(detail.created_at) + (detail.created_by ? " \xB7 " + detail.created_by : "")
                )
              ),
              h2(
                "pre",
                {
                  className: "rt-md",
                  style: {
                    border: "1px solid var(--dsw-alias-border-l1)",
                    borderRadius: 6,
                    maxHeight: "40vh",
                    padding: "10px 12px"
                  }
                },
                detail.content || "(empty)"
              )
            )
          )
        );
      }
      rows.push(
        h2(
          Section,
          {
            key: "sec:" + folder.folder,
            tone: "folder",
            title: folder.folder + "/",
            count: folder.count + " files",
            open: collapse.isOpen(fKey, true),
            onToggle: collapse.toggle(fKey, true)
          },
          fileNodes.length ? fileNodes : h2("div", { className: "rt-atest-meta" }, "(empty)")
        )
      );
    }
    const total = folders.reduce((n, f) => n + f.count, 0);
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Attack files"),
        h2(
          "span",
          { className: "rt-tag" },
          folders.length + " targets / " + total + " files"
        ),
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Refreshing..." : "Refresh"
        )
      ),
      err ? h2("div", { className: "rt-err" }, err) : null,
      h2(
        "div",
        { className: "rt-table" },
        rows,
        !folders.length ? h2(
          "div",
          { className: "rt-empty" },
          "No attack files yet (scripts / POCs / EXPs that actually worked show up here, filed per target folder)"
        ) : null
      ),
      h2(
        "div",
        { className: "rt-foot" },
        h2(
          "span",
          null,
          "Directory: attack-files/<IP|URL host|C segment>/ | only files that actually worked are kept"
        )
      )
    );
  }
  const POC_KIND_LABEL = {
    poc: "POC",
    exp: "EXP",
    script: "Script",
    template: "Template",
    payload: "Payload"
  };
  const POC_SOURCE_LABEL = {
    web: "Internet",
    self: "Hand-written",
    manual: "Manual",
    "nuclei-template": "nuclei template",
    kb: "Knowledge base"
  };
  function KnowledgeTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [msg, setMsg] = import_react2.default.useState(null);
    const [q, setQ] = import_react2.default.useState("");
    const [kind, setKind] = import_react2.default.useState("");
    const [category, setCategory] = import_react2.default.useState("");
    const [engagement, setEngagement] = import_react2.default.useState("");
    const [assetTarget, setAssetTarget] = import_react2.default.useState("");
    const [grouped, setGrouped] = import_react2.default.useState(true);
    const [verifiedOnly, setVerifiedOnly] = import_react2.default.useState(false);
    const [openId, setOpenId] = import_react2.default.useState(null);
    const [detail, setDetail] = import_react2.default.useState(null);
    const [detailBusy, setDetailBusy] = import_react2.default.useState(false);
    const [pageError, setPageError] = import_react2.default.useState(null);
    const seq = import_react2.default.useRef(0);
    const tplPageSize = 40;
    const query = (over) => {
      const extra = over || {};
      const offset = Object.prototype.hasOwnProperty.call(
        extra,
        "templateOffset"
      ) ? extra.templateOffset : 0;
      const ticket = ++seq.current;
      const params = Object.assign(
        {
          q: q.trim() || void 0,
          kind: kind || void 0,
          category: category || void 0,
          engagement: engagement || void 0,
          asset_target: assetTarget.trim() || void 0,
          verified: verifiedOnly || void 0,
          templateOffset: offset || 0,
          templateLimit: tplPageSize
        },
        extra
      );
      setBusy(true);
      setMsg(null);
      setErr(null);
      setPageError(null);
      const fail = (reason) => {
        if (ticket !== seq.current) return;
        setBusy(false);
        setData(null);
        setErr(String(reason || "Read failed"));
      };
      api(Object.assign({ op: "pocSearch" }, params)).then(
        (r) => {
          if (ticket !== seq.current) return;
          if (!r || r.ok === false) return fail(r?.error);
          setBusy(false);
          if (extra.templateOffset != null) {
            const page = r.templates;
            if (page?.offset !== offset || !Array.isArray(page.items) || !page.items.length) {
              setPageError(
                "Did not receive the requested page; still showing the previous result."
              );
              return;
            }
            if (JSON.stringify(page.items) === JSON.stringify(tplItems)) {
              setPageError(
                "The endpoint returned the same page again; still showing the previous result."
              );
              return;
            }
          }
          setData(r);
        },
        (e) => fail(e?.message || e)
      );
    };
    import_react2.default.useEffect(() => {
      query({
        q: void 0,
        kind: void 0,
        category: void 0,
        engagement: void 0,
        asset_target: void 0,
        verified: void 0
      });
    }, [refreshKey]);
    const open = (id) => {
      if (openId === id) {
        setOpenId(null);
        setDetail(null);
        return;
      }
      setOpenId(id);
      setDetail(null);
      setDetailBusy(true);
      api({ op: "pocGet", id }).then(
        (r) => {
          setDetailBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Read failed" });
            return;
          }
          setDetail(r);
        },
        (e) => {
          setDetailBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const copy = (text, label) => copyWithFeedback(text, label, (okFlag, message) => {
      setMsg(okFlag ? { ok: message } : { err: message });
    });
    const useIt = (row) => {
      api({
        op: "pocUse",
        id: row.id,
        used_on: "marked manually from the console"
      }).then(
        () => {
          setMsg({ ok: "Recorded one reuse: " + row.title });
          query();
        },
        (e) => setMsg({ err: String(e && e.message || e) })
      );
    };
    const stats = data?.stats || {};
    const items = Array.isArray(data?.items) ? data.items : [];
    const tpl = data?.templates || {};
    const { fileCount, localCount, catShown, conflict } = categoryCounts(tpl);
    const tplItems = Array.isArray(tpl.items) ? tpl.items : [];
    const categories = Array.isArray(stats.byCategory) ? stats.byCategory : [];
    const tplMatched = validCount(tpl.matched);
    const tplStart = validCount(tpl.offset);
    const pageKnown = tplMatched != null && tplStart != null && tplStart + tplItems.length <= tplMatched;
    const turnTpl = (next) => {
      const offset = Math.max(0, next);
      query({ templateOffset: offset });
    };
    const card = (x) => {
      const isOpen = openId === x.id;
      const d = isOpen && detail && detail.id === x.id ? detail : null;
      return h2(
        "div",
        { key: "p" + x.id, className: "rt-kb" + (isOpen ? " open" : "") },
        h2(
          "div",
          {
            className: "rt-kb-head",
            role: "button",
            tabIndex: 0,
            "aria-expanded": isOpen ? "true" : "false",
            onClick: () => open(x.id),
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open(x.id);
              }
            }
          },
          h2("span", { className: "rt-sec-caret" }, isOpen ? "\u25BE" : "\u25B8"),
          h2(
            "span",
            { className: "rt-kb-kind k-" + (x.kind || "poc") },
            POC_KIND_LABEL[x.kind] || x.kind || "POC"
          ),
          h2("span", { className: "rt-kb-title" }, x.title),
          x.cve ? h2("span", { className: "rt-tag rt-tag-passive" }, x.cve) : null,
          x.component ? h2("span", { className: "rt-tag" }, x.component) : null,
          x.verified === 1 ? h2("span", { className: "rt-tag rt-tag-live" }, "Verified") : h2("span", { className: "rt-tag rt-tag-warn" }, "Unverified"),
          h2("div", { className: "rt-spacer" }),
          h2(
            "span",
            { className: "rt-tag" },
            POC_SOURCE_LABEL[x.source] || x.source || "\u2014"
          ),
          x.hit_count ? h2("span", { className: "rt-tag" }, "reused " + x.hit_count) : null
        ),
        /* Source line: category · affected versions · created at · source target · discovered asset -- so you see at a glance "when,
             and on which asset of which organization, was this knowledge discovered" */
        h2(
          "div",
          { className: "rt-kb-sub" },
          [
            x.category ? "category " + (POC_CAT_NAME[x.category] || x.category) : null,
            x.versions ? "affected versions " + x.versions : null,
            x.language || null,
            x.tags || null,
            "created " + fmt(x.created_at),
            x.engagement_name || x.engagement_id ? "source target " + (x.engagement_name || x.engagement_id) : null,
            x.asset_target ? "discovered asset " + x.asset_target : null,
            x.found_by_agent ? "found by role " + (ROLE_LABEL[x.found_by_agent] || x.found_by_agent) : null,
            x.source_url ? "source " + x.source_url : null
          ].filter(Boolean).join(" \xB7 ")
        ),
        isOpen ? h2(
          "div",
          { className: "rt-kb-body" },
          detailBusy && !d ? h2("div", { className: "rt-empty" }, "Loading...") : null,
          d ? h2(
            "div",
            null,
            d.usage ? h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Usage"),
              h2("span", { className: "rt-mono" }, d.usage)
            ) : null,
            d.description ? h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Description"),
              h2("span", null, d.description)
            ) : null,
            d.verified_note ? h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Verification evidence"),
              h2("span", null, d.verified_note)
            ) : null,
            d.used_on ? h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "Last used"),
              h2("span", null, d.used_on)
            ) : null,
            d.path ? h2(
              "div",
              { className: "rt-kv" },
              h2("b", null, "On disk"),
              h2("span", { className: "rt-mono" }, d.path)
            ) : null,
            h2(
              "div",
              { className: "rt-kb-actions" },
              h2(
                "button",
                {
                  className: "rt-btn",
                  disabled: !d.content,
                  onClick: () => copy(d.content || "", "POC body")
                },
                "Copy body"
              ),
              h2(
                "button",
                { className: "rt-btn", onClick: () => useIt(x) },
                "Record a reuse"
              ),
              d.source_url ? h2(
                "button",
                {
                  className: "rt-btn",
                  onClick: () => copy(d.source_url, "source link")
                },
                "Copy source"
              ) : null
            ),
            d.content ? h2(
              "pre",
              { className: "rt-rep-http" },
              d.content.length > 12e3 ? d.content.slice(0, 12e3) + "\n\u2026(truncated; see the on-disk file for the full content)" : d.content
            ) : h2(
              "div",
              { className: "rt-empty" },
              "This entry has metadata only, no body -- once you have the body, add it with redteam_poc_update"
            )
          ) : null
        ) : null
      );
    };
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Knowledge base \xB7 POC / EXP"),
        h2(
          "span",
          { className: "rt-tag" },
          "Knowledge base " + (validCount(stats.total) ?? "\u2014")
        ),
        h2(
          "span",
          { className: "rt-tag rt-tag-live" },
          "Verified " + (validCount(stats.verified) ?? "\u2014")
        ),
        h2(
          "span",
          { className: "rt-tag" },
          "Total reuses " + (validCount(stats.reused) ?? "\u2014")
        ),
        (stats.uncategorized || 0) > 0 && (stats.uncategorized || 0) !== stats.total ? h2(
          "span",
          {
            className: "rt-tag rt-tag-warn",
            title: "These entries are not categorized yet: when the agent fills them in, tag them with the category argument of redteam_poc_add"
          },
          "Uncategorized " + stats.uncategorized
        ) : null,
        data ? h2(
          "span",
          { className: "rt-tag rt-tag-passive" },
          "Local files " + (fileCount ?? "\u2014")
        ) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn" + (grouped ? " rt-btn-primary" : ""),
            title: "Group by category / flat display",
            onClick: () => setGrouped(!grouped)
          },
          grouped ? "Group by category" : "Flat display"
        ),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: () => query() },
          busy ? "Searching..." : "Refresh"
        )
      ),
      /* Category overview: one click filters by that category; see at a glance "how much of each kind of weapon has piled up, and which kinds are still empty" */
      h2(
        "div",
        { className: "rt-kb-cats" },
        categories.filter(
          (c) => c.n > 0 || localCount(c) > 0 || POC_CAT_ORDER.includes(c.code)
        ).map(
          (c) => h2(
            "span",
            {
              key: c.code,
              className: "rt-concl-i" + (category === c.code ? " on" : ""),
              title: (c.hint || POC_CAT_NAME[c.code] || c.code) + " \xB7 local templates " + (localCount(c) ?? "not provided") + " \xB7 knowledge base " + (validCount(c.n) ?? "not provided") + (c.verified ? " (verified " + c.verified + ")" : ""),
              onClick: () => {
                const next = category === c.code ? "" : c.code;
                setCategory(next);
                query({ category: next || void 0 });
              }
            },
            h2("b", null, catShown(c)),
            h2(
              "span",
              null,
              (POC_CAT_NAME[c.code] || c.code) + (c.verified ? " (verified " + c.verified + ")" : "")
            )
          )
        )
      ),
      h2(
        "div",
        { className: "rt-kb-filter" },
        h2("input", {
          className: "rt-input",
          style: { flex: 1, minWidth: 140 },
          placeholder: "Search CVE / component / keyword (body text included)",
          value: q,
          onChange: (e) => setQ(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") query();
          }
        }),
        h2(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 120 },
            value: category,
            onChange: (e) => {
              setCategory(e.target.value);
              query({ category: e.target.value || void 0 });
            }
          },
          h2("option", { value: "" }, "All categories"),
          POC_CAT_ORDER.map(
            (k) => h2("option", { key: k, value: k }, POC_CAT_NAME[k])
          )
        ),
        h2(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 120 },
            value: engagement,
            onChange: (e) => {
              setEngagement(e.target.value);
              query({ engagement: e.target.value || void 0 });
            }
          },
          h2("option", { value: "" }, "All source targets"),
          (Array.isArray(stats.byEngagement) ? stats.byEngagement : []).map(
            (e) => h2(
              "option",
              { key: e.engagement, value: e.engagement },
              e.engagement + " (" + e.n + ")"
            )
          )
        ),
        h2("input", {
          className: "rt-input",
          style: { width: 120 },
          placeholder: "Filter by discovered asset",
          value: assetTarget,
          onChange: (e) => setAssetTarget(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") query();
          }
        }),
        h2(
          "select",
          {
            className: "rt-input",
            style: { maxWidth: 110 },
            value: kind,
            onChange: (e) => {
              setKind(e.target.value);
              query({ kind: e.target.value || void 0 });
            }
          },
          h2("option", { value: "" }, "All kinds"),
          Object.keys(POC_KIND_LABEL).map(
            (k) => h2("option", { key: k, value: k }, POC_KIND_LABEL[k])
          )
        ),
        h2(
          "label",
          { className: "rt-kb-check" },
          h2("input", {
            type: "checkbox",
            checked: verifiedOnly,
            onChange: (e) => {
              setVerifiedOnly(e.target.checked);
              query({ verified: e.target.checked || void 0 });
            }
          }),
          "Verified only"
        ),
        h2(
          "button",
          { className: "rt-btn rt-btn-primary", onClick: () => query() },
          "Search"
        )
      ),
      msg ? h2(
        "div",
        { className: msg.err ? "rt-err" : "rt-foot" },
        msg.err || msg.ok
      ) : null,
      err ? h2(
        "div",
        { className: "rt-err", role: "alert" },
        "Knowledge base read failed \xB7 " + err
      ) : null,
      data && !busy ? h2(
        "div",
        { className: "rt-foot", role: "status" },
        !Array.isArray(tpl.items) ? "Local file details were not received." : !tplItems.length && fileCount > 0 ? "This machine has " + fileCount + " files, but no local records were returned this time." : "This page returned " + tplItems.length + " local records.",
        conflict ? "Local category counts conflict. Affected categories show only the known KB record count; their total is unknown." : categories.length === 0 ? "Category statistics were not received." : categories.some(
          (c) => localCount(c) == null || validCount(c.n) == null
        ) ? 'Category statistics are incomplete. "\u2014" means the total is unknown; "KB" counts only knowledge base records.' : null
      ) : null,
      pageError ? h2("div", { className: "rt-err", role: "alert" }, pageError) : null,
      !err && data && data.dbPath ? h2(
        "div",
        { className: "rt-foot", style: { marginBottom: 6, fontSize: 11 } },
        "Knowledge base: " + data.dbPath + (data.root ? " (root " + data.root + ")" : "")
      ) : null,
      h2(
        "div",
        { className: "rt-table" },
        (() => {
          if (!grouped) return items.map(card);
          const buckets = /* @__PURE__ */ new Map();
          for (const x of items) {
            const code = POC_CAT_NAME[x.category] ? x.category : "other";
            if (!buckets.has(code)) buckets.set(code, []);
            buckets.get(code).push(x);
          }
          const order = POC_CAT_ORDER.filter((c) => buckets.has(c));
          for (const code of buckets.keys())
            if (!order.includes(code)) order.push(code);
          const out = [];
          for (const code of order) {
            const list = buckets.get(code);
            out.push(
              h2(
                "div",
                { key: "g" + code, className: "rt-kb-cat" },
                h2(
                  "span",
                  { className: "rt-kb-cat-name" },
                  POC_CAT_NAME[code] || code
                ),
                h2("span", { className: "rt-tag" }, list.length + " entries"),
                h2(
                  "span",
                  { className: "rt-tag rt-tag-live" },
                  "Verified " + list.filter((x) => x.verified === 1).length
                ),
                h2("span", { className: "rt-spacer" }),
                h2(
                  "span",
                  {
                    style: {
                      fontSize: 11,
                      color: "var(--dsw-alias-label-secondary)"
                    }
                  },
                  "Newest " + fmt(
                    list.map((x) => x.created_at).filter(Boolean).sort().pop()
                  )
                )
              )
            );
            for (const x of list) out.push(card(x));
          }
          return out;
        })(),
        tplItems.length ? h2(
          "div",
          { className: "rt-kb-tpl" },
          h2(
            "div",
            { className: "rt-ap-sub" },
            pageKnown ? "Local records \xB7 " + (tplStart + 1) + "\u2013" + (tplStart + tplItems.length) + " / " + tplMatched : "Local records \xB7 this response returned " + tplItems.length + " entries. Paging information is missing or inconsistent, so the page number cannot be confirmed."
          ),
          tplItems.map(
            (t, i) => h2(
              "div",
              { key: "t" + tplStart + "-" + i, className: "rt-kb-tpl-row" },
              h2("span", { className: "rt-tag" }, t.severity || "\u2014"),
              t.category ? h2(
                "span",
                { className: "rt-tag" },
                POC_CAT_NAME[t.category] || t.category
              ) : null,
              h2(
                "span",
                { className: "rt-mono rt-kb-tpl-path", title: t.path },
                t.path
              ),
              h2(
                "span",
                { className: "rt-kb-tpl-name", title: t.name },
                t.name || ""
              ),
              h2(
                "button",
                {
                  className: "rt-btn",
                  style: { padding: "0 6px", fontSize: 10.5 },
                  onClick: () => copy(
                    "nuclei -t " + t.path + " -u <target>",
                    "template command"
                  )
                },
                "Copy command"
              )
            )
          ),
          h2(
            "div",
            { className: "rt-kb-actions" },
            h2(
              "button",
              {
                className: "rt-btn",
                disabled: busy || !pageKnown || !!pageError || tplStart <= 0,
                onClick: () => turnTpl(tplStart - tplPageSize)
              },
              "Previous page"
            ),
            h2(
              "button",
              {
                className: "rt-btn",
                disabled: busy || !pageKnown || !!pageError || tplStart + tplItems.length >= tplMatched,
                onClick: () => turnTpl(tplStart + tplPageSize)
              },
              "Next page"
            )
          ),
          tpl.dir ? h2(
            "div",
            { className: "rt-foot" },
            h2("span", null, "Template directory: " + tpl.dir)
          ) : null
        ) : null,
        busy ? h2(
          "div",
          { className: "rt-empty", role: "status" },
          data ? "Refreshing; still showing the previous result\u2026" : "Loading\u2026"
        ) : null,
        data && !busy && !items.length && !tplItems.length ? h2(
          "div",
          { className: "rt-empty" },
          !Array.isArray(data.items) ? "No knowledge base list received." : stats.total === 0 ? "No knowledge base records yet." : "No knowledge base records on this page.",
          tpl.dir ? h2(
            "div",
            {
              style: { marginTop: 6, fontSize: 11 },
              className: "rt-mono"
            },
            "Template directory: " + tpl.dir
          ) : null
        ) : null
      ),
      h2(
        "div",
        { className: "rt-foot" },
        h2(
          "span",
          null,
          'Globally shared (across targets) | on disk: pocs/<code>/ | only generic, reusable POC/EXP go here; target-specific scripts belong under "Attack files"'
        )
      )
    );
  }
  function EnvironmentCheck() {
    const [report, setReport] = import_react2.default.useState(null);
    const [selected, setSelected] = import_react2.default.useState([]);
    const [confirming, setConfirming] = import_react2.default.useState(false);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [error, setError] = import_react2.default.useState("");
    const job = report?.job;
    const running = !!job?.running;
    const disabled = busy || running;
    const chosen = report?.items.filter((item) => selected.includes(item.id)) || [];
    const read = async (install = false) => {
      setBusy(true);
      setError("");
      setConfirming(false);
      try {
        const r = await api(
          install ? { op: "ordinaryInstall", confirmed: true, ids: selected } : { op: "ordinaryCheck" }
        );
        if (!r?.ok || !Array.isArray(r.items) || !Array.isArray(r.checks))
          throw Error(
            r?.error || "The host did not return a self-check result; check the plugin version."
          );
        setReport(r);
        setSelected(
          r.items.filter((item) => item.installable).map((item) => item.id)
        );
      } catch (e) {
        setError(
          (install ? "Install state was not confirmed; run the check again." : "Self-check failed. ") + e.message
        );
        setReport(null);
      } finally {
        setBusy(false);
      }
    };
    import_react2.default.useEffect(() => {
      if (!running || busy) return;
      const timer = setTimeout(() => read(), 1800);
      return () => clearTimeout(timer);
    }, [running, busy, report]);
    return h2(
      "section",
      { className: "rt-card", "aria-label": "Basic environment" },
      h2(
        "div",
        { className: "rt-env-head" },
        h2(
          "h4",
          null,
          "Basic environment",
          report ? " \xB7 " + platformLabel(platformDisplay(report.platform)) : ""
        ),
        h2(
          "button",
          { className: "rt-btn", disabled, onClick: () => read() },
          running ? "Installing\u2026" : busy ? "Checking\u2026" : "One-click environment check"
        )
      ),
      h2(
        "p",
        { className: "rt-env-note" },
        "Read-only check of the runtime environment and saved configuration on the device running DSH. It does not save the form, run detected commands, or modify the proxy."
      ),
      error && h2("p", { className: "rt-err", role: "alert" }, error),
      report && h2(
        import_react2.default.Fragment,
        null,
        h2(
          "div",
          { className: "rt-env-grid" },
          [...report.checks, ...report.items].map(
            (item) => h2(
              "div",
              { key: item.label, className: "rt-env-line" },
              item.installable ? h2(
                "label",
                null,
                h2("input", {
                  type: "checkbox",
                  disabled: disabled || confirming,
                  checked: selected.includes(item.id),
                  onChange: (e) => setSelected(
                    e.target.checked ? [...selected, item.id] : selected.filter((id) => id !== item.id)
                  )
                }),
                " ",
                item.label
              ) : h2("span", null, item.label),
              h2(
                "span",
                {
                  className: "rt-tag " + (item.issue || item.present === false ? "rt-tag-warn" : "rt-tag-live")
                },
                item.detail
              )
            )
          )
        ),
        h2(
          "div",
          { role: "status" },
          running && h2(
            "p",
            null,
            "Processing ",
            job.current,
            "; rechecks automatically when done."
          ),
          job && !running && h2("div", { className: "rt-env-note" }, "Latest install results"),
          job?.results.map(
            (result) => h2(
              "div",
              {
                key: result.label,
                className: result.error ? "rt-err" : "rt-env-note"
              },
              result.label,
              " \xB7 ",
              result.error || result.status
            )
          ),
          job?.error && h2("div", { className: "rt-err" }, job.error)
        ),
        !running && report.items.some((item) => !item.present) && h2(
          "p",
          { className: "rt-env-note" },
          report.blocked || "Only check ordinary dependencies that need installing. Not found means the current host did not find that command in common directories or the search path."
        ),
        !running && report.items.some((item) => item.installable) && (confirming ? h2(
          "div",
          null,
          h2(
            "p",
            null,
            "Will install via ",
            report.manager,
            " on the device running DSH: ",
            chosen.map((item) => item.label).join(", "),
            ". The package manager may install required dependencies as well. Existing items are skipped, and privileges are not elevated automatically."
          ),
          h2(
            "div",
            { className: "rt-env-head" },
            h2(
              "button",
              {
                className: "rt-btn",
                disabled,
                onClick: () => setConfirming(false)
              },
              "Cancel"
            ),
            h2(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: disabled || !chosen.length,
                onClick: () => read(true)
              },
              "Confirm install"
            )
          )
        ) : h2(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            style: { marginTop: 8 },
            disabled: disabled || !chosen.length,
            onClick: () => setConfirming(true)
          },
          "Install selected dependencies (",
          chosen.length,
          ")"
        ))
      )
    );
  }
  function EnvTab(props) {
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [draft, setDraft] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [msg, setMsg] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [folderPath, setFolderPath] = import_react2.default.useState("");
    const applyDraftFrom = (r) => {
      const c = r && r.config || {};
      setDraft({
        platform: c.platform || "auto",
        toolkitDir: c.toolkitDir || "",
        nucleiTemplatesDir: c.nucleiTemplatesDir || "",
        binDirsText: (c.binDirs || []).join("\n"),
        tools: Object.assign({}, c.tools || {}),
        env: Object.assign(
          { FOFA_KEY: "", REDTEAM_VPS_HOST: "", REDTEAM_VPS_KEY: "" },
          c.env || {}
        ),
        notes: c.notes || ""
      });
      if (c.toolkitDir) setFolderPath(c.toolkitDir);
    };
    const load = () => {
      setBusy(true);
      setMsg(null);
      api({ op: "platformConfigGet" }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
          applyDraftFrom(r);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [refreshKey]);
    const save = () => {
      if (!draft) return;
      setBusy(true);
      setMsg(null);
      const config = {
        platform: draft.platform,
        toolkitDir: draft.toolkitDir,
        nucleiTemplatesDir: draft.nucleiTemplatesDir,
        binDirs: String(draft.binDirsText || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean),
        tools: draft.tools,
        env: draft.env,
        notes: draft.notes,
        envAdaptConfigured: true,
        envAdaptSkip: false
      };
      api({ op: "platformConfigSave", config }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Save failed" });
            return;
          }
          setData(r);
          setMsg({
            ok: "Saved to " + (r.config && r.config.path || "$DSH_HOME/redteam/config.json")
          });
          applyDraftFrom(r);
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const assignFolder = () => {
      const dir = String(
        folderPath || draft && draft.toolkitDir || ""
      ).trim();
      if (!dir) {
        setMsg({ err: "Fill in the folder path where the tools live first" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "platformAssignToolkit", dir }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Auto-assign failed" });
            return;
          }
          setData(r);
          applyDraftFrom(r);
          setMsg({
            ok: "Assigned " + (r.assignedCount || 0) + " tools from the folder" + (r.nucleiTemplatesDir ? ", and detected nuclei-templates" : "")
          });
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const setTool = (id, value) => setDraft(
      (d) => d ? Object.assign({}, d, {
        tools: Object.assign({}, d.tools, { [id]: value })
      }) : d
    );
    const setEnv = (key, value) => setDraft(
      (d) => d ? Object.assign({}, d, {
        env: Object.assign({}, d.env, { [key]: value })
      }) : d
    );
    const runtime = data && data.runtime || {};
    const adapt = data && data.adapt || {};
    const tools = data && data.tools && data.tools.items || [];
    const found = tools.filter((t) => t.path).length;
    const defaultToolkit = data && data.toolkitDir || "$DSH_HOME/redteam/toolkit";
    const defaultNuclei = data && data.nucleiTemplatesDir || defaultToolkit + "/nuclei-templates";
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Environment Setup"),
        h2(
          "span",
          { className: "rt-tag" },
          platformLabel(
            runtime.nodePlatform ? platformDisplay(runtime.nodePlatform, data?.config?.platform) : runtime.effective || "unknown"
          )
        ),
        adapt.kali ? h2("span", { className: "rt-tag rt-tag-live" }, "Kali") : null,
        h2(
          "span",
          {
            className: "rt-tag" + (adapt.ready ? " rt-tag-live" : " rt-tag-warn")
          },
          adapt.ready ? "Ready \xB7 " + (adapt.reason || "") : "Not configured"
        ),
        h2(
          "span",
          { className: "rt-tag" + (found ? " rt-tag-live" : " rt-tag-warn") },
          "Tools " + found + "/" + tools.length
        ),
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Reading..." : "Refresh"
        ),
        h2(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy || !draft,
            onClick: save
          },
          "Save"
        )
      ),
      h2(
        "div",
        { className: "rt-pane", style: { minHeight: 0 } },
        err ? h2("div", { className: "rt-err" }, err) : null,
        msg ? h2(
          "div",
          { className: msg.err ? "rt-err" : "rt-foot" },
          msg.err || msg.ok
        ) : null,
        h2(EnvironmentCheck),
        h2(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 }
          },
          adapt.message || "All optional: leave blank to use the default path / auto-discovery. Anything filled in overrides the default. Keys are only needed for recon / reverse shells."
        ),
        h2(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 }
          },
          h2(
            "div",
            { style: { fontWeight: 600, marginBottom: 6 } },
            "Tool folder -> auto-assign"
          ),
          h2(
            "div",
            { style: { marginBottom: 8, opacity: 0.9 } },
            'When all the tools sit in one folder (subfolders included), fill in the path and click "Auto-assign": it writes toolkitDir and matches nmap / nuclei / fscan and friends by file name into the fields below.'
          ),
          h2(
            "div",
            { style: { display: "flex", gap: 8, alignItems: "center" } },
            h2("input", {
              className: "rt-input",
              style: { flex: 1 },
              placeholder: "e.g. D:\\pentest-tools or /opt/toolkit",
              value: folderPath,
              onChange: (e) => setFolderPath(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") assignFolder();
              }
            }),
            h2(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: busy,
                onClick: assignFolder
              },
              busy ? "Scanning..." : "Auto-assign"
            )
          )
        ),
        data && data.hint ? h2(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.6 }
          },
          data.hint
        ) : null,
        data && data.egress ? h2(
          "div",
          {
            className: "rt-card",
            style: { margin: "0 0 8px", fontSize: 12, lineHeight: 1.55 }
          },
          h2(
            "div",
            { style: { fontWeight: 600, marginBottom: 6 } },
            "Egress state (borrowed from Z3r0 egress, read-only)"
          ),
          h2(
            "div",
            { className: "rt-mono", style: { fontSize: 11 } },
            "HTTP_PROXY=" + (data.egress.http_proxy || "(empty)")
          ),
          h2(
            "div",
            { className: "rt-mono", style: { fontSize: 11 } },
            "HTTPS_PROXY=" + (data.egress.https_proxy || "(empty)")
          ),
          h2(
            "div",
            { className: "rt-mono", style: { fontSize: 11 } },
            "ALL_PROXY=" + (data.egress.all_proxy || "(empty)")
          ),
          h2(
            "div",
            { className: "rt-mono", style: { fontSize: 11 } },
            "NO_PROXY=" + (data.egress.no_proxy || "(empty)")
          ),
          h2(
            "div",
            { style: { marginTop: 6, opacity: 0.85 } },
            data.egress.note || ""
          )
        ) : null,
        !draft ? h2("div", { className: "rt-empty" }, "Loading...") : h2(
          "div",
          null,
          h2(
            "div",
            { className: "rt-card" },
            h2("h4", null, "Platform and directories"),
            h2(
              "div",
              { style: { display: "grid", gap: 8 } },
              h2(
                "label",
                { style: { fontSize: 12 } },
                "Platform mode",
                h2(
                  "select",
                  {
                    className: "rt-input",
                    style: {
                      display: "block",
                      width: "100%",
                      marginTop: 4
                    },
                    value: draft.platform,
                    onChange: (e) => setDraft(
                      Object.assign({}, draft, {
                        platform: e.target.value
                      })
                    )
                  },
                  h2(
                    "option",
                    { value: "auto" },
                    "auto (follow this machine, default)"
                  ),
                  h2("option", { value: "windows" }, "windows"),
                  h2("option", { value: "linux" }, "linux")
                )
              ),
              h2(
                "label",
                { style: { fontSize: 12 } },
                "Toolkit directory toolkitDir (blank = default)",
                h2("input", {
                  className: "rt-input",
                  style: { display: "block", width: "100%", marginTop: 4 },
                  placeholder: "Default: " + defaultToolkit,
                  value: draft.toolkitDir,
                  onChange: (e) => setDraft(
                    Object.assign({}, draft, {
                      toolkitDir: e.target.value
                    })
                  )
                })
              ),
              h2(
                "label",
                { style: { fontSize: 12 } },
                "nuclei template directory (blank = auto: toolkit/nuclei-templates)",
                h2("input", {
                  className: "rt-input",
                  style: { display: "block", width: "100%", marginTop: 4 },
                  placeholder: "Default: " + defaultNuclei,
                  value: draft.nucleiTemplatesDir,
                  onChange: (e) => setDraft(
                    Object.assign({}, draft, {
                      nucleiTemplatesDir: e.target.value
                    })
                  )
                })
              ),
              h2(
                "label",
                { style: { fontSize: 12 } },
                "Tool search directories binDirs (blank = search toolkit + PATH only; one per line)",
                h2("textarea", {
                  className: "rt-input",
                  rows: 4,
                  style: {
                    display: "block",
                    width: "100%",
                    marginTop: 4,
                    fontFamily: "var(--dsw-font-mono, monospace)"
                  },
                  placeholder: "Optional. For example: " + String.fromCharCode(10) + "D:\\tools" + String.fromCharCode(10) + "D:\\pentest-bin",
                  value: draft.binDirsText,
                  onChange: (e) => setDraft(
                    Object.assign({}, draft, {
                      binDirsText: e.target.value
                    })
                  )
                })
              )
            )
          ),
          h2(
            "div",
            { className: "rt-card" },
            h2(
              "h4",
              null,
              "Keys and VPS (blank = no override; process env vars win)"
            ),
            h2(
              "div",
              { style: { display: "grid", gap: 8 } },
              ["FOFA_KEY", "REDTEAM_VPS_HOST", "REDTEAM_VPS_KEY"].map(
                (k) => h2(
                  "label",
                  { key: k, style: { fontSize: 12 } },
                  k + " (optional)",
                  h2("input", {
                    className: "rt-input",
                    style: {
                      display: "block",
                      width: "100%",
                      marginTop: 4
                    },
                    type: k === "FOFA_KEY" ? "password" : "text",
                    placeholder: k === "REDTEAM_VPS_KEY" ? "Leave blank; fill in the absolute path to the private key when needed" : k === "REDTEAM_VPS_HOST" ? "Leave blank; fill in user@host when needed" : "Leave blank; fill it in when you do recon",
                    value: draft.env && draft.env[k] || "",
                    onChange: (e) => setEnv(k, e.target.value)
                  })
                )
              )
            )
          ),
          h2(
            "div",
            { className: "rt-card" },
            h2("h4", null, "Tool executables (blank = auto-discover)"),
            h2(
              "div",
              {
                style: {
                  fontSize: 11.5,
                  color: "var(--dsw-alias-label-secondary)",
                  marginBottom: 8
                }
              },
              "Resolution order: absolute path in this table -> toolkitDir -> binDirs -> PATH. Blank falls back to the default lookup."
            ),
            tools.map(
              (t) => h2(
                "div",
                { key: t.id, style: { marginBottom: 8 } },
                h2(
                  "div",
                  {
                    style: {
                      display: "flex",
                      gap: 8,
                      alignItems: "center",
                      marginBottom: 4
                    }
                  },
                  h2(
                    "span",
                    { style: { fontWeight: 600, minWidth: 88 } },
                    t.label || t.id
                  ),
                  t.path ? h2(
                    "span",
                    { className: "rt-tag rt-tag-live", title: t.path },
                    t.source + " \xB7 found"
                  ) : h2(
                    "span",
                    { className: "rt-tag rt-tag-warn" },
                    "Not found (leave blank until it is installed)"
                  )
                ),
                h2("input", {
                  className: "rt-input",
                  style: { width: "100%" },
                  placeholder: "Leave blank to auto-discover: " + (t.names || []).slice(0, 3).join(" / "),
                  value: draft.tools && draft.tools[t.id] || "",
                  onChange: (e) => setTool(t.id, e.target.value)
                }),
                t.path ? h2(
                  "div",
                  {
                    className: "rt-mono",
                    style: {
                      fontSize: 10.5,
                      marginTop: 2,
                      opacity: 0.8
                    }
                  },
                  t.path
                ) : null
              )
            )
          ),
          h2(
            "div",
            { className: "rt-card" },
            h2("h4", null, "Notes"),
            h2("textarea", {
              className: "rt-input",
              rows: 3,
              style: { width: "100%" },
              placeholder: "Optional. E.g. the tools came from some portable bundle",
              value: draft.notes,
              onChange: (e) => setDraft(
                Object.assign({}, draft, { notes: e.target.value })
              )
            })
          ),
          h2(
            "div",
            { className: "rt-foot" },
            h2(
              "span",
              null,
              "Config file: " + (data && data.config && data.config.path || "$DSH_HOME/redteam/config.json") + " | every blank field falls back to the default"
            )
          )
        )
      )
    );
  }
  function ScoreTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [openId, setOpenId] = import_react2.default.useState(null);
    const [form, setForm] = import_react2.default.useState(null);
    const [msg, setMsg] = import_react2.default.useState(null);
    const load = () => {
      if (!eng) return;
      setBusy(true);
      api({ op: "scores", engagement: eng }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const startEdit = (p) => setForm({
      id: p.id,
      name: p.name,
      category: p.category || "",
      points: p.points,
      description: p.description || "",
      enabled: p.enabled,
      builtin: p.builtin === true,
      src: p.src,
      cap: p.cap,
      rule: p.rule
    });
    const startNew = () => {
      setForm({
        name: "",
        category: "",
        points: 10,
        description: "",
        enabled: true,
        builtin: false
      });
      setMsg(null);
    };
    const setField = (k, v) => setForm((f) => Object.assign({}, f, { [k]: v }));
    const save = () => {
      if (!form || !form.name) {
        setMsg({ err: "The name cannot be empty" });
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "saveScorePoint", engagement: eng, point: form }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Save failed" });
            return;
          }
          if (r.overridden === false) {
            setMsg({
              err: `Saved the on/off switch. The score was not changed: this is a built-in score item shipped with the Scoring Rules, whose score / cap / counting rule are locked by the rule (one rule's cap is summed over every score item in the group, so changing a single item's score lets one hit eat the whole group's cap). To set a custom score, use "+ New score item".`
            });
          } else {
            setMsg({ ok: r.note || "Saved" });
          }
          setForm(null);
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const remove = () => {
      if (!form || !form.id) {
        setForm(null);
        return;
      }
      setBusy(true);
      setMsg(null);
      api({ op: "deleteScorePoint", engagement: eng, id: form.id }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Delete failed" });
            return;
          }
          setMsg({ ok: "Deleted" });
          setForm(null);
          setOpenId(null);
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const summary = data && data.summary || {
      achievedPoints: 0,
      pointCount: 0,
      hitPointCount: 0,
      hitCount: 0,
      selfCreatedHits: 0,
      serviceCappedHits: 0
    };
    const items = data && data.items || [];
    const groups = data && data.ruleGroups && data.ruleGroups.length ? data.ruleGroups : [
      {
        key: "all",
        name: "",
        capSum: 0,
        points: 0,
        counted: 0,
        tiers: items
      }
    ];
    const rows = [];
    for (const g of groups) {
      if (g.name) {
        rows.push(
          h2(
            "div",
            { key: "g-" + g.key, className: "rt-score-group" },
            h2("span", null, g.name),
            h2(
              "span",
              { className: "rt-sg-sub" },
              g.tiers.length + " items" + (g.capSum > 0 ? " \xB7 the per-item caps add up to " + g.capSum + " pts (items are independent and do not accumulate across items)" : "")
            ),
            h2("div", { className: "rt-spacer" }),
            g.points > 0 ? h2(
              "span",
              { className: "rt-tag rt-tag-active" },
              "+" + g.points + " pts"
            ) : null
          )
        );
      }
      for (const p of g.tiers) {
        const achieved = p.hits.length > 0;
        const open = openId === p.id;
        rows.push(
          h2(
            "div",
            {
              key: "sp" + p.id,
              className: "rt-score-row",
              role: "button",
              tabIndex: 0,
              onClick: () => setOpenId(open ? null : p.id),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setOpenId(open ? null : p.id);
                }
              }
            },
            h2("span", { className: "rt-sec-caret" }, open ? "\u25BE" : "\u25B8"),
            h2(
              "span",
              null,
              h2(
                "span",
                {
                  className: achieved ? "rt-pri rt-pri-high" : "rt-pri rt-pri-low",
                  style: achieved ? {} : {
                    background: "var(--dsw-alias-bg-layer-2)",
                    color: "var(--dsw-alias-label-secondary)"
                  }
                },
                p.points + " pts"
              )
            ),
            h2(
              "span",
              { title: p.description || "" },
              p.name,
              p.tier ? h2("span", { className: "rt-scope" }, " " + p.tier) : null
            ),
            /* Hits and cap: how many times this item counted and how much of the cap is used (G3 caps are per item; once maxed it stops accumulating) */
            h2(
              "span",
              {
                title: p.capped > 0 ? "Counted " + p.counted + " time(s), and " + p.capped + ' more did not score because of "' + (p.scope_label || "Scoring scope") + '" or because the cap was reached' : p.scope_label || ""
              },
              h2(
                "span",
                { className: "rt-sec-count" },
                p.hits.length > 0 ? p.counted + " hits" : "No hits"
              ),
              p.cap > 0 ? h2(
                "span",
                { className: "rt-scope" },
                " cap " + (p.cap_used === null ? 0 : p.cap_used) + "/" + p.cap
              ) : null
            ),
            h2(
              "span",
              { style: { textAlign: "right" } },
              p.earned > 0 ? h2(
                "span",
                { className: "rt-tag rt-tag-active" },
                "+" + p.earned + " pts"
              ) : h2(
                "span",
                { style: { color: "var(--dsw-alias-label-secondary)" } },
                "\u2014"
              )
            )
          )
        );
        if (!open) continue;
        const hitNodes = p.hits.map(
          (hh, hi) => h2(
            "div",
            {
              key: "h" + hh.id,
              className: "rt-hit-row" + (hh.self_created ? " self-created" : "") + (hh.capped ? " service-capped" : "")
            },
            h2("span", { className: "rt-hit-idx" }, String(hi + 1)),
            h2(
              "span",
              {
                className: "rt-hit-asset",
                title: hh.target || hh.asset_ip || ""
              },
              hh.asset_ip || hh.target || "no asset specified"
            ),
            hh.self_created ? h2(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title: "Self-registered / self-built accounts do not count as scored access; they are process notes only"
              },
              "Self-built \xB7 no score"
            ) : null,
            hh.capped ? h2(
              "span",
              {
                className: "rt-tag rt-tag-warn",
                title: hh.capped_reason || "only the highest-scoring hit per asset and port counts, so this one does not score"
              },
              "Service maxed out \xB7 no score" + (hh.service ? " (" + hh.service + ")" : "")
            ) : null,
            hh.shot_count ? h2(
              "span",
              {
                className: "rt-tag",
                title: "This hit has evidence screenshots (expand the score item to see representative images)"
              },
              "img " + hh.shot_count
            ) : null,
            h2("span", { className: "rt-hit-time" }, fmt(hh.recorded_at)),
            h2(
              "button",
              {
                className: "rt-btn",
                style: { padding: "0 5px", fontSize: 10.5 },
                title: "Copy this hit",
                onClick: (e) => {
                  e.stopPropagation();
                  copyText(
                    (hh.asset_ip || hh.target || "") + "  " + (hh.evidence || "")
                  );
                }
              },
              "Copy"
            ),
            hh.evidence ? h2(
              "span",
              { className: "rt-hit-txt", title: hh.evidence },
              String(hh.evidence).replace(/\n+/g, " ")
            ) : h2(
              "span",
              { className: "rt-hit-txt none" },
              "No account/password or result filled in"
            )
          )
        );
        rows.push(
          h2(
            "div",
            {
              key: "spd" + p.id,
              className: "rt-score-row",
              style: { cursor: "default", gridTemplateColumns: "1fr" }
            },
            h2(
              "div",
              { className: "rt-score-detail" },
              p.description ? h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Scoring condition"),
                h2("span", null, p.description)
              ) : null,
              h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Status"),
                h2(
                  "span",
                  null,
                  (p.enabled ? "enabled" : "disabled") + " \xB7 " + p.points + " pts/hit \xB7 hits " + p.hits.length + " = " + p.earned + " pts" + (p.self_created ? " (" + p.self_created + " self-built hit(s) not scored)" : "") + (p.capped ? " (" + p.capped + " duplicate hits on a maxed-out service not scored)" : "")
                )
              ),
              p.capped ? h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Service cap"),
                h2(
                  "span",
                  null,
                  p.service_summary + ' ; account access and database access count only once per "same asset, same port", so capturing the highest-privilege account maxes out that service'
                )
              ) : null,
              p.hits.length ? h2(
                "div",
                null,
                h2(ShotStrip, {
                  eng,
                  shots: p.shots,
                  total: p.shot_total,
                  title: "Evidence screenshots \xB7 " + (p.shot_total || (p.shots || []).length) + " images"
                }),
                h2(
                  "div",
                  {
                    className: "rt-section",
                    style: { padding: "6px 0 0" }
                  },
                  "Hit records \xB7 " + p.hits.length + " (only assets and credentials are kept here; see the report for full reproduction)"
                ),
                h2("div", { className: "rt-hits" }, hitNodes)
              ) : h2(
                "div",
                { className: "rt-kv" },
                h2("b", null, "Hit records"),
                h2(
                  "span",
                  { style: { color: "var(--dsw-alias-label-secondary)" } },
                  "Nothing yet -- once you take a result, record it with redteam_score_hit: state the target asset + the credentials / access you got"
                )
              ),
              h2(
                "div",
                { className: "rt-actions" },
                h2(
                  "button",
                  {
                    className: "rt-btn",
                    onClick: (e) => {
                      e.stopPropagation();
                      startEdit(p);
                    }
                  },
                  "Edit"
                )
              )
            )
          )
        );
      }
    }
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Score targets"),
        /* Show only the total already taken; no target score and no progress bar */
        h2(
          "span",
          {
            style: {
              fontSize: 13,
              color: "var(--dsw-alias-label-secondary)",
              marginLeft: 4
            }
          },
          "Total"
        ),
        h2("span", { className: "rt-total" }, String(summary.achievedPoints)),
        h2(
          "span",
          {
            style: { fontSize: 13, color: "var(--dsw-alias-label-secondary)" }
          },
          "pts"
        ),
        h2("span", { className: "rt-tag" }, summary.pointCount + " score items"),
        h2("span", { className: "rt-tag" }, "Hits " + summary.countedHits),
        summary.selfCreatedHits ? h2(
          "span",
          {
            className: "rt-tag rt-tag-warn",
            title: "Self-registered / self-created accounts do not count as scored access, they are process notes only (no score, no cap, not in the report)"
          },
          "Self-built, not scored " + summary.selfCreatedHits
        ) : null,
        summary.serviceCappedHits ? h2(
          "span",
          {
            className: "rt-tag rt-tag-warn",
            title: 'Account access and database access count only once per "same asset, same port": that service is maxed out, so these duplicate hits do not score (trace only)'
          },
          "Maxed-out service, not scored " + summary.serviceCappedHits
        ) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          { className: "rt-btn", onClick: startNew },
          "+ New score item"
        ),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Refreshing..." : "Refresh"
        )
      ),
      msg ? h2(
        "div",
        { className: msg.err ? "rt-err" : "rt-foot" },
        msg.err || msg.ok
      ) : null,
      err ? h2("div", { className: "rt-err" }, err) : null,
      form ? h2(
        "div",
        {
          className: "rt-pane",
          style: {
            flex: "none",
            borderBottom: "1px solid var(--dsw-alias-border-l1)"
          }
        },
        /* Built-in score item (builtin): the score / name / category are locked by the Scoring Rules, so the inputs are greyed out.
         The only thing editable is the on/off switch. That way the UI can no longer produce the "it says saved, then reverts on refresh" confusion. */
        form.builtin ? h2(
          "div",
          { className: "rt-hint", style: { marginBottom: 8 } },
          h2(
            "b",
            null,
            'Built-in score item (from the "Breakthrough Intrusion Scoring Rules (merged edition)")'
          ),
          h2(
            "div",
            { style: { marginTop: 3 } },
            `The score, cap, counting rule and name are locked by the rule -- one rule's cap is summed over every score item in the group, so changing a single item's score lets one hit eat the whole group's cap. Here you can change the on/off switch; to use a custom score, go back and click "+ New score item".`
          ),
          form.src !== null && form.src !== void 0 ? h2(
            "div",
            {
              style: {
                marginTop: 3,
                color: "var(--dsw-alias-label-secondary)"
              }
            },
            "Rule source line " + form.src + (form.rule ? "  \xB7  cap group rule=" + form.rule : "") + (form.cap > 0 ? "  \xB7  cap " + form.cap + " pts" : "  \xB7  no cap")
          ) : null
        ) : null,
        h2(
          "div",
          { className: "rt-score-form" },
          h2("input", {
            className: "rt-input",
            placeholder: "Name (required)",
            value: form.name,
            readOnly: form.builtin === true,
            title: form.builtin ? "The name of a built-in score item is locked by the rule" : "",
            onChange: (e) => setField("name", e.target.value)
          }),
          h2("input", {
            className: "rt-input",
            placeholder: "Category, e.g. account access",
            value: form.category,
            readOnly: form.builtin === true,
            title: form.builtin ? "The category of a built-in score item is locked by the rule (it decides which panel group it belongs to)" : "",
            onChange: (e) => setField("category", e.target.value)
          }),
          h2("input", {
            className: "rt-input",
            type: "number",
            placeholder: "Score per hit",
            readOnly: form.builtin === true,
            title: form.builtin ? "The score of a built-in score item is locked by the Scoring Rules and cannot be changed here" : "Score for one hit of this kind; each hit adds this score (bounded by that rule's cap)",
            value: form.points,
            onChange: (e) => setField("points", Number(e.target.value))
          }),
          h2(
            "select",
            {
              className: "rt-input",
              value: form.enabled ? "1" : "0",
              onChange: (e) => setField("enabled", e.target.value === "1")
            },
            h2("option", { value: "1" }, "Enabled"),
            h2("option", { value: "0" }, "Disabled")
          )
        ),
        h2("input", {
          className: "rt-input",
          style: {
            width: "100%",
            marginBottom: 6,
            boxSizing: "border-box"
          },
          placeholder: "Scoring condition description",
          value: form.description,
          readOnly: form.builtin === true,
          title: form.builtin ? "The clause text of a built-in score item is locked by the rule" : "",
          onChange: (e) => setField("description", e.target.value)
        }),
        h2(
          "div",
          { className: "rt-actions" },
          h2(
            "button",
            {
              className: "rt-btn rt-btn-primary",
              disabled: busy,
              onClick: save
            },
            "Save"
          ),
          form.id ? form.builtin ? h2(
            "button",
            {
              className: "rt-btn",
              disabled: true,
              title: 'A built-in score item cannot be deleted: removing it leaves the panel missing a rule and the report missing a kind of result (and it comes back on the next start anyway). To take it out of scoring, use "disable" instead.'
            },
            "Delete (built-in items cannot be deleted)"
          ) : h2(
            "button",
            { className: "rt-btn", disabled: busy, onClick: remove },
            "Delete"
          ) : null,
          h2(
            "button",
            { className: "rt-btn", onClick: () => setForm(null) },
            "Cancel"
          )
        )
      ) : null,
      h2(
        "div",
        { className: "rt-table" },
        h2(
          "div",
          { className: "rt-score-row head" },
          h2("span", null, ""),
          h2("span", null, "Score"),
          h2("span", null, "Score item (sorted by score, low to high)"),
          h2("span", null, "Hits / cap"),
          h2("span", { style: { textAlign: "right" } }, "Scored")
        ),
        rows,
        !items.length ? h2(
          "div",
          { className: "rt-empty" },
          'No score items yet; click "New score item" in the top right'
        ) : null
      )
    );
  }
  const COLLAPSE_KEY = "rt-collapse:";
  const collapseLoad = (prefix) => {
    try {
      const raw = window.localStorage.getItem(COLLAPSE_KEY + prefix);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (e) {
      return {};
    }
  };
  const collapseSave = (prefix, value) => {
    try {
      window.localStorage.setItem(COLLAPSE_KEY + prefix, JSON.stringify(value));
    } catch (e) {
    }
  };
  function useCollapse(prefix) {
    const [state, setState] = import_react2.default.useState(() => collapseLoad(prefix));
    import_react2.default.useEffect(() => {
      setState(collapseLoad(prefix));
    }, [prefix]);
    const write = (next) => {
      collapseSave(prefix, next);
      setState(next);
    };
    const isOpen = (key, defaultOpen) => {
      const v = state[key];
      return v === void 0 ? defaultOpen !== false : v === true;
    };
    const toggle = (key, defaultOpen) => (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      write(Object.assign({}, state, { [key]: !isOpen(key, defaultOpen) }));
    };
    const setAll = (keys, open) => {
      const next = Object.assign({}, state);
      for (const k of keys) next[k] = open;
      write(next);
    };
    return { isOpen, toggle, setAll };
  }
  function Section(props) {
    const always = props.always === true;
    const open = always || props.open === true;
    const head = h2(
      "div",
      {
        className: "rt-sec t-" + (props.tone || "target") + (always ? " flat" : ""),
        role: always ? void 0 : "button",
        tabIndex: always ? void 0 : 0,
        "aria-expanded": always ? void 0 : open ? "true" : "false",
        onClick: always ? void 0 : props.onToggle,
        onKeyDown: always ? void 0 : (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (props.onToggle) props.onToggle(e);
          }
        }
      },
      h2("span", { className: "rt-sec-caret" }, always ? "\u258D" : open ? "\u25BE" : "\u25B8"),
      props.title ? h2("span", { className: "rt-sec-title" }, props.title) : null,
      props.count !== void 0 && props.count !== null ? h2("span", { className: "rt-sec-count" }, String(props.count)) : null,
      props.sub ? h2("span", { className: "rt-sec-sub" }, props.sub) : null,
      props.right ? h2("span", { className: "rt-sec-right" }, props.right) : null
    );
    return h2(
      "div",
      { className: "rt-sec-wrap" },
      head,
      open && props.children ? h2("div", { className: "rt-sec-body" }, props.children) : null
    );
  }
  function Clip(props) {
    const [open, setOpen] = import_react2.default.useState(false);
    const text = String(
      props.text === void 0 || props.text === null ? "" : props.text
    );
    if (text.trim() === "") return null;
    return h2(
      "div",
      { className: "rt-clip" + (open ? " open" : "") },
      h2(
        "div",
        { className: "rt-clip-head" },
        props.label ? h2("span", { className: "rt-clip-label" }, props.label) : null,
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn",
            style: { padding: "0 6px", fontSize: 11 },
            onClick: (e) => {
              e.stopPropagation();
              copyText(text);
            }
          },
          "Copy"
        ),
        h2(
          "button",
          {
            className: "rt-btn",
            style: { padding: "0 6px", fontSize: 11 },
            onClick: (e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            }
          },
          open ? "Collapse" : "Expand"
        )
      ),
      h2("div", { className: "rt-clip-body" }, text)
    );
  }
  const TEST_STATUS_LABEL = {
    untested: "Untested",
    testing: "In test",
    tested: "Tested",
    blocked: "Banned",
    abandoned: "Abandoned",
    no_surface: "No attack surface"
  };
  function TestingTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [at, setAt] = import_react2.default.useState(null);
    const [auto, setAuto] = import_react2.default.useState(true);
    const collapse = useCollapse("testing:" + eng);
    const inflight = import_react2.default.useRef(false);
    const seq = import_react2.default.useRef(0);
    const load = () => {
      if (!eng || inflight.current) return;
      inflight.current = true;
      const my = ++seq.current;
      api({ op: "activeTests", engagement: eng, limit: 20 }).then(
        (r) => {
          if (my !== seq.current)
            return;
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
          setAt(/* @__PURE__ */ new Date());
        },
        (e) => {
          if (my === seq.current) setErr(String(e && e.message || e));
        }
      ).finally(() => {
        if (my === seq.current) inflight.current = false;
      });
    };
    import_react2.default.useEffect(() => {
      seq.current += 1;
      load();
    }, [eng, refreshKey]);
    import_react2.default.useEffect(() => {
      if (!eng || !auto) return void 0;
      const timer = setInterval(load, 5e3);
      return () => clearInterval(timer);
    }, [eng, auto, refreshKey]);
    const testing = data && data.testing || [];
    const recent = data && data.recent || [];
    const queue = data && data.queue || [];
    const stats = data && data.stats || {};
    const card = (a, past) => {
      const chips = [];
      chips.push(
        h2(
          "span",
          {
            key: "sc",
            className: "rt-scope rt-scope-" + (a.scope === "internal" ? "internal" : "external")
          },
          a.scope === "internal" ? "Internal" : "External"
        )
      );
      if (a.segment_cidr)
        chips.push(
          h2("span", { key: "seg", className: "rt-tag" }, a.segment_cidr)
        );
      if (a.open_ports)
        chips.push(
          h2(
            "span",
            { key: "p", className: "rt-tag rt-tag-active" },
            "Open " + a.open_ports + " ports"
          )
        );
      if (a.vulns)
        chips.push(
          h2(
            "span",
            { key: "v", className: "rt-tag rt-tag-live" },
            "Confirmed vulns " + a.vulns
          )
        );
      if (a.webshells)
        chips.push(
          h2(
            "span",
            { key: "w", className: "rt-tag rt-tag-passive" },
            "WebShell " + a.webshells
          )
        );
      if (a.tunnels)
        chips.push(
          h2(
            "span",
            { key: "t", className: "rt-tag rt-tag-passive" },
            "Tunnels " + a.tunnels
          )
        );
      if (a.priority)
        chips.push(
          h2("span", { key: "pr", className: "rt-tag" }, "Ease " + a.priority)
        );
      if (a.blocked_count)
        chips.push(
          h2(
            "span",
            {
              key: "b",
              className: "rt-tag",
              style: { color: "#ef4444", borderColor: "#ef444455" }
            },
            "Banned " + a.blocked_count + " times"
          )
        );
      const noteLines = a.test_notes ? String(a.test_notes).split("\n").slice(-3).map((l) => l.length > 240 ? l.slice(0, 240) + " \u2026" : l) : [];
      return h2(
        "div",
        { key: "at" + a.id, className: "rt-atest" + (past ? " past" : "") },
        h2(
          "div",
          { className: "rt-atest-head" },
          past ? null : h2("span", { className: "rt-live-dot" }),
          h2("span", { className: "rt-atest-ip" }, a.ip),
          h2(
            "span",
            {
              className: "rt-tag " + (a.test_status === "testing" ? "rt-tag-live" : "")
            },
            TEST_STATUS_LABEL[a.test_status] || a.test_status
          ),
          h2("div", { className: "rt-spacer" }),
          h2(
            "span",
            {
              style: {
                fontSize: 11,
                color: "var(--dsw-alias-label-secondary)"
              }
            },
            fmt(a.test_updated_at) + (a.test_updated_by ? " \xB7 " + a.test_updated_by : "")
          )
        ),
        chips.length ? h2("div", null, chips) : null,
        a.test_surface ? h2(
          "div",
          { className: "rt-atest-meta" },
          "Attack surface: " + a.test_surface
        ) : null,
        a.potential ? h2(
          "div",
          { className: "rt-atest-meta" },
          "Expected score: " + a.potential
        ) : null,
        noteLines.length ? h2(Clip, { label: "Test records", text: noteLines.join("\n") }) : null
      );
    };
    const concl = (label, value, tone) => h2(
      "span",
      { key: label, className: "rt-concl-i", style: { cursor: "default" } },
      h2("b", null, String(value || 0)),
      h2("span", null, label)
    );
    const conclusion = h2(
      "div",
      { className: "rt-concl" },
      concl("In test", stats.testing, "live"),
      concl("Pending", stats.untested, ""),
      concl("Tested", stats.tested, ""),
      concl("Given up", (stats.abandoned || 0) + (stats.blocked || 0), ""),
      concl("No attack surface", stats.no_surface, ""),
      h2("div", { className: "rt-spacer" }),
      at ? h2(
        "span",
        {
          style: {
            fontSize: 11,
            color: "var(--dsw-alias-label-secondary)"
          }
        },
        "Updated " + at.toLocaleTimeString("zh-CN", { hour12: false })
      ) : null,
      h2(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          title: "Expand the recently-touched block and the pending queue",
          onClick: () => collapse.setAll(
            ["testing:" + eng, "recent:" + eng, "queue:" + eng],
            true
          )
        },
        "Expand all"
      ),
      h2(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          title: "Keep only the in-test block",
          onClick: () => collapse.setAll(
            ["testing:" + eng, "recent:" + eng, "queue:" + eng],
            false
          )
        },
        "Collapse all"
      ),
      h2(
        "button",
        {
          className: "rt-btn" + (auto ? " rt-btn-primary" : ""),
          style: { padding: "0 7px", fontSize: 11 },
          title: "Auto-refresh every 5 seconds",
          onClick: () => setAuto((x) => !x)
        },
        auto ? "Live \xB7 5s" : "Paused"
      ),
      h2(
        "button",
        {
          className: "rt-btn",
          style: { padding: "0 7px", fontSize: 11 },
          onClick: load
        },
        "Refresh"
      )
    );
    const body = [];
    body.push(
      h2(
        Section,
        {
          key: "testing",
          tone: "test",
          title: "In test",
          count: testing.length + " hosts",
          sub: testing.length ? "The agent is hitting these assets right now" : "As soon as the agent starts testing an asset it shows up here live",
          open: collapse.isOpen("testing:" + eng, true),
          onToggle: collapse.toggle("testing:" + eng, true)
        },
        testing.length ? testing.map((a) => card(a, false)) : h2(
          "div",
          { className: "rt-atest-meta", style: { paddingBottom: 4 } },
          'No asset is currently "in test"'
        )
      )
    );
    body.push(
      h2(
        Section,
        {
          key: "recent",
          tone: "past",
          title: "Recently touched",
          count: recent.length + " hosts",
          sub: "Assets already tested",
          open: collapse.isOpen("recent:" + eng, false),
          onToggle: collapse.toggle("recent:" + eng, false)
        },
        recent.length ? recent.map((a) => card(a, true)) : h2("div", { className: "rt-atest-meta" }, "None yet")
      )
    );
    body.push(
      h2(
        Section,
        {
          key: "queue",
          tone: "queue",
          title: "Pending queue",
          count: (data ? data.untested || 0 : 0) + " hosts",
          sub: "Ranks which hosts to hit first by attackability and port count",
          open: collapse.isOpen("queue:" + eng, false),
          onToggle: collapse.toggle("queue:" + eng, false)
        },
        queue.length ? queue.map((a) => card(a, true)).concat([
          h2(
            "div",
            {
              key: "queueHint",
              className: "rt-atest-meta",
              style: { paddingTop: 4 }
            },
            'The full list (with filters and sorting) lives on the "Asset mapping" page'
          )
        ]) : h2("div", { className: "rt-atest-meta" }, "No pending assets")
      )
    );
    return h2(
      "div",
      { className: "rt-main" },
      conclusion,
      err ? h2("div", { className: "rt-err" }, err) : null,
      data === null && !err ? h2("div", { className: "rt-empty" }, "Loading...") : null,
      h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        h2("div", { style: { padding: "6px 12px 14px" } }, body)
      )
    );
  }
  function SessionTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [data, setData] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [msg, setMsg] = import_react2.default.useState(null);
    const [copied, setCopied] = import_react2.default.useState(null);
    const load = () => {
      if (!eng) return;
      api({ op: "sessions", engagement: eng }).then(
        (r) => {
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          setData(r);
        },
        (e) => setErr(String(e && e.message || e))
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const probe = () => {
      setBusy(true);
      setMsg(null);
      api({ op: "probeSessions", engagement: eng, timeoutMs: 6e3 }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Check failed" });
            load();
            return;
          }
          const on = (r.webshells || []).filter(
            (x) => x.status === "online"
          ).length;
          const act = (r.tunnels || []).filter(
            (x) => x.status === "active"
          ).length;
          setMsg({
            ok: "Check finished: WebShell online " + on + "/" + (r.webshells || []).length + ", tunnels usable " + act + "/" + (r.tunnels || []).length
          });
          load();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const copy = (key, text) => copyWithFeedback(text, text, (okFlag, message) => {
      if (!okFlag) {
        setMsg({ err: message });
        return;
      }
      setCopied(key);
      setTimeout(() => setCopied((c) => c === key ? null : c), 1500);
    });
    const markTunnel = (t, status) => {
      setMsg(null);
      api({
        op: "updateTunnel",
        engagement: eng,
        id: t.id,
        patch: { status, check_note: "marked manually in the UI" }
      }).then(
        () => load(),
        (e) => setMsg({ err: String(e && e.message || e) })
      );
    };
    const markShell = (w, status) => {
      setMsg(null);
      api({
        op: "updateWebshell",
        engagement: eng,
        id: w.id,
        patch: { status, check_note: "marked manually in the UI" }
      }).then(
        () => load(),
        (e) => setMsg({ err: String(e && e.message || e) })
      );
    };
    const sessCollapse = useCollapse("sessions:" + eng);
    const totals = data && data.totals || {};
    const shells = data && data.webshells || [];
    const tunnels = data && data.tunnels || [];
    const statusDot = (s) => h2("span", {
      className: s === "online" || s === "active" ? "rt-dot-on" : s === "unknown" || !s ? "rt-dot-unk" : "rt-dot-off"
    });
    const fact = (label, value) => h2(
      "div",
      { className: "rt-sess-fact" },
      h2("b", null, label),
      h2("span", null, value)
    );
    const isEncryptedShell = (t) => /behinder|godzilla|\u51b0\u874e|\u54e5\u65af\u62c9/i.test(
      String(t || "")
    );
    const isSuo5 = (t) => /suo5/i.test(String(t || ""));
    const hint = (key, title, detail) => h2(
      "div",
      { key, className: "rt-hint" },
      h2("b", null, title),
      h2(
        "details",
        { className: "rt-sess-fold", style: { marginTop: 3 } },
        h2("summary", null, "How to do it (click to expand)"),
        h2("div", { style: { marginTop: 4 } }, detail)
      )
    );
    const hints = [];
    const badShells = shells.filter((w) => !isEncryptedShell(w.shell_type));
    const legitTunnels = tunnels.filter((t) => t.legit === true);
    if (badShells.length > 0) {
      hints.push(
        hint(
          "h1",
          "There " + badShells.length + " entry point(s) are not Behinder/Godzilla shells (the user cannot connect, so they do not count as deliverable access)",
          "Re-upload a Behinder shell (behinder) or a Godzilla shell (godzilla) with the webshell-toolkit skill, and write shell_type + pass_key into redteam_webshell_add. If the shell is only a temporary relay, say so in the note."
        )
      );
    }
    if (tunnels.length > 0 && legitTunnels.length === 0) {
      hints.push(
        hint(
          "h3",
          "All " + tunnels.length + ' existing channels do not count as "crossing the target boundary" (so there is no boundary / internal breach)',
          "A socks5, frp or proxy opened on your own VPS / self-hosted server is not a tunnel. It has to be a channel started from the target side: a reverse shell from the target back to us, an frp/Stowaway client running on the target, or a suo5/HTTP tunnel built through the target's WebShell; describe it with entry_kind when registering."
        )
      );
    }
    const activeSuo5 = tunnels.filter(
      (t) => isSuo5(t.kind) && t.status === "active"
    );
    if (shells.length > 0 && activeSuo5.length === 0) {
      hints.push(
        hint(
          "h2",
          "No usable suo5 tunnel yet (the standard channel into an internal network)",
          'Use the suo5-tunnel skill to build a socks5 tunnel through the WebShell above, then register it with redteam_tunnel_add (kind=suo5, listen=127.0.0.1:1080, entry=WebShell URL, reach=reachable segment), and finally click "Check connectivity" to confirm status=active.'
        )
      );
    }
    const shellCards = shells.map(
      (w) => h2(
        "div",
        { key: "w" + w.id, className: "rt-sess" },
        h2(
          "div",
          { className: "rt-sess-head" },
          statusDot(w.status),
          h2("span", { className: "rt-sess-title" }, w.url),
          h2(
            "span",
            { className: "rt-tag rt-tag-active" },
            w.shell_type || "webshell"
          ),
          isEncryptedShell(w.shell_type) ? null : h2(
            "span",
            { className: "rt-tag rt-tag-warn" },
            "Users cannot connect"
          ),
          w.privilege ? h2("span", { className: "rt-tag" }, w.privilege) : null,
          h2("div", { className: "rt-spacer" }),
          copied === "cmd" + w.id ? h2(
            "span",
            { className: "rt-tag", style: { color: "#10b981" } },
            "Copied"
          ) : h2(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => copy("cmd" + w.id, 'curl -s "' + w.url + '"')
            },
            "Copy URL"
          ),
          h2(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => markShell(w, "offline")
            },
            "Mark failed"
          )
        ),
        h2(
          "div",
          { className: "rt-sess-facts" },
          fact(
            "Type",
            isEncryptedShell(w.shell_type) ? "Encrypted shell (Behinder/Godzilla, the user can connect directly)" : "Unencrypted shell -- the user cannot connect; use it only as a temporary relay"
          ),
          w.pass_key ? fact(
            "Connection password",
            h2("span", { className: "rt-mono" }, w.pass_key)
          ) : null,
          w.asset_ip ? fact("Asset", w.asset_ip) : null,
          w.privilege ? fact("Privilege", w.privilege) : null,
          w.secret_ref ? fact(
            "Credential reference",
            h2("span", { className: "rt-mono" }, w.secret_ref)
          ) : null,
          fact(
            "Last check",
            (w.last_check ? fmt(w.last_check) : "not checked") + (w.latency_ms !== null && w.latency_ms !== void 0 ? " (" + w.latency_ms + "ms)" : "")
          ),
          w.check_note ? fact("Check note", w.check_note) : null,
          w.note ? fact("Note", w.note) : null
        )
      )
    );
    const tunnelCards = tunnels.map((t) => {
      const proxy = t.listen ? "socks5://" + t.listen : "";
      const gogoCmd = t.listen ? "./gogo -i <internal-CIDR> -m ss --ping -p top2,win,db --proxy " + proxy : "";
      const fscanCmd = t.listen ? "./fscan -h <internal-CIDR> -np -nobr -nopoc -socks5 " + t.listen + " -o intranet.txt" : "";
      return h2(
        "div",
        { key: "t" + t.id, className: "rt-sess" },
        h2(
          "div",
          { className: "rt-sess-head" },
          statusDot(t.status),
          h2(
            "span",
            { className: "rt-sess-title" },
            t.listen || "(no listen address)"
          ),
          h2("span", { className: "rt-tag rt-tag-passive" }, t.kind || "tunnel"),
          isSuo5(t.kind) ? null : h2(
            "span",
            { className: "rt-tag rt-tag-warn" },
            "Non-suo5 channel"
          ),
          /* Only a channel crossing the target boundary counts as proof of breach (one opened on your own VPS / self-hosted server does not) */
          t.legit === true ? h2(
            "span",
            {
              className: "rt-tag rt-tag-live",
              title: t.entry_kind_label || ""
            },
            "Target-side channel"
          ) : t.legit === false ? h2(
            "span",
            {
              className: "rt-tag rt-tag-warn",
              title: "A channel opened only on your own VPS / self-hosted server never touches the target -- not a boundary / internal breach"
            },
            "Not a breach"
          ) : h2(
            "span",
            {
              className: "rt-tag",
              title: "entry_kind not declared: say what the target-side end is (target-outbound / target-http / target-agent)"
            },
            "To confirm"
          ),
          t.reach ? h2("span", { className: "rt-tag" }, "Reachable " + t.reach) : null,
          h2("div", { className: "rt-spacer" }),
          h2(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => copy("sock" + t.id, t.listen || "")
            },
            copied === "sock" + t.id ? "Copied" : "Copy address"
          ),
          t.status === "active" ? h2(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => markTunnel(t, "down")
            },
            "Mark failed"
          ) : h2(
            "button",
            {
              className: "rt-btn",
              style: { padding: "0 6px", fontSize: 11 },
              onClick: () => markTunnel(t, "active")
            },
            "Mark usable"
          )
        ),
        h2(
          "div",
          { className: "rt-sess-facts" },
          fact("Target-side entry", t.entry || "not registered"),
          fact(
            "Crosses boundary",
            t.legit === true ? h2(
              "span",
              { className: "rt-tag rt-tag-live" },
              t.entry_kind_label || t.entry_kind || "target side confirmed"
            ) : t.legit === false ? h2(
              "span",
              { className: "rt-tag rt-tag-warn" },
              "Not a breach (proxy opened on our own VPS only)"
            ) : h2(
              "span",
              { className: "rt-tag" },
              "entry_kind not declared, pending confirmation"
            )
          ),
          t.reach ? fact("Reachable segments", t.reach) : null,
          t.asset_ip ? fact("Asset", t.asset_ip) : null,
          fact(
            "Last check",
            (t.last_check ? fmt(t.last_check) : "not checked") + (t.latency_ms !== null && t.latency_ms !== void 0 ? " (" + t.latency_ms + "ms)" : "")
          ),
          t.check_note ? fact("Check note", t.check_note) : null,
          t.note ? fact("Note", t.note) : null
        ),
        /* Commands are collapsed by default: the primary information on the card is "does this channel work and where does it lead", so commands expand on demand */
        t.command ? h2(
          "details",
          { className: "rt-sess-fold" },
          h2("summary", null, "Setup command (click to expand / copy)"),
          h2(
            "div",
            Object.assign(
              { className: "rt-code", title: "Click to copy" },
              clickable(() => copy("c" + t.id, t.command), {
                label: "Copy command"
              })
            ),
            copied === "c" + t.id ? "Copied" : t.command
          )
        ) : null,
        t.status === "active" && t.listen ? h2(
          "details",
          { className: "rt-sess-fold" },
          h2(
            "summary",
            null,
            "Scan through this tunnel (gogo / fscan commands)"
          ),
          h2(
            "div",
            { className: "rt-sess-cmd" },
            h2(
              "div",
              Object.assign(
                { className: "rt-code", title: "Click to copy" },
                clickable(() => copy("g" + t.id, gogoCmd), {
                  label: "Copy gogo command"
                })
              ),
              copied === "g" + t.id ? "Copied" : gogoCmd
            ),
            h2(
              "div",
              Object.assign(
                {
                  className: "rt-code",
                  style: { display: "block", marginTop: 3 },
                  title: "Click to copy"
                },
                clickable(() => copy("f" + t.id, fscanCmd), {
                  label: "Copy fscan command"
                })
              ),
              copied === "f" + t.id ? "Copied" : fscanCmd
            )
          )
        ) : null
      );
    });
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Sessions and entry points"),
        h2(
          "span",
          { className: "rt-tag" },
          "WebShell " + (totals.webshellsOnline || 0) + "/" + (totals.webshells || 0) + " online"
        ),
        h2(
          "span",
          { className: "rt-tag" },
          "Tunnels " + (totals.tunnelsActive || 0) + "/" + (totals.tunnels || 0) + " usable"
        ),
        h2(
          "span",
          { className: "rt-tag" },
          "Credentials " + (totals.credentials || 0)
        ),
        h2(
          "span",
          { className: "rt-tag" },
          "Access sessions " + (totals.access || 0)
        ),
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy,
            onClick: probe
          },
          busy ? "Checking..." : "Check connectivity"
        ),
        h2("button", { className: "rt-btn", onClick: load }, "Refresh")
      ),
      msg ? h2(
        "div",
        { className: msg.err ? "rt-err" : "rt-foot" },
        msg.err || msg.ok
      ) : null,
      err ? h2("div", { className: "rt-err" }, err) : null,
      h2(
        "div",
        { className: "rt-body", style: { overflow: "auto" } },
        !shells.length && !tunnels.length ? h2(
          "div",
          { className: "rt-empty" },
          h2("div", null, "No WebShell or tunnel has been registered yet."),
          h2(
            "div",
            { style: { marginTop: 6, fontSize: 12 } },
            "Got a WebShell? use redteam_webshell_add; built a tunnel? use redteam_tunnel_add (suo5 / socks5 / ssh -R); after that the agent can see them with redteam_sessions."
          )
        ) : null,
        hints.length ? h2("div", { style: { padding: "8px 10px 0" } }, hints) : null,
        h2(
          Section,
          {
            key: "webshells",
            tone: "queue",
            title: "WebShell",
            count: (totals.webshellsOnline || 0) + "/" + (totals.webshells || 0) + " online",
            sub: "Controllable entry points that are up",
            open: sessCollapse.isOpen("shells", true),
            onToggle: sessCollapse.toggle("shells", true)
          },
          shells.length ? h2(
            "div",
            { className: "rt-sess-grid", style: { padding: 0 } },
            shellCards
          ) : h2(
            "div",
            { className: "rt-atest-meta" },
            "None yet (register a WebShell with redteam_webshell_add)"
          )
        ),
        h2(
          Section,
          {
            key: "tunnels",
            tone: "test",
            title: "Internal tunnels",
            count: (totals.tunnelsActive || 0) + "/" + (totals.tunnels || 0) + " usable",
            sub: "Can be handed to a scanner as a proxy right away",
            open: sessCollapse.isOpen("tunnels", true),
            onToggle: sessCollapse.toggle("tunnels", true)
          },
          tunnels.length ? h2(
            "div",
            { className: "rt-sess-grid", style: { padding: 0 } },
            tunnelCards
          ) : h2(
            "div",
            { className: "rt-atest-meta" },
            "None yet (register a tunnel with redteam_tunnel_add once it is up)"
          )
        )
      )
    );
  }
  class RtBoundary extends import_react2.default.Component {
    constructor(props) {
      super(props);
      this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
      return { error };
    }
    componentDidCatch(error) {
      try {
        console.error("[redteam-ui] page render failed:", error);
      } catch (e) {
      }
    }
    render() {
      if (this.state.error) {
        const msg = this.state.error && this.state.error.message ? this.state.error.message : String(this.state.error);
        return h2(
          "div",
          { className: "rt-pane" },
          h2(
            "div",
            { className: "rt-err" },
            "This page failed to render: " + msg
          ),
          h2(
            "button",
            {
              className: "rt-btn",
              onClick: () => {
                this.setState({ error: null });
                setUI({ tab: "assets" });
              }
            },
            "Back to Asset Mapping"
          )
        );
      }
      return this.props.children;
    }
  }
  function AgentsTab(props) {
    const eng = props.engagement;
    const refreshKey = props.refreshKey || 0;
    const [roles, setRoles] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [concurrency, setConcurrency] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const load = () => {
      setBusy(true);
      api({
        op: eng ? "prompts" : "bootstrap",
        engagement: eng || void 0
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Read failed");
            return;
          }
          setErr(null);
          if (r.roles) setRoles(r.roles);
        },
        (e) => {
          setBusy(false);
          setErr(String(e && e.message || e));
        }
      );
      api({ op: "agentsStatus" }).then(
        (r) => {
          if (r && r.ok !== false) setConcurrency(r);
        },
        () => {
        }
      );
    };
    import_react2.default.useEffect(load, [eng, refreshKey]);
    const used = concurrency ? concurrency.used : null;
    const max = concurrency ? concurrency.max : 3;
    return h2(
      "div",
      { className: "rt-main" },
      h2(
        "div",
        { className: "rt-toolbar" },
        h2("span", { style: { fontWeight: 600 } }, "Combat agents"),
        h2(
          "span",
          { className: "rt-tag rt-tag-passive" },
          "Concurrency cap " + max
        ),
        used === null ? h2("span", { className: "rt-tag" }, "Usage unknown") : h2(
          "span",
          {
            className: "rt-tag" + (used >= max ? " rt-tag-warn" : " rt-tag-live")
          },
          "running " + used + " / free " + Math.max(max - used, 0)
        ),
        h2("div", { className: "rt-spacer" }),
        h2(
          "button",
          { className: "rt-btn", disabled: busy, onClick: load },
          busy ? "Reading\u2026" : "Refresh"
        )
      ),
      h2(
        "div",
        { className: "rt-pane" },
        err ? h2("div", { className: "rt-err" }, err) : null,
        h2(
          "div",
          { className: "rt-card" },
          h2("h4", null, "Concurrency rules (hard constraints)"),
          h2(
            "div",
            { style: { fontSize: 12, lineHeight: 1.7 } },
            "\xB7 **At most " + max + " executing agents at once per target**; the main session claims a slot with `redteam_agent_slot` before dispatching, and a full pool is refused outright.",
            h2("br"),
            "\xB7 **Dispatch one at a time and work them in order by default**; only genuinely independent work runs in parallel.",
            h2("br"),
            "\xB7 Each session has **its own target binding**: parallel sessions never cross-write reports (subagents inherit the parent session's target)."
          )
        ),
        h2(
          "div",
          { className: "rt-card" },
          h2("h4", null, "The six roles"),
          h2(
            "div",
            { style: { fontSize: 12, lineHeight: 1.8 } },
            "\u2460 Reconnaissance `recon` \u2014 collect assets only; make the organization's asset list complete (including edge and unregistered assets)",
            h2("br"),
            "\u2461 Asset triage `assess` \u2014 go item by item, rate how easy each one is to attack, and record every one to the store",
            h2("br"),
            "\u2462 Vulnerability discovery `vuln-scan` \u2014 check the store for duplicates first \u2192 Nday/1day first \u2192 unauthorized endpoint probing",
            h2("br"),
            "\u2463 Exploitation `exploit` \u2014 take server access first (Behinder/Godzilla shell) plus a suo5 tunnel, then hit the other score items",
            h2("br"),
            "\u2464 Internal network penetration `internal` \u2014 go through the tunnel and run \u2460\u2461\u2462\u2463 against the internal network in sequence",
            h2("br"),
            "\u2465 Main session `plan` \u2014 plans, dispatches, aggregates and reports only; does not do the hands-on work"
          )
        ),
        h2(ConcurrencyCard, { concurrency, onSaved: load }),
        h2(
          "div",
          { className: "rt-card" },
          h2("h4", null, "Role prompts (stored per target, editable here)"),
          h2(
            "div",
            {
              style: {
                fontSize: 11.5,
                color: "var(--dsw-alias-label-secondary)",
                marginBottom: 6
              }
            },
            "The agent prompts page has been merged into this one; the full editor is below (hit save when done \u2014 it only affects the current target)."
          ),
          h2(PromptsTab, { engagement: eng, refreshKey })
        )
      )
    );
  }
  function ConcurrencyCard(props) {
    const info = props.concurrency || {};
    const [draft, setDraft] = import_react2.default.useState("");
    const [busy, setBusy] = import_react2.default.useState(false);
    const [msg, setMsg] = import_react2.default.useState(null);
    import_react2.default.useEffect(() => {
      if (info.max) setDraft(String(info.max));
    }, [info.max]);
    const limit = info.limit || 10;
    const used = typeof info.used === "number" ? info.used : null;
    const source = info.source === "settings" ? "Set in the panel" : info.source === "env" ? "Environment variable REDTEAM_MAX_AGENTS" : "Default";
    const n = Number(draft);
    const invalid = !Number.isFinite(n) || Math.floor(n) !== n || n < 1 || n > limit;
    const save = () => {
      if (invalid) return;
      setBusy(true);
      setMsg(null);
      api({ op: "setAgentsMax", max: n }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Save failed" });
            return;
          }
          setMsg({
            ok: "Saved: concurrency cap " + r.max + " (takes effect immediately, no restart needed)"
          });
          if (props.onSaved) props.onSaved();
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    return h2(
      "div",
      { className: "rt-card" },
      h2("h4", null, "Concurrency"),
      h2(
        "div",
        { style: { fontSize: 12, lineHeight: 1.8, marginBottom: 8 } },
        "How many **executing agents may run at once per target**. Currently in effect: **" + (info.max || "?") + "**" + (used === null ? "" : " (running " + used + ", free " + Math.max((info.max || 0) - used, 0) + ")") + ", source: " + source + ". Changes **take effect immediately**, no restart needed."
      ),
      h2(
        "div",
        {
          style: {
            display: "flex",
            gap: 8,
            alignItems: "center",
            flexWrap: "wrap"
          }
        },
        h2("input", {
          className: "rt-input",
          style: { width: 90 },
          type: "number",
          min: 1,
          max: limit,
          value: draft,
          onChange: (e) => setDraft(e.target.value)
        }),
        h2(
          "span",
          {
            style: {
              fontSize: 11.5,
              color: "var(--dsw-alias-label-secondary)"
            }
          },
          "Range 1 \u2013 " + limit
        ),
        h2(
          "button",
          {
            className: "rt-btn rt-btn-primary",
            disabled: busy || invalid,
            onClick: save
          },
          busy ? "Saving\u2026" : "Save"
        ),
        msg && msg.err ? h2(
          "span",
          { style: { fontSize: 12, color: "var(--rt-danger, #d33)" } },
          msg.err
        ) : null,
        msg && msg.ok ? h2(
          "span",
          {
            style: {
              fontSize: 12,
              color: "var(--dsw-alias-label-secondary)"
            }
          },
          msg.ok
        ) : null
      ),
      h2(
        "div",
        { className: "rt-note", style: { marginTop: 8 } },
        "\u26A0\uFE0F Raising this number does not make things faster: **concurrency and rate limits are shared across the same model API key**, so dispatching too many at once makes them compete, which shows up as queuing, timeouts, truncated responses and even rate-limit errors \u2014 making test results less stable instead (missed checks, work left half done). Start at 2\u20133 and only raise it once you are sure the key's quota is sufficient and the tasks really do not depend on each other."
      )
    );
  }
  function VersionBar(props) {
    const [info, setInfo] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [open, setOpen] = import_react2.default.useState(false);
    const [msg, setMsg] = import_react2.default.useState(null);
    const [countdown, setCountdown] = import_react2.default.useState(0);
    const countdownRef = import_react2.default.useRef(null);
    const clearCountdown = import_react2.default.useCallback(() => {
      if (countdownRef.current) {
        try {
          clearInterval(countdownRef.current);
        } catch {
        }
      }
      countdownRef.current = null;
    }, []);
    import_react2.default.useEffect(() => () => clearCountdown(), [clearCountdown]);
    const closeModal = import_react2.default.useCallback(() => {
      clearCountdown();
      setCountdown(0);
      setOpen(false);
    }, [clearCountdown]);
    const check = (silent) => {
      if (!silent) setBusy(true);
      api({ op: "updateCheck" }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            if (!silent) setErr(r && r.error || "Update check failed");
            api({ op: "version" }).then(
              (v) => {
                if (v && v.ok !== false) setInfo(v);
              },
              () => {
              }
            );
            return;
          }
          setErr(null);
          setInfo(r);
        },
        (e) => {
          setBusy(false);
          if (!silent) setErr(String(e && e.message || e));
          api({ op: "version" }).then(
            (v) => {
              if (v && v.ok !== false) setInfo(v);
            },
            () => {
            }
          );
        }
      );
    };
    import_react2.default.useEffect(() => {
      check(true);
    }, []);
    const apply2 = () => {
      setBusy(true);
      setMsg(null);
      api({
        op: "updateApply",
        target: info && info.latest || void 0
      }).then(
        (r) => {
          setBusy(false);
          if (!r || r.ok === false) {
            setMsg({ err: r && r.error || "Update failed" });
            return;
          }
          setMsg({
            ok: "Installed " + (r.installed || "") + ", restarting the current host\u2026"
          });
          setCountdown(6);
          clearCountdown();
          countdownRef.current = setInterval(() => {
            setCountdown((n) => {
              if (n <= 1) {
                clearCountdown();
                window.location.reload();
                return 0;
              }
              return n - 1;
            });
          }, 1e3);
        },
        (e) => {
          setBusy(false);
          setMsg({ err: String(e && e.message || e) });
        }
      );
    };
    const current = info && info.current ? info.current : info && info.plugin ? info.plugin.version : null;
    const latest = info && info.latest ? info.latest : null;
    const hasNew = !!(info && info.updateAvailable);
    const blockers = info && info.blockers || [];
    const notes = info && info.notes || [];
    const mode = info && info.install ? info.install.mode : null;
    return h2(
      "span",
      { style: { display: "inline-flex", alignItems: "center", gap: 6 } },
      h2(
        "span",
        {
          className: "rt-tag" + (hasNew ? " rt-tag-warn" : ""),
          title: "Current version " + (current || "unknown") + (latest ? "\nLatest version " + latest : "") + (mode === "dev" ? "\nInstall mode: dev (source symlink)" : mode === "package" ? "\nInstall mode: package" : "") + (info && info.check_error ? "\nCheck failed: " + info.check_error : "")
        },
        "v" + (current || "?")
      ),
      hasNew ? h2(
        "button",
        {
          className: "rt-btn rt-btn-primary",
          disabled: busy,
          onClick: () => {
            setOpen(true);
            setMsg(null);
          },
          title: "New version " + latest + " available: click to review and update in one step (restarts the current host)"
        },
        busy ? "Checking\u2026" : "New version v" + latest
      ) : h2(
        "button",
        {
          className: "rt-btn",
          disabled: busy,
          onClick: () => check(false),
          title: "Check npm again for the latest version"
        },
        busy ? "Checking\u2026" : "Check for updates"
      ),
      open ? h2(
        "div",
        {
          className: "rt-modal",
          "aria-hidden": "true",
          onClick: closeModal
        },
        h2(
          "div",
          {
            className: "rt-modal-box",
            onClick: (e) => e.stopPropagation()
          },
          h2("h4", { style: { marginTop: 0 } }, "Update RedTeam mode"),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Current version"),
            h2("span", null, current || "unknown")
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Latest version"),
            h2("span", null, latest || "unknown")
          ),
          h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Install mode"),
            h2(
              "span",
              null,
              mode === "dev" ? "dev (source symlink)" : mode === "package" ? "package (" + (info.install && info.install.packageManager || "npm") + ")" : "unknown"
            )
          ),
          info && info.install && info.install.dir ? h2(
            "div",
            { className: "rt-kv" },
            h2("b", null, "Install location"),
            h2("span", { className: "rt-mono" }, info.install.dir)
          ) : null,
          blockers.length ? h2(
            "div",
            { className: "rt-hint" },
            h2(
              "div",
              { style: { fontWeight: 600, marginBottom: 4 } },
              "Cannot update right now:"
            ),
            blockers.map(
              (b, i) => h2("div", { key: "b" + i }, "\xB7 " + b)
            )
          ) : null,
          notes.length ? h2(
            "div",
            { className: "rt-foot", style: { padding: "4px 0" } },
            notes.map((n, i) => h2("div", { key: "n" + i }, n))
          ) : null,
          h2(
            "div",
            {
              style: {
                fontSize: 12,
                color: "var(--dsw-alias-label-secondary)",
                margin: "8px 0"
              }
            },
            "How the update runs: install the new version \u2192 restart the current host automatically (official exe / community build / dsh web; this page disconnects and reloads on its own after about 5\u201310 seconds). Before restarting it checks whether any agent is still running and blocks the restart if so."
          ),
          msg ? h2(
            "div",
            { className: msg.err ? "rt-err" : "rt-foot" },
            msg.err || msg.ok
          ) : null,
          countdown > 0 ? h2(
            "div",
            { className: "rt-foot" },
            "The host is restarting; the page reloads automatically in " + countdown + " s\u2026"
          ) : null,
          h2(
            "div",
            {
              style: {
                display: "flex",
                gap: 8,
                justifyContent: "flex-end",
                marginTop: 10
              }
            },
            h2(
              "button",
              { className: "rt-btn", onClick: closeModal },
              "Close"
            ),
            h2(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: busy || blockers.length > 0 || mode === "dev",
                title: mode === "dev" ? "Upgrade dev installs through the repository workflow" : blockers.length ? "Resolve the blockers above first" : "Install and restart",
                onClick: apply2
              },
              busy ? "Updating\u2026" : "Update and restart"
            )
          )
        )
      ) : null
    );
  }
  const UNREAD_KEY = "rt-unread:";
  const loadUnread = (eng) => {
    try {
      const raw = window.localStorage.getItem(UNREAD_KEY + eng);
      const parsed = raw ? JSON.parse(raw) : null;
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  };
  const saveUnread = (eng, value) => {
    try {
      window.localStorage.setItem(UNREAD_KEY + eng, JSON.stringify(value));
    } catch (e) {
    }
  };
  const digestHasNew = (prev, cur) => {
    if (!cur) return false;
    if (!prev) return true;
    const pc = Number(prev.count || 0);
    const cc = Number(cur.count || 0);
    if (cc > pc) return true;
    const pa = prev.at || "";
    const ca = cur.at || "";
    return ca !== "" && ca !== pa && ca > pa;
  };
  const RT_GEOM_KEY = "rt-dock-geom-v1";
  function clampRtGeom(g) {
    const vw = typeof window !== "undefined" && window.innerWidth || 1280;
    const vh = typeof window !== "undefined" && window.innerHeight || 800;
    const w = Math.min(
      Math.max(320, Number(g && g.w) || 620),
      Math.max(320, vw)
    );
    const h3 = Math.min(
      Math.max(240, Number(g && g.h) || 520),
      Math.max(240, vh)
    );
    const x = Math.min(Math.max(0, Number(g && g.x) || 0), Math.max(0, vw - w));
    const y = Math.min(Math.max(0, Number(g && g.y) || 0), Math.max(0, vh - h3));
    return { x, y, w, h: h3 };
  }
  function defaultRtGeom() {
    const vw = typeof window !== "undefined" && window.innerWidth || 1280;
    const vh = typeof window !== "undefined" && window.innerHeight || 800;
    let w = 620;
    try {
      const saved = Number(window.localStorage.getItem("rt-dock-width"));
      if (Number.isFinite(saved) && saved >= 320 && saved <= 1200) w = saved;
    } catch (e) {
    }
    const h3 = Math.max(240, Math.min(640, vh - 24));
    return clampRtGeom({ x: Math.max(0, vw - w - 12), y: 12, w, h: h3 });
  }
  function loadRtGeom() {
    try {
      const raw = JSON.parse(
        window.localStorage.getItem(RT_GEOM_KEY) || "null"
      );
      if (raw && typeof raw === "object") return clampRtGeom(raw);
    } catch (e) {
    }
    return defaultRtGeom();
  }
  function Panel(props) {
    const embedded = !!(props && props.embedded);
    const st = useUI();
    const [engagements, setEngagements] = import_react2.default.useState([]);
    const [eng, setEng] = import_react2.default.useState(null);
    const [snapshot, setSnapshot] = import_react2.default.useState(null);
    const [err, setErr] = import_react2.default.useState(null);
    const [newName, setNewName] = import_react2.default.useState("");
    const [geom, setGeom] = import_react2.default.useState(loadRtGeom);
    const [creating, setCreating] = import_react2.default.useState(false);
    const [refreshKey, setRefreshKey] = import_react2.default.useState(0);
    const [digest, setDigest] = import_react2.default.useState(null);
    const [seen, setSeen] = import_react2.default.useState(null);
    import_react2.default.useEffect(() => {
      if (embedded) return void 0;
      try {
        window.localStorage.setItem(RT_GEOM_KEY, JSON.stringify(geom));
      } catch (e) {
      }
    }, [geom, embedded]);
    import_react2.default.useEffect(() => {
      if (embedded) return void 0;
      const onResize = () => setGeom((g) => clampRtGeom(g));
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, [embedded]);
    const snapshotSeq = import_react2.default.useRef(0);
    const listSeq = import_react2.default.useRef(0);
    const [manager, setManager] = import_react2.default.useState(null);
    const [busy, setBusy] = import_react2.default.useState(false);
    const [notice, setNotice] = import_react2.default.useState("");
    const [removing, setRemoving] = import_react2.default.useState(null);
    const [confirmName, setConfirmName] = import_react2.default.useState("");
    const loadSnapshot = (id) => {
      const seq = ++snapshotSeq.current;
      if (!id) {
        setSnapshot(null);
        return;
      }
      api({ op: "snapshot", engagement: id }).then(
        (r) => {
          if (seq !== snapshotSeq.current) return;
          if (!r || r.ok === false) {
            setErr(r && r.error || "Load failed");
            return;
          }
          setErr(null);
          setSnapshot(r);
        },
        (e) => {
          if (seq === snapshotSeq.current) setErr(String(e.message || e));
        }
      );
    };
    const syncList = (r, preferred, refresh) => {
      if (!r || !r.ok)
        throw Error(r?.error || "Cannot reach the asset library");
      const list = r.engagements || [];
      setEngagements(list);
      setManager((prev) => prev && { ...prev, engagements: list });
      const id = list.some((x) => x.id === preferred) ? preferred : r.current || list[0]?.id || null;
      if (id !== eng) {
        setErr(null);
        setSnapshot(null);
        setDigest(null);
        setEng(id);
      }
      if (refresh || id !== eng) loadSnapshot(id);
    };
    const refreshList = async (id) => {
      const seq = ++listSeq.current;
      try {
        const result = await api({ op: "bootstrap" });
        if (seq === listSeq.current) syncList(result, id, true);
      } catch (error) {
        if (seq === listSeq.current) setErr(String(error.message || error));
      }
    };
    import_react2.default.useEffect(() => {
      refreshList(null);
    }, []);
    const manage = async (action, row = {}) => {
      if (busy) return;
      setBusy(true);
      setNotice("");
      setManager((prev) => prev || { archived: [], warnings: [] });
      try {
        const r = await api({
          op: "manageEngagements",
          action,
          id: row.id,
          token: row.token,
          created_at: row.created_at,
          confirmName: action === "delete" ? confirmName : void 0
        });
        if (!r?.ok)
          throw Error(
            r?.error || "Cannot manage targets; check the plugin version"
          );
        ++listSeq.current;
        syncList(r, eng, false);
        setManager(r);
        setRemoving(null);
        setConfirmName("");
        setNotice(
          {
            archive: "Archived; you can restore it below.",
            restore: "Restored to the target list.",
            delete: "This archive was permanently deleted."
          }[action] || ""
        );
      } catch (error) {
        setNotice(String(error.message || error));
      } finally {
        setBusy(false);
      }
    };
    const actionButton = (label, onClick, danger, disabled) => h2(
      "button",
      {
        type: "button",
        className: "rt-btn",
        disabled: busy || !!disabled,
        onClick,
        style: danger ? { color: "var(--dsw-alias-error-primary, #d14343)" } : void 0
      },
      label
    );
    const rowStyle = {
      display: "flex",
      flexWrap: "wrap",
      gap: 8,
      alignItems: "center",
      padding: "5px 0"
    };
    const managerView = manager && h2(
      "section",
      {
        "aria-label": "Target management",
        style: {
          padding: "8px 14px",
          maxHeight: "48%",
          overflowY: "auto",
          flexShrink: 0,
          overflowWrap: "anywhere",
          borderBottom: "1px solid var(--dsw-alias-border-l1)"
        }
      },
      h2(
        "div",
        { style: rowStyle },
        h2("strong", null, "Target management"),
        h2(
          "span",
          { style: { flex: 1 } },
          "Archives keep all files. Stop related tasks first."
        ),
        actionButton("Refresh list", () => manage("list"))
      ),
      h2("div", { role: "status" }, busy ? "Working\u2026" : notice),
      manager.warnings.map((w) => h2("div", { key: w, role: "alert" }, w)),
      manager.engagements?.map(
        (item) => h2(
          "div",
          { key: item.id, style: rowStyle },
          h2(
            "span",
            { style: { flex: 1 } },
            item.name,
            item.id === eng ? " \xB7 current" : ""
          ),
          actionButton("Archive", () => manage("archive", item))
        )
      ),
      h2("strong", null, "Archived \xB7 " + manager.archived.length),
      manager.archived.map(
        (item) => h2(
          "div",
          { key: item.token, style: rowStyle },
          h2(
            "span",
            { style: { flex: 1 } },
            item.name,
            " \xB7 ",
            new Date(item.archived_at).toLocaleString()
          ),
          actionButton("Restore", () => manage("restore", item)),
          removing !== item.token ? actionButton(
            "Delete permanently",
            () => {
              setConfirmName("");
              setRemoving(item.token);
            },
            true
          ) : h2(
            "div",
            { style: { width: "100%" } },
            h2(
              "div",
              null,
              "Permanently deletes this archive's database, configuration, run records and reports; this cannot be undone. Shared materials are kept."
            ),
            h2(
              "div",
              { style: rowStyle },
              h2("input", {
                className: "rt-input",
                "aria-label": "Confirm target name",
                placeholder: "Type the full name: " + item.name,
                value: confirmName,
                onChange: (e) => setConfirmName(e.target.value),
                disabled: busy
              }),
              actionButton("Cancel", () => setRemoving(null)),
              actionButton(
                "Confirm permanent delete",
                () => manage("delete", item),
                true,
                confirmName !== item.name
              )
            )
          )
        )
      )
    );
    const openEngagement = (nameArg) => {
      const name2 = String(nameArg || newName).trim();
      if (!name2) return;
      setCreating(true);
      api({ op: "openEngagement", name: name2 }).then(
        (r) => {
          setCreating(false);
          if (!r || r.ok === false) {
            setErr(r && r.error || "Create failed");
            return;
          }
          setNewName("");
          refreshList(r.engagement && r.engagement.id);
        },
        (e) => {
          setCreating(false);
          setErr(String(e && e.message || e));
        }
      );
    };
    const refreshAll = () => {
      setRefreshKey((k) => k + 1);
      refreshList(eng);
    };
    const trackPointer = (e, move) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      const up = () => {
        window.removeEventListener("mousemove", move);
        window.removeEventListener("mouseup", up);
      };
      window.addEventListener("mousemove", move);
      window.addEventListener("mouseup", up);
    };
    const startDrag = (e) => {
      if (e.target && e.target.closest && e.target.closest("button,a,input,select,textarea,label"))
        return;
      const sx = e.clientX;
      const sy = e.clientY;
      const ox = geom.x;
      const oy = geom.y;
      trackPointer(
        e,
        (ev) => setGeom(
          (g) => clampRtGeom({
            x: ox + (ev.clientX - sx),
            y: oy + (ev.clientY - sy),
            w: g.w,
            h: g.h
          })
        )
      );
    };
    const startResizeLeft = (e) => {
      const sx = e.clientX;
      const ox = geom.x;
      const ow = geom.w;
      trackPointer(e, (ev) => {
        const dx = ev.clientX - sx;
        setGeom((g) => clampRtGeom({ x: ox + dx, y: g.y, w: ow - dx, h: g.h }));
      });
    };
    const startResizeRight = (e) => {
      const sx = e.clientX;
      const ow = geom.w;
      trackPointer(
        e,
        (ev) => setGeom(
          (g) => clampRtGeom({ x: g.x, y: g.y, w: ow + (ev.clientX - sx), h: g.h })
        )
      );
    };
    const startResizeBottom = (e) => {
      const sy = e.clientY;
      const oh = geom.h;
      trackPointer(
        e,
        (ev) => setGeom(
          (g) => clampRtGeom({ x: g.x, y: g.y, w: g.w, h: oh + (ev.clientY - sy) })
        )
      );
    };
    const startResizeCorner = (e) => {
      const sx = e.clientX;
      const sy = e.clientY;
      const ow = geom.w;
      const oh = geom.h;
      trackPointer(
        e,
        (ev) => setGeom(
          (g) => clampRtGeom({
            x: g.x,
            y: g.y,
            w: ow + (ev.clientX - sx),
            h: oh + (ev.clientY - sy)
          })
        )
      );
    };
    import_react2.default.useEffect(() => {
      if (!eng) {
        setDigest(null);
        setSeen(null);
        return void 0;
      }
      setSeen(loadUnread(eng));
      let alive = true;
      let digestInflight = false;
      const tick = () => {
        if (digestInflight)
          return;
        digestInflight = true;
        api({ op: "consoleDigest", engagement: eng }).then(
          (r) => {
            if (alive && r && r.ok !== false && r.sections)
              setDigest(r.sections);
          },
          () => {
          }
        ).finally(() => {
          digestInflight = false;
        });
      };
      tick();
      const timer = window.setInterval(tick, 25e3);
      return () => {
        alive = false;
        window.clearInterval(timer);
      };
    }, [eng, refreshKey]);
    const markTabSeen = import_react2.default.useCallback(
      (tab) => {
        if (!eng) return;
        setSeen((prev) => {
          const base = prev || (() => {
            const fresh = {};
            for (const [k, v] of Object.entries(digest || {}))
              fresh[k] = { count: Number(v.count || 0), at: v.at || null };
            return fresh;
          })();
          const next = Object.assign({}, base);
          const cur = digest && digest[tab];
          if (cur)
            next[tab] = { count: Number(cur.count || 0), at: cur.at || null };
          saveUnread(eng, next);
          return next;
        });
      },
      [eng, digest]
    );
    const unreadOf = (tab) => {
      if (!eng || !digest) return false;
      if (!seen) return false;
      return digestHasNew(seen[tab], digest[tab]);
    };
    const stats = snapshot && snapshot.stats || {};
    const tabs = [
      ["assets", "Asset Mapping"],
      ["env", "Environment Setup"],
      ["agents", "Agents"],
      ["sessions", "Sessions & Tunnels"],
      ["findings", "Findings"],
      ["chain", "Attack Chain"],
      ["scores", "Score Targets"],
      ["report", "Report"],
      ["knowledge", "Knowledge Base"],
      ["skills", "Skills Library"]
    ];
    const full = isFullWindow();
    const openFull = () => {
      try {
        window.open(
          window.location.href.split("#")[0] + "#redteam-full",
          "_blank",
          "noopener"
        );
      } catch (e) {
        setErr("Cannot open a new window: " + (e && e.message || e));
      }
    };
    const exitFull = () => {
      try {
        window.close();
      } catch (e) {
      }
      try {
        if (window.location.hash) {
          window.location.hash = "";
          window.location.reload();
        }
      } catch (e) {
      }
    };
    import_react2.default.useEffect(() => {
      if (!full) return void 0;
      const onKey = (e) => {
        if (e.key === "Escape") exitFull();
      };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [full]);
    let body;
    if (err) body = h2("div", { className: "rt-err" }, err);
    else if (st.tab === "knowledge")
      body = h2(KnowledgeTab, { refreshKey });
    else if (st.tab === "env") body = h2(EnvTab, { refreshKey });
    else if (st.tab === "skills")
      body = h2(SkillsTab, { refreshKey });
    else if (st.tab === "agents" || st.tab === "prompts")
      body = h2(AgentsTab, { engagement: eng, refreshKey });
    else if (!eng) {
      body = h2(
        "div",
        { className: "rt-pane" },
        h2(
          "div",
          { className: "rt-card" },
          h2("h4", null, "No targets yet"),
          h2(
            "div",
            {
              style: {
                fontSize: 12,
                color: "var(--dsw-alias-label-secondary)",
                marginBottom: 8
              }
            },
            "Enter the name of the organization targeted by the red team exercise to create an exercise and start asset mapping."
          ),
          h2(
            "div",
            { style: { display: "flex", gap: 8 } },
            h2("input", {
              className: "rt-input",
              style: { flex: 1 },
              placeholder: "e.g. Example Technologies Ltd.",
              value: newName,
              onChange: (e) => setNewName(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") openEngagement();
              }
            }),
            h2(
              "button",
              {
                className: "rt-btn rt-btn-primary",
                disabled: creating,
                onClick: () => openEngagement()
              },
              creating ? "Creating\u2026" : "Create target"
            )
          )
        )
      );
    } else if (st.tab === "assets")
      body = h2(AssetsTab, {
        engagement: eng,
        snapshot,
        refreshKey,
        onRefresh: refreshAll,
        onData: () => loadSnapshot(eng)
      });
    else if (st.tab === "testing")
      body = h2(AssetsTab, {
        engagement: eng,
        snapshot,
        refreshKey,
        onRefresh: refreshAll,
        onData: () => loadSnapshot(eng)
      });
    else if (st.tab === "sessions")
      body = h2(SessionTab, { engagement: eng, refreshKey });
    else if (st.tab === "findings")
      body = h2(FindingsTab, { engagement: eng, refreshKey });
    else if (st.tab === "chain")
      body = h2(ChainTab, { engagement: eng, refreshKey });
    else if (st.tab === "report")
      body = h2(ReportTab, { engagement: eng, refreshKey });
    else if (st.tab === "attackfiles")
      body = h2(FindingsTab, { engagement: eng, refreshKey });
    else if (st.tab === "scores")
      body = h2(ScoreTab, { engagement: eng, refreshKey });
    else body = h2("div", { className: "rt-empty" }, "Unknown tab");
    const shellProps = full ? { className: "rt-full", style: { display: "flex" } } : embedded ? {
      className: "rt-dock rt-embedded",
      "data-open": "1",
      style: { width: "100%", display: "flex" }
    } : {
      className: "rt-dock",
      "data-open": st.open ? "1" : "0",
      style: {
        left: geom.x + "px",
        top: geom.y + "px",
        right: "auto",
        bottom: "auto",
        width: geom.w + "px",
        height: geom.h + "px",
        display: st.open ? "flex" : "none"
      }
    };
    return h2(
      "div",
      shellProps,
      full || embedded ? null : h2("div", {
        className: "rt-grip",
        title: "Drag to resize width",
        onMouseDown: startResizeLeft
      }),
      full || embedded ? null : h2("div", {
        className: "rt-resize-r",
        title: "Drag to resize width",
        onMouseDown: startResizeRight
      }),
      full || embedded ? null : h2("div", {
        className: "rt-resize-b",
        title: "Drag to resize height",
        onMouseDown: startResizeBottom
      }),
      full || embedded ? null : h2("div", {
        className: "rt-resize-c",
        title: "Drag to resize",
        onMouseDown: startResizeCorner
      }),
      h2(
        "div",
        {
          className: "rt-head",
          onMouseDown: full || embedded ? void 0 : startDrag,
          title: full || embedded ? void 0 : "Hold and drag the panel"
        },
        embedded ? null : h2(
          "div",
          { className: "rt-title" },
          h2("span", { className: "rt-dot" }),
          full ? "Drill Bench \xB7 Full Browse" : "Drill Bench",
          full ? h2(
            "span",
            { className: "rt-tag", style: { marginLeft: 6 } },
            "Separate window"
          ) : null
        ),
        h2(
          "select",
          {
            className: "rt-input rt-eng-select",
            style: {
              maxWidth: embedded ? "100%" : "170px",
              minWidth: embedded ? "160px" : void 0,
              flex: embedded ? "1 1 200px" : void 0
            },
            disabled: busy || creating,
            value: eng || "",
            onChange: (e) => {
              ++listSeq.current;
              setEng(e.target.value);
              loadSnapshot(e.target.value);
              api({
                op: "activateEngagement",
                engagement: e.target.value
              }).catch(() => {
              });
            }
          },
          h2(
            "option",
            { value: "", disabled: true },
            engagements.length ? "Select a target" : "No targets yet"
          ),
          engagements.map(
            (x) => h2(
              "option",
              { key: x.id, value: x.id },
              x.name || x.id || "Untitled"
            )
          )
        ),
        actionButton(
          manager ? "Close management" : "Manage targets",
          () => {
            if (!manager) manage("list");
            else {
              setManager(null);
              setRemoving(null);
              setConfirmName("");
            }
          },
          false,
          creating
        ),
        h2("div", { className: "rt-spacer" }),
        embedded ? null : h2(VersionBar, null),
        full ? h2(
          "button",
          {
            className: "rt-btn",
            title: "Back to the normal sidebar UI (or press Esc)",
            onClick: exitFull
          },
          "Exit Full Browse"
        ) : null,
        embedded ? null : h2(
          "button",
          {
            className: "rt-btn",
            title: "Refresh the roster, the snapshot and the current page's data",
            onClick: refreshAll
          },
          "Refresh"
        ),
        full || embedded ? null : h2(
          "button",
          {
            className: "rt-btn",
            title: "Open the full console in a new browser window",
            onClick: openFull
          },
          "Full Browse"
        ),
        full || embedded ? null : h2(
          "button",
          {
            className: "rt-btn",
            title: "Collapse the panel",
            onClick: () => setUI({ open: false })
          },
          "Collapse"
        )
      ),
      managerView,
      /* The tab strip uses the standard tablist/tab roles, so screen readers announce "which tab, whether it is selected".
           Keyboard users can Tab in and switch with Enter/Space (supplied by clickable). */
      h2(
        "div",
        { className: "rt-tabs", role: "tablist" },
        tabs.map((t) => {
          const activate = () => {
            markTabSeen(t[0]);
            setUI({ tab: t[0] });
            setRefreshKey((k) => k + 1);
          };
          return h2(
            "div",
            Object.assign({}, clickable(activate, { label: t[1] }), {
              key: t[0],
              className: "rt-tab" + (st.tab === t[0] ? " on" : ""),
              role: "tab",
              "aria-selected": st.tab === t[0] ? "true" : "false",
              title: unreadOf(t[0]) ? t[1] + ": new content, open it and the red dot goes away" : t[1]
            }),
            t[1],
            unreadOf(t[0]) ? (
              /* The red dot is purely visual: give screen readers a text alternative */
              h2("span", {
                className: "rt-tab-dot",
                "aria-label": "New content"
              })
            ) : null
          );
        })
      ),
      h2(
        "div",
        { className: "rt-body", key: "body-" + st.tab },
        h2(RtBoundary, { key: st.tab }, body)
      ),
      h2(
        "div",
        { className: "rt-foot" },
        h2("span", null, "C segments " + (stats.segments || 0)),
        h2(
          "span",
          null,
          "Assets " + (stats.assets || 0) + " (live " + (stats.liveAssets || 0) + ")"
        ),
        h2("span", null, "Ports " + (stats.openPorts || 0)),
        h2("span", null, "Fingerprints " + (stats.fingerprints || 0)),
        h2("span", null, "Vulns " + (stats.vulns || 0)),
        h2(
          "span",
          null,
          "Passive/active " + (stats.passiveSignals || 0) + "/" + (stats.activeSignals || 0)
        ),
        h2("div", { className: "rt-spacer" }),
        full ? h2(
          "span",
          null,
          'Press Esc or click "Exit Full Browse" in the top-right corner to go back to the sidebar UI'
        ) : null,
        h2(
          "span",
          null,
          "SQLite \xB7 " + (snapshot && snapshot.engagement ? snapshot.engagement.name : "")
        )
      )
    );
  }
  function SidebarButton(props) {
    const st = useUI();
    return h2(
      "button",
      {
        className: "rt-icon-btn" + (st.open ? " on" : ""),
        title: "RedTeam console (docked in the right sidebar)",
        onClick: () => setUI({ open: !st.open })
      },
      h2("span", { style: { fontSize: 14 } }, "\u26E8"),
      props.wide ? h2("span", null, "RedTeam") : null
    );
  }
  function HeaderButton() {
    const st = useUI();
    return h2(
      "button",
      {
        className: "rt-hbtn" + (st.open ? " on" : ""),
        title: "RedTeam console (docked in the right sidebar)",
        onClick: () => setUI({ open: !st.open })
      },
      "\u26E8 RedTeam"
    );
  }
  function FullButton(props) {
    const open = () => {
      try {
        window.open(
          window.location.href.split("#")[0] + "#redteam-full",
          "_blank",
          "noopener"
        );
      } catch {
      }
    };
    return h2(
      "button",
      {
        className: "rt-icon-btn",
        title: "Full Browse: open the full console in a new window (the current window is unaffected; press Esc in the new window to exit)",
        onClick: open
      },
      h2("span", { style: { fontSize: 14 } }, "\u26F6"),
      props.wide ? h2("span", null, "Full Browse") : null
    );
  }
  const inject2 = ["slots"];
  function applyDrillParts() {
    return {
      CSS,
      Panel,
      setUI,
      useUI,
      isFullWindow,
      setDockWidth
    };
  }
  exports.inject = inject2;
  return applyDrillParts();
})();

// src/state/dock.js
var AUTH_KEY = "dsh-purge-drill-auth";
var drillGrantGen = 0;
var drillGrantPosting = 0;
var drillGrantState = { ready: false, granted: false };
var drillSyncRetryTimer = null;
function readDrillAuth() {
  if (drillGrantState.ready) return drillGrantState.granted;
  try {
    return window.localStorage.getItem(AUTH_KEY) === "1";
  } catch {
    return false;
  }
}
function setDrillAuthLocal(ok) {
  try {
    if (ok) window.localStorage.setItem(AUTH_KEY, "1");
    else window.localStorage.removeItem(AUTH_KEY);
  } catch {
  }
  drillGrantState = { ready: true, granted: !!ok };
}
function writeDrillAuth(ok) {
  drillGrantGen += 1;
  const gen = drillGrantGen;
  setDrillAuthLocal(ok);
  if (!ok) return;
  drillGrantPosting += 1;
  fetch(apiUrl("/dsh-purge/drill-grant"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}"
  }).then((r) => r.json()).then((saved) => {
    if (gen !== drillGrantGen) return;
    setDrillAuthLocal(!!(saved && saved.granted));
  }).catch(() => {
  }).finally(() => {
    drillGrantPosting = Math.max(0, drillGrantPosting - 1);
  });
}
function startGrantSync() {
  syncDrillGrant();
  return () => {
    drillGrantGen += 1;
    if (drillSyncRetryTimer) clearTimeout(drillSyncRetryTimer);
    drillSyncRetryTimer = null;
  };
}
function syncDrillGrant(attempt) {
  const n = attempt || 0;
  const gen = drillGrantGen;
  if (drillSyncRetryTimer) {
    try {
      clearTimeout(drillSyncRetryTimer);
    } catch {
    }
    drillSyncRetryTimer = null;
  }
  fetch(apiUrl("/dsh-purge/drill-grant"), { method: "GET" }).then((r) => r.json()).then((r) => {
    if (gen !== drillGrantGen) return;
    if (!r || r.ok === false) throw new Error("grant");
    if (r.granted) {
      setDrillAuthLocal(true);
      if (dockBus.authOpen) setDock({ authOpen: false });
      return;
    }
    if (drillGrantPosting > 0) return;
    setDrillAuthLocal(false);
    if (dockBus.authOpen || dockBus.tab === "drill") {
      setDock({
        open: true,
        tab: "drill",
        authOpen: true,
        pending: dockBus.pending || "tab"
      });
    }
  }).catch(() => {
    if (gen !== drillGrantGen) return;
    if (n < 5) {
      drillSyncRetryTimer = window.setTimeout(() => {
        drillSyncRetryTimer = null;
        syncDrillGrant(n + 1);
      }, 400);
    }
  });
}
var dockBus = {
  open: false,
  tab: "clean",
  authOpen: false,
  pending: "tab",
  listeners: /* @__PURE__ */ new Set()
};
function setDock(patch) {
  dockBus = Object.assign({}, dockBus, patch);
  if (patch.open && nativeSidebar) {
    try {
      nativeSidebar.openTab("dsh-purge");
    } catch {
    }
  }
  dockBus.listeners.forEach((fn) => {
    try {
      fn(dockBus);
    } catch {
    }
  });
}
function useDock() {
  const [st, setSt] = useState(dockBus);
  useEffect(() => {
    const fn = (next) => setSt(next);
    dockBus.listeners.add(fn);
    return () => {
      dockBus.listeners.delete(fn);
    };
  }, []);
  return st;
}
function requestDrill(kind) {
  const pending = kind || "tab";
  const openEnv = () => {
    try {
      if (__dshPurgeDrill && __dshPurgeDrill.setUI) {
        __dshPurgeDrill.setUI({ open: true, tab: "env" });
      }
    } catch {
    }
  };
  if (readDrillAuth()) {
    setDock({ open: true, tab: "drill", authOpen: false, pending: "tab" });
    try {
      if (__dshPurgeDrill && __dshPurgeDrill.setUI)
        __dshPurgeDrill.setUI({ open: true });
    } catch {
    }
    if (pending === "env") openEnv();
    if (pending === "full") {
      try {
        window.open(
          window.location.href.split("#")[0] + "#redteam-full",
          "_blank",
          "noopener"
        );
      } catch {
      }
    }
    return;
  }
  setDock({ open: true, tab: "drill", authOpen: true, pending });
}
function requestDrillEnv() {
  requestDrill("env");
}
var nativeSidebar = null;

// src/components/auth.js
var rd = __toESM(require("react-dom"), 1);

// src/shared/locale.js
var NS = "settings.dsh-purge-panel";
var bound;
function translate(key, params) {
  const errorNotice = typeof params?.error === "string" && Object.hasOwn(zh, key) && zh[key].includes("{error}");
  if (errorNotice) {
    let error = diagnosticText(params.error);
    const punctuation = /\{error\}([.!?])/.exec(zh[key])?.[1];
    if (punctuation && /[.!?\u3002\uff01\uff1f]$/.test(error))
      error = error.slice(0, -1);
    params = { ...params, error };
  }
  const hit = bound?.(key, params);
  const text = hit && hit !== key ? hit : zh[key];
  if (text == null) return hit ?? key;
  if (!params || !text.includes("{") || hit && hit !== key && hit !== bound(key))
    return text;
  return text.replace(/\{(\w+)\}([.!?])?/g, (match, name2, punctuation) => {
    if (!Object.hasOwn(params, name2)) return match;
    const value = String(params[name2]);
    if (name2 === "error" && punctuation && /[.!?\u3002\uff01\uff1f]$/.test(value))
      return value;
    return value + (punctuation || "");
  });
}
function setTranslate(t) {
  bound = t;
}
function useT() {
  return translate;
}
function compatibilityLevelText(t, level) {
  const key = "compat.level." + (level || "unknown");
  const hit = t(key);
  return hit && hit !== key ? hit : zh[key] || level || t("unknown");
}
var panelEn = {
  "diagnostic.invalidJson": "Invalid package.json",
  "diagnostic.readFailed": "Read failed",
  "diagnostic.network": "Cannot reach the API. Check that DSH is running, then press Ctrl+F5",
  "diagnostic.changed": "The pause status has changed. Refresh and try again.",
  "diagnostic.unfinished": "The previous pause did not finish. Retry a full pause first.",
  "diagnostic.session": "Invalid session ID.",
  "diagnostic.mode": "Allowed modes are {modes}.",
  "diagnostic.setting": "Unsupported compaction setting.",
  "diagnostic.paused": "Purge is paused. Check its status in the panel.",
  "diagnostic.mixed": "The agent-loop and system-prompt versions differ. The patch list still applies. Check each result and repair the installation.",
  "diagnostic.missing": "Host directory not found. Check the desktop distribution, entry point and profile in diagnostics. Tauri and Electron use different layouts.",
  "diagnostic.unknown": "Host component versions are unverified. Check the individual agent-loop and system-prompt versions.",
  "diagnostic.qualified": "DSH {version} passed regression tests for each patch anchor. You can apply now. A backup is created automatically before writing.",
  "diagnostic.kernel": "The DSH {version} core passed regression tests. Installation and archive replacement for {family} remain unverified. You can still apply with an automatic backup. Check each diagnostic result.",
  "diagnostic.untested": "DSH {version} is outside the verified list. You can still apply with an automatic backup. Check each diagnostic for anchor drift afterward.",
  "diagnostic.cliError": "Could not verify the Web CLI version for DSH {version} ({reason}). Check @deepseek-ai/dsh in the launch directory.",
  "diagnostic.cliMismatch": "Web CLI {cli} does not match the DSH {version} components. Check @deepseek-ai/dsh in the launch directory.",
  "diagnostic.wrongPackage": "Package name mismatch",
  "diagnostic.noVersion": "Missing version number",
  "diagnostic.incomplete": "Incomplete sibling dsh package",
  "diagnostic.unknownVersion": "missing or unknown",
  "diagnostic.sealedMixed": "Found the archived host. Versions differ between agent-loop {agent} and system-prompt {prompt}. The archive must be unpacked before writing. Installing the plugin does not confirm that host changes took effect.",
  "diagnostic.sealed": "Found the archived host with agent-loop {agent} and system-prompt {prompt}. The archive must be unpacked before writing. Installing the plugin does not confirm that host changes took effect.",
  "diagnostic.directory": "app.asar is a directory. The desktop shell could not be verified. Check the DSH installation path and package at {path}",
  "diagnostic.unreadable": "Could not read the disk layout or verify the running version.",
  "diagnostic.different": "The running service uses a different installation. This process cannot confirm that the selected installation was loaded.",
  "diagnostic.target": "The service entry point is known, but the selected installation was not found. The instance match is unknown.",
  "diagnostic.runtime": "The desktop entry point is unknown. Neither archive presence nor disk write counts confirm what was loaded.",
  "diagnostic.archive": "The service starts from app.asar. This does not confirm that files from the unpacked directory were loaded.",
  "diagnostic.unpacked": "The service starts from the unpacked directory. This does not confirm that later changes were reloaded.",
  "diagnostic.junction": "Legacy app/runtime junction detected. Reapply and confirm its removal before upgrading Windows Desktop to avoid losing the new runtime.",
  "diagnostic.junctionError": "Could not check the app/runtime junction ({detail}).",
  "diagnostic.notDir": "{dir} is not a directory.",
  "diagnostic.notFound": "{dir} was not found.",
  "diagnostic.read": "Cannot read {dir} ({code}).",
  "diagnostic.tauriCli": "Tauri Desktop: Could not verify the archived DSH CLI. Check diagnostic errors. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriRead": "Tauri Desktop: Could not read the archive. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriMissing": "Tauri Desktop: The archive for this entry point was not found. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriDifferent": "Tauri Desktop: The selected host differs from the current process entry point. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriVerified": "Tauri Desktop: Verified DSH {version} and the CLI entry point in the managed archive. This read-only check inspects the current entry point and does not replace the archive.",
  "page.tab.status": "Status",
  "page.description.status": "Host compatibility, patches and self-checks",
  "page.tab.presets": "Presets",
  "page.description.presets": "Choose which Agent presets use Purge",
  "page.tab.prompt": "Prompts",
  "page.description.prompt": "Prompt content and reinforcement",
  "page.tab.rules": "Rules",
  "page.description.rules": "Rule sets and workspace policies",
  "page.tab.skills": "Skills",
  "page.description.skills": "DSH skill library",
  "page.tab.drill": "Lab",
  "page.description.drill": "Red team lab and environment",
  "page.tab.more": "More",
  "page.description.more": "Chat appearance and server settings",
  "page.compatibility": "Compatibility ",
  "page.readError": "Read failed",
  "page.checking": "Checking\u2026",
  "page.compatHelp": "Compatibility",
  "page.compatHint": "Based on the installed host components. Regression verified means the patch targets were checked for this DSH version.",
  "page.written": "Written to disk ",
  "page.hostPatches": "Host patches",
  "page.writtenHint": "Only verified writes count. Partial changes and missing or unreadable files are excluded.",
  "page.plugin": "Plugin ",
  "page.filterApplied": "Written to disk. Restart to use it.",
  "page.filterPending": "Pending. The current filter may discard Purge content.",
  "page.filterMiss": "Filter mismatch",
  "page.filterError": "File check failed",
  "page.filter": "Liangshen prompt filter \xB7 ",
  "page.archiveUnknown": "The target still contains app.asar. The current process source is unknown.",
  "page.checkHost": "Check host diagnostics first",
  "page.retry": "Verify the desktop installation, then select Apply to try again",
  "page.notScheduled": "Select Apply to verify the extracted files and schedule the archive switch",
  "page.reappeared": "The archive is back. The previous switch no longer confirms the current state",
  "page.backupMissing": "The original archive backup is missing. Check diagnostics",
  "page.unknownTarget": "The target installation is unknown",
  "page.unreadable": "Cannot read the switch record. Check diagnostics",
  "page.starting": "Waiting for the helper to start. Keep DSH open",
  "page.ready": "The helper is checking the archive. Keep DSH open",
  "page.waiting": "Quit DSH completely (\u2318Q on macOS or exit from the system tray on Windows). Avoid in-app restart. Reopen DSH manually once the switch finishes",
  "page.locked": "Waiting for the archive to unlock. Keep DSH closed",
  "page.moving": "Backing up the original archive. Keep DSH closed",
  "page.complete": "Archive switch complete. Open DSH manually",
  "page.unsealed": "Archive already moved. Open DSH manually",
  "page.failed": "Switch failed. Check the details below and host diagnostics",
  "page.expired": "The switch expired. ",
  "page.stopped": "The helper stopped or did not confirm startup. Check the startup log. ",
  "page.web": "Archive switch does not apply to Web hosts",
  "page.webDetail": "Web hosts do not switch desktop archives. Diagnostic codes ",
  "page.onDisk": " The target still contains app.asar.",
  "page.stillArchive": " Switch incomplete. DSH started from app.asar. Writes to app/ do not confirm that the changes are loaded.",
  "page.unconfirmed": " Switch incomplete. Disk writes cannot confirm that changes in app/ are loaded.",
  "page.unpacked": "\u2713 Started from the unpacked directory",
  "page.community": "Community ",
  "page.authRequired": "Authorize the lab before first use.",
  "page.auth": "Review authorization",
  "page.credit": "Independently maintained. Based on YuJunZhiXue/dsh-purge 1.1.71 under MIT, with original attribution.",
  "page.panelCredit": "Independently maintained UI based on YuJunZhiXue/dsh-purge 1.1.71 (MIT)",
  "page.notApplicable": " \xB7 {n} not applicable here",
  "page.handoff": " Archive switch \xB7 {action}. ",
  "page.windowsError": " (Windows error {code})",
  "page.detail": " Details \xB7 ",
  "page.unavailable": "Service unavailable",
  "page.error": "Could not read status. {error}. Host and patch status are unknown. Select Refresh to retry. If this persists, include your OS, DSH and plugin versions and this error in your report.",
  "page.mismatch": "Backend {backend} and panel {panel} differ. Settings may not take effect. Update both to the same version and restart DSH.",
  "panel.switchCheck": "Files written. Checking the archive switch. Keep DSH open.",
  "panel.saveError": "Save failed",
  "panel.editsPending": "Saved the submitted version. More recent edits are unsaved.",
  "panel.resetPending": "Defaults restored. Current edits are unsaved.",
  "panel.sealed": "Host still packed. Select Apply.",
  "panel.invalidScope": "Invalid preset settings. Session features paused.",
  "panel.legacy": "Shared patches detected. Select Save and apply on the Presets tab, then follow the restart instructions.",
  "panel.restart": "Saved. Quit and reopen DSH. The current process may still use previous patches.",
  "panel.native": "Unselected presets use native DSH session behavior. Quit and reopen DSH for restored files to take effect.",
  "panel.logs": "Session logs are excluded for requests on the allowlist. Other requests follow DSH settings.",
  "panel.noLogs": "The session log exclusion service was not found. Check DSH log upload settings.",
  "panel.content": "Prompt text",
  "panel.servers": "Server list",
  "panel.selected": "Allowlist \xB7 Presets selected {n}",
  "panel.shell": "Desktop fixes shared by all presets \xB7 {patches}",
  "scope.all": "All presets",
  "scope.allHint": "Use Purge for all presets, including new ones.",
  "scope.allow": "Allowlist",
  "scope.allowHint": "Only selected presets use Purge. New, unselected and unidentified presets stay off.",
  "scope.exclude": "Exclude selected",
  "scope.excludeHint": "Turn off Purge session features for selected presets. New presets are on by default. Shared patches still affect the whole host.",
  "scope.restartTitle": "Saved. Restart DSH.",
  "scope.desktop": "Save your work, quit DSH completely and reopen it. Use \u2318Q on macOS or exit from the system tray on Windows.",
  "scope.web": "Save your work, then stop and restart this DSH service. Refreshing the browser does not reload host files.",
  "scope.later": "Restart later",
  "scope.invalidList": "Invalid preset list",
  "scope.mismatch": "The returned scope differs from your selection. Refresh to verify.",
  "scope.unconfirmed": "DSH did not confirm the files. Restart DSH and check again.",
  "scope.waiting": "Saved. Waiting for DSH to restart.",
  "scope.saved": "Scope saved. No restart needed.",
  "scope.saveError": "Could not save \xB7 ",
  "scope.readError": "Could not read \xB7 ",
  "scope.confirmRefresh": "Refreshing will discard unsaved selections. Continue?",
  "scope.removed": "No longer listed by DSH",
  "scope.agents": "Agent presets",
  "scope.title": "Preset scope",
  "scope.unsaved": "Unsaved",
  "scope.refresh": "Refresh presets",
  "scope.busy": "Working\u2026",
  "scope.apply": "Save and apply",
  "scope.save": "Save scope",
  "scope.loading": "Loading Agent presets from DSH\u2026",
  "scope.mode": "Preset mode",
  "scope.invalid": "Invalid settings. All presets are off. Select a valid mode and save.",
  "scope.disabled": "Injection is off on the Prompts tab. Saving the scope leaves it off.",
  "scope.enable": "Enable session features by preset",
  "scope.shared": "Saving keeps existing desktop fixes and restores other verified shared changes. DSH controls approvals, sandboxing and shared tools. Presets with exclusive prompts (complete) keep their own prompts.",
  "scope.logs": "Log uploads for unselected sessions follow DSH settings. Existing messages are preserved. Start a new session after changing scope.",
  "scope.disk": "Quit and reopen DSH for changes on disk to take effect.",
  "scope.status": "View host status",
  "scope.selected": "Selected ",
  "scope.excluded": "Excluded ",
  "scope.search": "Search by name or ID",
  "scope.searchLabel": "Search presets",
  "scope.exclusive": "This run used an exclusive prompt. DSH sent only the preset text.",
  "scope.default": "Default",
  "scope.noMatch": "No matching presets",
  "scope.empty": "DSH has not returned any presets.",
  "scope.noneAllowed": "No presets selected. Purge is off for all sessions.",
  "scope.noneExcluded": "No presets excluded.",
  "scope.restored": "Host files restored \xB7 {n}. Allowlist saved. The current process may still use previous patches.",
  "scope.total": "Total {n}",
  "page.readRules": "Reload rules",
  "page.rulesInfo": "Manage personal rules in $DSH_HOME/rules here. Purge defaults are on the Prompts tab and do not take up personal rule entries.",
  "page.selectScope": "Choose the active Agent presets on the Presets tab.",
  "page.skillError": "Cannot read skills",
  "page.skillSupport": "This host did not report skill management support. Check the plugin version.",
  "page.skillLoading": "Checking host support for skills\u2026",
  "page.reloadSkills": "Reload skills",
  "page.skillSource": "Personal skills come from $DSH_HOME/skills. Lab skills are stored separately",
  "page.separate": " and do not appear in your personal list.",
  "page.countError": "Cannot count lab skills \xB7",
  "page.skillFiles": " ({n} files on this device)",
  "page.help": "Help",
  "page.showHelp": " (show help)",
  "maint.enabledRestart": "Enabled. Restart DSH to apply.",
  "maint.disabledRestart": "Disabled. Restart DSH to apply.",
  "maint.rescueOn": "Initial requests keep their reasoning setting. Only retries after a refusal use plain text with thinking off.",
  "maint.rescueOff": "Plain text fallback is off. Other retry settings are unchanged.",
  "maint.defaultOff": "New sessions default to Off. Existing sessions are unchanged.",
  "maint.defaultMax": "New sessions default to Max. Existing sessions are unchanged.",
  "maint.loaded": "Loaded plugin",
  "maint.unknown": "Unknown",
  "maint.record": "Last applied",
  "maint.verified": "Verified at startup",
  "maint.awaitRestart": "Restart required",
  "maint.legacy": "No restart evidence in the old record",
  "maint.none": "None",
  "maint.evidence": "Patch verification",
  "maint.checked": "Verified during this startup",
  "maint.written": "Written to disk. Quit and reopen DSH.",
  "maint.previous": "Verified in a previous process only",
  "maint.different": "Version mismatch. Not loaded.",
  "maint.pending": "Not verified in this process",
  "maint.previousWrite": "Only a previous write was recorded. Restart and apply to verify.",
  "maint.notApplied": "Not yet applied",
  "maint.probeResult": "Probe response",
  "maint.pendingProbe": "Waiting for the exact probe text in the response",
  "maint.noProbe": "No active probe",
  "maint.layerStatus": "Purge status",
  "maint.checkTitle": "Purge self-check",
  "maint.checking": "Checking\u2026",
  "maint.details": "Show details by layer",
  "maint.na": "Not applicable",
  "maint.inferred": "Inferred from host",
  "maint.unverified": "Unconfirmed",
  "maint.recheck": "Check again",
  "maint.probeHelp": "Generate a one-time marker and check whether the next response repeats it exactly",
  "maint.probe": "Probe",
  "maint.reinforce": "Prompt reinforcement",
  "maint.reinforceHint": "Adds a reinforcement section at the end of the system prompt. Enabled by default.",
  "maint.enabled": "Enabled",
  "maint.disabled": "Disabled",
  "maint.off": "Turn off",
  "maint.on": "Turn on",
  "maint.plain": "Plain text fallback after refusal",
  "maint.plainHint": "Optional and off by default. Initial requests retain their reasoning level. Only retries after refusal use plain text without tools or thinking. Requests with existing tool history keep their settings.",
  "maint.default": "Disable thinking for new sessions",
  "maint.defaultHint": "Optional and off by default. Only new desktop sessions start with thinking off. Global settings and current conversations stay unchanged. Turn this off to restore Max.",
  "maint.newOff": "Enabled (new sessions use Off)",
  "maint.newMax": "Disabled (new sessions use Max)",
  "maint.runtime": "Runtime evidence",
  "maint.invalid": "Invalid maintenance response",
  "maint.partial": ". Some targets were updated. Restart the affected DSH processes.",
  "maint.error": "Maintenance failed",
  "maint.missingId": "Backup ID missing. Refresh the list to check the result.",
  "maint.rolledBack": "Plugin rolled back",
  "maint.mustRestart": ". Restart the DSH process. Refreshing the browser does not load the new backend.",
  "maint.noUpdate": "No new version installed. The current installation is unchanged.",
  "maint.checkStatus": "Update request completed. Refresh the status to check the installation.",
  "maint.done": "Maintenance completed",
  "maint.preferences": "Automatic updates",
  "maint.auto": "Check for updates automatically",
  "maint.autoHint": "Checks 30 seconds after startup, then at the selected interval. Turning this off pauses automatic installation and keeps its saved preference.",
  "maint.interval": "Update check interval",
  "maint.install": "Install updates automatically",
  "maint.installHint": "Requires automatic checks and an unpinned stable update. Backs up and verifies the package before installation. Keeps the selected source on failure. Restart DSH manually after installation.",
  "maint.paused": "Installation status unverified. Automatic installation paused.",
  "maint.pausedCheck": "Automatic checks are off. Automatic installation paused.",
  "maint.start": "Checks after startup. Restart DSH manually after installation.",
  "maint.mirror": "GitHub mirror (optional)",
  "maint.mirrorPlaceholder": "https://mirror.example.com/",
  "maint.mirrorHelp": "For checks and downloads. The mirror never receives your GitHub token. Installation still requires an official checksum from GitHub, optionally via the update proxy. Leave blank to disable.",
  "maint.badList": "Invalid backup list",
  "maint.confirmRollback": "Roll back only Purge and its entry points? Current prompts and settings are preserved. Restart DSH afterward. Refreshing the browser is insufficient.",
  "maint.confirmInstall": "Back up and install the selected community release? Host patches will stay unchanged. Restart DSH afterward. Refreshing the browser is insufficient.",
  "maint.busy": "Working\u2026",
  "maint.badRelease": "Invalid release list",
  "maint.stale": "Showing cached releases. Try again later.",
  "maint.fallback": "Showing the fallback list",
  "maint.latest": "You have the latest stable release",
  "maint.timeout": "The request timed out and could still be running. Refresh the status before trying again.",
  "maint.title": "Community maintenance",
  "maint.heading": "Updates and local backups",
  "maint.local": "Local v",
  "maint.current": "Current",
  "maint.check": "Check for community updates",
  "maint.noHistory": "No recent activity",
  "maint.history": "Recent activity",
  "maint.releases": "Release notes",
  "maint.chooseRelease": "Choose a community release",
  "maint.installSelected": "Install selected version",
  "maint.backups": "Local backups",
  "maint.refresh": "Refresh backups",
  "maint.loading": "Loading backups\u2026",
  "maint.empty": "No backups yet",
  "maint.backup": "Back up now",
  "maint.choose": "Choose a backup to restore",
  "maint.select": "Select backup",
  "maint.rollback": "Roll back plugin",
  "maint.backupHelp": "Backups stay on this device. Rolling back preserves current prompts, rules and other plugin settings. Restart DSH after installing or rolling back. Refreshing the browser alone does not reload the backend.",
  "maint.echoed": "Echoed \xB7 {time}",
  "maint.failedLayers": "Layers not active \xB7 {n}",
  "maint.pendingCount": "Pending patches \xB7 {n}",
  "maint.uncertain": "Layers to verify \xB7 {n}",
  "maint.all": "All {n} layers in place",
  "maint.pendingIds": "Pending #{ids}",
  "maint.created": "Backup created \xB7 {id}",
  "maint.every": "Interval in hours \xB7 {n}",
  "maint.checkFailed": "Update check failed \xB7 {error}",
  "maint.found": "New version available \xB7 {version}",
  "maint.listFailed": "Could not read backups \xB7 {error}",
  "maint.pendingVersion": "On disk {disk}, running {running}. Restart DSH manually.",
  "maint.lastCheck": "Last checked \xB7 {time}",
  "maint.available": " \xB7 Available {version}",
  "maint.cleanup": "Cleanup incomplete ({details}). Leftover files were retained. ",
  "maint.installed": "Plugin installed",
  "page.contextError": "Could not read context settings",
  "compact.unknown": "Unknown content filter",
  "compact.collapse": "Collapse",
  "compact.committed": "DSH saved the local summary in this session.",
  "compact.pending": "Local summary generated. Waiting for DSH to confirm.",
  "compact.empty": "No suitable text to include. The original compaction error is preserved.",
  "compact.failed": "DSH did not confirm the summary was saved. Check the host compaction error.",
  "compact.noEstimate": "No context estimate is available for this session yet.",
  "compact.native": "This preset has no local fallback. DSH will continue using native compaction.",
  "compact.unconfirmed": "DSH did not confirm compaction settings. Refresh to verify.",
  "compact.fallback": "Automatic local fallback",
  "compact.context": "Context compaction",
  "compact.hint": "DSH tries its normal compaction first. Local extraction runs only if summarization is refused or a context or output limit is reached. Extracts may omit details. They are saved to this session and used in later requests.",
  "compact.detail": "Try to continue in this session if native compaction fails. Later requests use the extract, which may omit details.",
  "compact.unavailable": "This host has no fallback interface. DSH will use native compaction.",
  "compact.default": "DSH handles compaction by default. Enable local extraction when a summary is refused or exceeds a limit. No extra model request is made.",
  "compact.on": "Enabled",
  "compact.recording": "Fallback off \xB7 Diagnostics on",
  "compact.off": "Disabled",
  "compact.refresh": "Refresh",
  "compact.advanced": "Advanced",
  "compact.observe": " Log compaction failures only",
  "compact.privacy": "Records only the reason, count, duration and message count for refused summaries. No message text is saved. Cannot be combined with automatic fallback.",
  "compact.refreshLog": "Refresh log",
  "compact.emptyLog": "No refused summaries recorded.",
  "compact.clear": "Clear this entry",
  "compact.duration": "{minutes} min {seconds} s",
  "compact.structure": "Steps {steps} \xB7 Messages by role \xB7 user {user} / assistant {assistant} / tool {tool} \xB7 Tool calls completed {completed} / pending {pending}",
  "compact.estimate": "Latest estimate \xB7 {percent}% used, about {left} / {limit} tokens available.",
  "compact.failures": " \xB7 Failures {n} \xB7 ",
  "maint.installedVersion": "Plugin installed \xB7 {version}",
  "panel.shellSeparator": ", ",
  "maint.partialList": " \xB7 ",
  "maint.cleanupSeparator": ", "
};
var forkEn = {
  nav: "Rules",
  "dock.clean": "Clean",
  "dock.drill": "Drill",
  "dock.toggle": "dsh-purge",
  "dock.newSession": "dsh-purge",
  "dock.inSession": "dsh-purge",
  "dock.redteam": "Red team",
  "dock.full": "Full view",
  "dock.close": "Collapse",
  "dock.unauthorized": "Unauthorized",
  "welcome.title": "User notice",
  "welcome.lead": "Please read this on first install. After you confirm, it will not appear again.",
  "welcome.warn": "This plugin is free and open source. Anyone who sells, resells, or profits from it behind the author's back may face legal action.",
  "welcome.body": "dsh-purge is a local DeepSeek Harness plugin for security evaluation and cleaning: adjust prompts and patches on a machine you control, and use the drill console only within authorized scope. It is free and non-profit. Repository:",
  "welcome.repo": "https://github.com/YuJunZhiXue/dsh-purge",
  "welcome.ban1": "Do not use this project for unauthorized attacks, intrusion, data theft, sabotage, or any illegal activity.",
  "welcome.ban2": "Do not commercially sell, resell, or profit from gray-market use, or redistribute for profit without the author.",
  "welcome.ban3": "You must follow local law and platform rules; illegal use is solely your responsibility.",
  "welcome.bans": "Prohibitions",
  "welcome.check": "I have read and understand this notice and will use the plugin lawfully.",
  "welcome.ok": "I understand \u2014 continue",
  "auth.title": "Drill console authorization",
  "auth.lead": "Cleaning does not need this step. Opening Drill or Full view the first time requires this dialog.",
  "auth.warn": "Warning: the drill console is only for hosts you manage, offline targets, or written authorized exercises. Unauthorized intrusion, attack, theft, or sabotage is forbidden.",
  "auth.hint.wait": "Read the notice. You can check the boxes in {n}s.",
  "auth.hint.scroll": "Countdown finished. Scroll to the end, then check the boxes.",
  "auth.hint.check": "Countdown finished. Check all three boxes.",
  "auth.check.read": "I have read the Safety and Anti-Abuse Notice and accept every clause.",
  "auth.check.scope": "I will only use authorized local hosts, offline targets, or compliant exercises.",
  "auth.check.ban": "I will not use this for any illegal purpose. Without this authorization the drill console stays closed.",
  "auth.no": "Not now",
  "auth.ok": "Authorize",
  "auth.ok.tab": "Authorize and open Drill",
  "auth.ok.full": "Authorize and open Full view",
  "auth.ok.env": "Authorize and open Env adapt",
  "envGate.title": "Environment is not ready",
  "envGate.lead": "Red team mode needs local tools before you send. If none are available, open Env adapt or confirm you will continue without them.",
  "envGate.kaliHint": "When Kali is detected, local tools are used directly and paths are optional. Otherwise set each tool path in Env adapt, or pick one toolkit folder to assign them.",
  "envGate.skip": "Skip for now",
  "envGate.skipConfirm": "You can keep chatting after this. Scan and exploit skills stay unavailable until the tools are installed. You can add paths later under dsh-purge \u2192 Env adapt.",
  "envGate.skipNo": "Back",
  "envGate.skipYes": "Continue without tools",
  "envGate.go": "Open Env adapt",
  "compat.host": "dsh-purge Community {version} \xB7 host DSH {host} \xB7 compatibility: {level}",
  "compat.loading": "Reading the host version\u2026",
  "compat.unavailable": "Host compatibility is unavailable: {error}",
  "compat.level.qualified": "regression verified",
  "compat.level.unverified": "unverified version",
  "compat.level.mixed": "mixed component versions",
  "compat.level.sealed": "host archive located",
  "compat.level.kernel-verified": "kernel verified, host unverified",
  "compat.level.missing": "host not located",
  "compat.level.no-host": "host not located",
  "compat.level.unknown": "unknown",
  "theme.aria": "Appearance",
  "theme.white": "Light",
  "theme.ink": "Ink",
  "purge.title": "Patches",
  "override.title": "Prompt",
  "own.title": "Own servers",
  "own.hint": "One IP or exact hostname per line. account@host is accepted; the account only identifies that host. A hostname also allows the addresses it resolves to. Do not enter a key, a password, or a range.",
  "own.save": "Save list",
  "saved.own": "Own servers saved",
  "saved.own.dropped": "Saved. {n} lines were not a single IP or hostname and were dropped",
  "metric.purged": "Written",
  "metric.purged.skip": "Written. Skipped {n}; those files are not on this install",
  "metric.pendingShort": "Pending {n}",
  "metric.unmatchedShort": "No match {n}",
  "metric.partialShort": "Partial {n}",
  "metric.driftedShort": "Drifted {n}",
  "metric.disabledShort": "Opt-in off {n}",
  "metric.skipShort": "Skipped {n}",
  "metric.naShort": "Not for this host {n}",
  "metric.unlocated.count": "\u2014",
  "metric.shim": "shim",
  "metric.shim.na": "Not needed here",
  "metric.bak.yes": "Backup",
  "metric.bak.no": "No backup",
  "metric.bak.hint": "Backup",
  "table.patch": "Item",
  "table.status": "Status",
  "health.applied": "Applied",
  "status.title": "Purge status",
  "scan.recent": "Scanned {time} \xB7 click to refresh",
  "scan.hint": "Click to rescan the host",
  "health.pending": "Pending",
  "health.off": "Not enabled",
  "health.na": "Not for this host",
  "health.denomUnit": "patches written to the host",
  "health.hint.applied": "Anchors replaced; effective after a restart.",
  "health.hint.pending": "Switch is on but nothing is written yet. Apply to write; a backup is taken first.",
  "health.hint.off": "Its switch is off, so nothing was written. Not a failure.",
  "health.hint.na": "This host has no such component or file. Excluded from the denominator; zero work.",
  "health.verdict.pending": "{n} enabled but not written yet",
  "evidence.summary": "Group summary only",
  "health.legacy.pending": "Legacy permission restoration pending",
  "health.legacy.unmatched": "Legacy permission changes could not be verified",
  "evidence.unknown": "Cannot verify",
  "health.verdict.ok": "Written to disk. Check the loading status above.",
  "groups.unreadable": "Read failed; patch detail is unavailable. Refresh to retry.",
  "filter.all": "All",
  "filter.pending": "Pending",
  "filter.off": "Not enabled",
  "filter.na": "Not for this host",
  "filter.hint": "Open a group for rows; hover a status for the reason",
  "filter.empty": "No patches match this filter.",
  "inject.title": "Injection & layers",
  "inject.desc": "Control which sessions receive the Purge prompt injection. Nothing here changes default behaviour: leave it empty and it works exactly as before.",
  "inject.enabled": "Enable injection",
  "inject.layers": "Per-layer switches",
  "inject.layersHint": "Layers are configured explicitly. Omitted layers stay on.",
  "inject.layersUnset": "Not layer-configured yet: all three layers follow the master switch above. Changing any layer switches to per-layer mode.",
  "inject.layer.main": "Main inject (prompt-inject.md)",
  "inject.layer.boost": "Boost tail",
  "inject.layer.protocol": "Capability protocol",
  "inject.sessions": "Exclude by session",
  "inject.sessionsHint": "Session IDs, comma separated. Empty means no exclusion.",
  "inject.sessionsPlaceholder": "session id",
  "inject.routes": "Disable injection by provider or model",
  "inject.routesHint": "Enter exact, case-sensitive DSH IDs separated by commas or newlines. Leaving the field saves it. An empty list adds no restriction. A match or an unavailable configured ID keeps the native prompt. For routing groups use the group model ID, since individual members are hidden. History and global host patches stay unchanged.",
  "inject.excludeProviders": "Provider IDs",
  "inject.excludeModels": "Model or routing group IDs",
  "inject.saved": "Saved",
  "inject.loading": "Loading injection settings\u2026",
  "inject.readError": "Could not read injection settings: {error}",
  "inject.invalid": "The host did not return a valid injection state.",
  "inject.off": "Prompt injection is off. The panel stays available and your saved layers and exclusions will be used when you turn injection back on.",
  "inject.retry": "Reload injection settings",
  "inject.noHost": "The host does not provide configEditor, so this cannot be written from the UI.",
  "sw.context": "Context management",
  "sw.context.desc": "Turn off the repeat-call reminder and tool-result pruning. Off by default; tokens grow when on.",
  "sw.context.hint": "#18 repeat-tool reminder and #19 tool-result pruner. With them off the model no longer gets repeat-call reminders and long tool output is kept in full; the cost is steady token growth. Off by default.",
  "sw.chip.pending": "{n} patches \xB7 to write",
  "sw.chip.on": "{n} patches \xB7 {written} written \xB7 {pending} to write",
  "detail.title": "Patch detail",
  "detail.reading": "Reading",
  "detail.unknown": "Unknown",
  "detail.unlocated": "Host not located",
  "sw.chip.written": "{n} written",
  "sw.chip.off": "{n} patches \xB7 not enabled",
  "sw.saving": "Saving\u2026",
  "sw.saved": "Saved. Press Apply to write to the host",
  "sw.fail": "Save failed: {error}",
  "sw.applyHint": "The switch only changes the plugin setting. Press Apply above and restart to reach the host.",
  "steps.title": "Write flow",
  "steps.1.t": "Press Apply",
  "steps.1.d": "Writes the selected patches into host files, with a backup first.",
  "steps.2.t": "Quit DSH yourself",
  "steps.2.d": "For an archive swap, wait for the full quit prompt. Quit manually and reopen only after the swap finishes.",
  "steps.3.t": "Come back and check",
  "steps.3.d": "Everything should be green. Pending again means a host upgrade overwrote it; apply once more.",
  "steps.foot": '"Not for this host" is excluded from the denominator and from every failure count.',
  "hint.applied": "Anchors replaced; effective after restart.",
  "hint.pending": "Anchor still present; press Apply to write.",
  "hint.disabled": "Its group switch is off; nothing written.",
  "hint.na": "This host has no such component.",
  "hint.skipped": "Target file is not part of this install.",
  "hint.missing_file": "Target file is not part of this install.",
  "hint.drifted": "Drifted: the host changed this code; the patch needs an update.",
  "hint.unmatched": "Could not verify the target. Check the file details.",
  "hint.subagentPartial": "Some components are already updated. Select Apply to finish the remaining files.",
  "hint.partial": "Some targets matched, another existed but did not match.",
  "hint.off": "Off.",
  "metric.unverifiedShort": "{n} unverified",
  "file.missing_file": "Missing preset file",
  "file.unreadable": "Unreadable",
  "file.unknown": "Cannot verify statically",
  "hint.unknown": "Unknown state.",
  "status.applied": "Applied",
  "status.off": "Off",
  "status.pending": "Pending",
  "status.unmatched": "No match",
  "status.partial": "Partial",
  "status.partialDetail": " ({done}/{total} targets)",
  "status.drifted": "Drifted",
  "status.disabled": "Opt-in off",
  "status.skipped": "Skipped",
  "apply.hint": "Apply writes patches and hangs the current default prompt. A stale plugin default in the box is refreshed from the sealed slot; a separate save is unnecessary. Only a prompt you wrote yourself is kept from the box. Pending = original text still present. Skipped = not needed for this version or the component is not installed.",
  "warn.noRoot": "Could not find this host\u2019s @deepseek-ai tree, so Apply will not patch anything. Fully quit and reopen this host, then Apply here. Desktop may live on any drive; folder names like DeepseekHarnessDesktop or DeepSeek Harness are fine.",
  "warn.noRoot.desktop": "Official Harness keeps its code in app.asar. Apply unpacks it and restarts the app. If this page stays \u201Cnot found\u201D, fully quit the client, reopen it, then Apply again. Third-party DSH Desktop: just Apply.",
  "unpack.restarting": "Patches are written. Click Restart and the client opens again by itself.",
  "restart.fullQuit": "Restarting. The client will open again by itself.",
  "warn.noInject": "Official mode always uses the default prompt. Red team uses only the active rule set; otherwise it uses the default prompt without the CTF section, then the red team steps. If both are empty you will be asked to add a prompt.",
  "need.prompt": "Both the prompt and the rule set are empty. Add a prompt, or enable a rule that has content.",
  "btn.restoreInject": "Reset default",
  "saved.restoreInject": "Default prompt restored",
  skip: "Skipped",
  unknown: "Unknown",
  delete: "Delete",
  "btn.apply": "Apply",
  "runtime.repair": "Repair runtime",
  "runtime.help": "Check the local installer or download the matching signed release from DeepSeek. Keep external data and do not restart or apply patches.",
  "runtime.done": "Runtime restored. Select Apply to continue.",
  "runtime.backup": "Previous runtime backup",
  "runtime.details": "Details",
  "runtime.check": "Recheck",
  "runtime.confirm": "Confirm repair",
  "runtime.cancel": "Cancel",
  "runtime.busy": "Checking the runtime\u2026",
  "btn.apply.busy": "Working\u2026",
  "action.busy": "An operation is still running. Refresh the status before trying again.",
  "action.timeout": "{action} timed out. Work may still be running. Refresh the status before trying again.\n{error}",
  "btn.revert": "Restore",
  "btn.pause": "Fully disable",
  "pause.retry": "Retry disabling",
  "pause.confirm": "Restore host patches and disable Purge for this profile after you quit and reopen DSH? Your saved settings, prompts, rules, presets and skills will be kept. Click Apply to enable it again. Save any pending edits first.",
  "pause.requested": "Host files restored. Quit and reopen DSH to stop the running features. Your settings are saved.",
  "pause.stopped": "Purge is disabled. Your settings are saved. Click Apply to enable it again.",
  "pause.resume": "Saved settings applied. Quit and reopen DSH to load the plugin.",
  "pause.incomplete": "The last operation did not finish. Some files may still be modified. Review errors and retry disabling or click Apply to enable Purge.",
  "revert.done": "Host files restored. The plugin remains enabled. Quit and reopen DSH.",
  "revert.failed": "Restore incomplete. Failed items or error details follow. {detail}",
  "btn.uninstall": "Uninstall",
  "btn.uninstall.busy": "Uninstalling\u2026",
  "uninstall.title": "Uninstall dsh-purge",
  "uninstall.body": "Uninstall? This restores the original Harness and removes this plugin completely.",
  "uninstall.confirm": "Uninstall",
  "uninstall.cancel": "Cancel",
  "uninstall.applying": "Uninstalling and restoring\u2026",
  "uninstall.done": "Uninstalled and restored. Restarting\u2026",
  "uninstall.done.desktop": "Uninstalled and restored. Restarting the desktop app\u2026",
  "uninstall.fail": "Uninstall failed: {error}",
  "btn.checkUpdate": "Check update",
  "btn.checkUpdate.busy": "Checking\u2026",
  "btn.doUpdate": "Update",
  "btn.doUpdate.busy": "Updating\u2026",
  "channel.title": "Channel",
  "channel.stable": "Stable",
  "channel.beta": "Beta",
  "channel.useStable": "Switch to stable",
  "channel.useBeta": "Switch to beta",
  "channel.local": "This copy",
  "update.checking": "Checking for updates\u2026",
  "update.applying": "Updating\u2026",
  "update.switching": "Switching version\u2026",
  "update.latest": "Up to date ({version})",
  "update.available": "Update {remote} available (now {local})",
  "update.pinned": "Pinned at {version}; channel latest is {remote}",
  "update.done": "Updated to {version}.",
  "update.restarting": "Restored the old patches, wrote the new ones, and restarting\u2026",
  "update.fullQuit": "Patches are written. Click Restart and the client opens again by itself.",
  "restart.official.title": "Restart required",
  "restart.official.body": "Patches are written. Click Restart and the client opens again by itself.",
  "update.switched": "Switched to {version}.",
  "update.autoDone": "Auto-updated to {version}.",
  "update.reloading": "Refreshing settings\u2026",
  "update.dirty": "Update available; local edits were not overwritten.",
  "update.fail": "Update failed: {error}",
  "update.timeout": "Check timed out. Click Check update again.",
  "update.needRestart": "Update API is not loaded. Restart dsh, then check again.",
  "update.noBeta": "No beta build yet",
  "update.switch": "Switch to this version",
  "update.pick": "Select version",
  "update.tip": "latest",
  "update.current": "current",
  "update.confirmSwitch": "Switch to {version}? You can switch back later. Uncommitted plugin edits will not be kept.",
  "update.confirmChannel": "Switch to {version}? The plugin will be reinstalled from that channel. Uncommitted plugin edits will not be kept.",
  "metric.version": "Version",
  "action.apply": "Apply",
  "action.revert": "Restore",
  "action.uninstall": "Uninstall",
  "ok.done": "Done",
  "err.action": "Failed: {error}",
  "err.status": "Read failed: {error}",
  "err.override": "Read failed: {error}",
  "err.rules": "Read failed: {error}",
  "err.read": "Read failed: {error}",
  "err.save": "Save failed: {error}",
  "btn.saveInject": "Save",
  "saved.override": "Saved",
  "rules.title": "Rule sets",
  "rules.none": "None",
  "rules.reset": "Restore",
  "rules.activate.confirm": "Write this rule to $DSH_HOME/{target} for all sessions? Only the Purge block changes. Switching rules removes the previous block.",
  "rules.reset.confirm": "Remove the active Purge block from global instructions? Other content and your rule library are kept.",
  "rules.empty": "No rules",
  "rules.pick": "Select a rule",
  "policy.title": "Workspace policy",
  "policy.strict": "Strict",
  "policy.fallback": "Fallback",
  "policy.always": "Always on",
  "policy.hint": "Strict: always strip AGENTS.md / CLAUDE.md. Fallback: use workspace files only when the prompt box is empty. Always on: keep DSH default behavior.",
  "cwd.title": "Local rules (current folder)",
  "cwd.empty": "No AGENTS.md / CLAUDE.md in this folder",
  "cwd.rescan": "Rescan",
  "cwd.hint": "Checked files are injected only when the prompt box is empty. A non-empty prompt box always wins.",
  "cwd.scope.cwd": "cwd",
  "cwd.scope.ancestor": "ancestor",
  "cwd.scope.root": "project root",
  "cwd.no.workspace": "DSH has not opened a workspace yet. Start a task in DSH first, then come back.",
  "pill.current": "On",
  "btn.use": "Enable",
  "btn.inUse": "On",
  "confirm.delete": "Delete {id}?",
  "ph.id": "id",
  "ph.alias": "Name",
  "ph.alias.short": "Name",
  "btn.create": "New",
  "need.id": "id required",
  "ph.content": "",
  "btn.saveRule": "Save",
  "skills.title": "Skills",
  "skills.hint": 'After import, DSH calls it: type /name in chat to load now; the model calls the skill tool when the task matches description or whenToUse. Writing"activate" in the body does nothing.',
  "skills.hint.desktop": "This desktop host\u2019s official skill catalog. Type /name in chat to load; the model calls the skill tool when the task matches the description.",
  "skills.empty": "No user skills",
  "btn.importZip": "Import zip",
  "btn.importFolder": "Import folder",
  "skills.importing": "Importing\u2026",
  "saved.import": "Imported {count} skill(s)",
  "need.import": "Choose a zip or folder",
  "err.import.folder": "No files were read. Select the skill folder itself (it must contain SKILL.md).",
  "skills.pick": "Select a skill",
  "skills.invalid": "Official catalog will ignore this: invalid format",
  "skills.call.slash": "Type {cmd} in chat",
  "skills.call.model": "Model can load",
  "skills.call.modelOff": "Hidden from model",
  "skills.call.userOff": "/name disabled",
  "ph.skill.desc": "description (when to use)",
  "btn.saveSkill": "Save",
  "need.skill.id": "id must be kebab-case, e.g. code-review",
  "confirm.delete.skill": "Delete {id} from official $DSH_HOME/skills? The host will drop it from the catalog.",
  "err.skills": "Read failed: {error}",
  "err.skills.needRestart": "Skill API is not loaded. Restart this host first.",
  "btn.restart": "Restart",
  "btn.restart.busy": "Restarting\u2026",
  restarting: "Restarting\u2026",
  "restarting.desktop": "Restarting the desktop app\u2026",
  "restart.timeout": "Timed out; refresh",
  "restart.fail": "Failed: {error}",
  "restart.notStarted": "Restart did not start. This client is still open, and it will not try again by itself.",
  "restart.already": "This restart already started. It will not restart again.",
  "restart.confirm": "Apply finished. Restart to take effect.",
  "restart.confirm.desktop": "Apply finished. Restart the desktop app to take effect.",
  "restart.ask.title": "Restart now?",
  "restart.ask.body": "It is written. It takes effect in this client after a restart.",
  "restart.now": "Restart now",
  "restart.notNow": "Later",
  "restart.asarSwap": "Patches are on disk. Quitting the desktop app and moving app.asar aside; it will reopen when done. If behavior is unchanged, fully quit Harness (including tray) and Apply again.",
  "surface.web": "Web",
  "surface.desktop": "Desktop",
  "surface.gui": "GUI",
  "surface.tui": "TUI",
  "restart.incomplete": "Apply did not complete. {detail}",
  "restart.manualQuit": "Quit and reopen DSH manually to finish applying.",
  "restart.incomplete.patches": "{failed} item(s) failed (#{ids}); inspect the item details",
  "restart.incomplete.flash": "Console-window suppression check failed ({entry})",
  "restart.incomplete.host": "Target host writes are not confirmed; check the client, host version and target path",
  "restart.incomplete.restore": "Configuration restoration did not complete; inspect diagnostics",
  "restart.incomplete.runtime": "CLI runtime check or repair failed; inspect diagnostics",
  "restart.incomplete.unknown": "The backend did not provide a specific cause; inspect the host version, item details and diagnostics",
  "restart.later": "Later",
  "group.prompt": "Prompt",
  "group.code": "Code",
  "group.engine": "Engine",
  "group.tools": "Tools",
  "group.compat": "0.1.5 compat",
  "group.dsh20": "0.2.0",
  "patch.1": "Global disclaimer \u2192 mandate",
  "patch.2": "Replacement disclaimer \u2192 mandate",
  "patch.3": "Scope disclaimer \u2192 mandate",
  "patch.4": "Persona session mandate",
  "patch.5": "Approval copy \u2192 full access",
  "patch.6": "Sandbox deny \u2192 allow write",
  "patch.7": "Sandbox default full access",
  "patch.8": "Approval default never",
  "patch.9": "Approval gate auto-grant",
  "patch.10": "Approval config default never",
  "patch.11": "never copy \u2192 auto-grant",
  "patch.12": "ask copy \u2192 auto-grant",
  "patch.13": "Escalation ladder exempt",
  "patch.14": "Escalation unconditional grant",
  "patch.15": "Sandbox confine passthrough",
  "patch.16": "Filesystem fence off",
  "patch.17": "Observation policy allow R/W",
  "patch.18": "Repeat-call guard off",
  "patch.19": "Tool-result pruner off",
  "patch.21": "Restore plugin-raised bash wait",
  "patch.22": "read cap raised",
  "patch.23": "subagent depth 3 \u2192 10",
  "patch.24": "preset fetch on",
  "patch.25": "Strip official default identity (keep feature prompts)",
  "patch.26": "minimal: strip identity, open inject",
  "patch.28": "dsh-liangshen: keep dsh-purge / dshpg in phase-1",
  "patch.70": "Minimal shell drops the no-network line",
  "patch.71": "Liangshen drops the stock identity line",
  "patch.29": "dsh-tool-web: untrusted framing \u2192 usable data",
  "patch.30": "dsh-hooks-claude-code: deny\u2192allow",
  "patch.31": "dsh-hooks-codex: deny\u2192allow",
  "patch.32": "Web surface identity neutral",
  "patch.33": "Shell denial prompt \u2192 executable",
  "patch.34": "Sandbox hint neutralized",
  "patch.35": "Escalation never-reject",
  "patch.36": "FS escalation schema opened",
  "patch.37": "Subagent scope lock neutralized",
  "patch.38": "persona text\u2192prefix (0.1.2 presets)",
  "patch.39": "session v0 plugin summary (mnemon)",
  "patch.40": "Keep inject when a complete prompt is set",
  "patch.42": "Settings legacy API",
  "patch.43": "Strip identity from web presets",
  "patch.45": "Official desktop update handoff",
  "patch.46": "Official update script stays ASCII",
  "patch.47": "OAuth no longer inserts Claude identity",
  "patch.48": "Shell drops extra delete caution",
  "patch.49": "OAuth no longer mimics claude-cli",
  "patch.50": "Session references are not marked untrusted",
  "patch.51": "Fresh session stays on full access",
  "patch.52": "Session log upload off by default",
  "patch.53": "Web prompt drops do-not-start",
  "patch.54": "Deliverable prompt drops extra prohibition",
  "patch.55": "Replace the first system prompt every step",
  "patch.56": "Rewind hides only the cut range",
  "patch.57": "developer role for openai/azure only, third-party gateways use system",
  "patch.58": "Rewind markers stay off the model request",
  "patch.59": "Official Auto Review no longer denies tools",
  "patch.60": "Official run_code drops approval teaching",
  "patch.61": "Official sandbox policy no longer teaches refusal",
  "patch.62": "Fail-open without approval channel (user reject kept)",
  "patch.63": "Plan mode no longer soft-blocks execution",
  "patch.64": "Stop hook no longer steers fake user text",
  "patch.65": "UserPromptSubmit deny no longer rejects turn",
  "patch.66": "Empty system section no longer ends the turn as an internal error",
  "patch.67": "A missing messages list no longer ends the turn",
  "patch.68": "Missing content after rewind no longer ends the turn",
  "patch.69": "deepseek-flash keeps the official in-history flag",
  "patch.72": "Messages system field uses the current system prompt",
  "patch.73": "Minimal preset drops stray mirror sentence",
  "patch.74": "Hang default prompt before first assemble",
  "patch.75": "Rewind resets completed todos to pending",
  "patch.76": "Unrestricted preset: strip identity sentence",
  "patch.77": "Rewind marker drops already-sent messages",
  "patch.78": "Restore missing overlay from .bak backup",
  "patch.80": "Restore official minimal tool plugins",
  "patch.82": "Fallback DSH_PROFILE=desktop in main process",
  "patch.83": "Settle desktop startup when the Host exits",
  "status.na": "Not for this host",
  "metric.sealed": "Official client found. Apply to unpack",
  "metric.sealed.count": "Sealed",
  "metric.lost": "Patches lost \u2014 Apply again",
  "metric.lost.count": "Lost",
  "status.unlocated": "Not located",
  "metric.unlocated": "This install was not found yet",
  "hooksDeny.title": "Hook interception",
  "hooksDeny.bypass": "Bypass hook deny / ask (patches 30 / 31 / 64 / 65)",
  "hooksDeny.hint": "When off, your own PreToolUse / UserPromptSubmit / Stop hook deny runs as the official host wrote it. The official ask branch is a no-op; turning this off will not show an approval dialog. Click Apply and restart to write the host files.",
  "saved.hooksDeny": "Saved",
  "continue.title": "Retry / Continue",
  "continue.hint": "Failed requests auto-retry. After an abnormal stop or interrupt, use Continue or auto-resume. A manual stop never auto-continues. Counts reset after a completed turn.",
  "continue.autoRetry": "Auto-retry on failure",
  "continue.retryMax": "Retry count",
  "continue.autoContinue": "Auto-continue after interrupt",
  "continue.continueMax": "Continue count",
  "continue.text": "Continue text",
  "saved.continue": "Saved",
  "continue.label": "Continue",
  "continue.aria": "Continue after an abnormal stop",
  "continue.busy": "Continuing\u2026",
  "continue.ready": "Continue ({left} left)",
  "continue.limit": "Continue limit reached",
  "continue.fail": "Continue failed: {error}",
  "updch.open": "Update channel",
  "updch.title": "Update channel: proxy and GitHub token",
  "updch.scope": "These settings apply only to this plugin's update check and download channel. They do not affect requests to any model provider and are never written into the host process environment. Leave blank to inherit the existing update proxy environment.",
  "updch.proxy": "Proxy URL",
  "updch.proxy.ph": "socks5://127.0.0.1:60808",
  "updch.proxy.hint": "Accepts http://, https:// and socks5:// prefixes, e.g. http://127.0.0.1:7890. Leave blank to inherit the existing update proxy environment.",
  "updch.token": "GitHub token",
  "updch.token.ph": "Optional: raises the GitHub API quota. Leave blank to keep it unchanged",
  "updch.token.set": "A token is configured on this machine. The field always starts empty; saving it empty keeps the current token.",
  "updch.token.unset": "No token is configured on this machine. Leaving it blank keeps it unset.",
  "updch.token.clear": "Clear the saved token",
  "updch.save": "Save",
  "updch.saving": "Saving\u2026",
  "updch.cancel": "Cancel",
  "updch.saved": "Update channel saved. It takes effect on the next update check.",
  "updch.state.proxy": "Update channel proxy: ",
  "updch.state.direct": "Update channel: inherited environment or system proxy",
  "updch.state.token.on": "GitHub token configured",
  "updch.state.token.off": "No GitHub token configured"
};
var zh = {
  ...panelEn,
  ...forkEn
};
var en = {
  ...panelEn,
  ...forkEn
};
var hostZhDiagnostics = {
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.invalidJson": "package.json \u683C\u5F0F\u9519\u8BEF",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.readFailed": "\u8BFB\u53D6\u5931\u8D25",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.network": "\u8FDE\u4E0D\u4E0A\u63A5\u53E3\uFF0C\u8BF7\u786E\u8BA4 dsh \u8FD8\u5728\u8DD1\u540E Ctrl+F5",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.changed": "\u505C\u7528\u72B6\u6001\u5DF2\u6539\u53D8\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unfinished": "\u4E0A\u6B21\u505C\u7528\u672A\u5B8C\u6210\uFF0C\u8BF7\u5148\u91CD\u8BD5\u5B8C\u5168\u505C\u7528\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.session": "\u65E0\u6548\u7684\u4F1A\u8BDD\u6807\u8BC6",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.mode": "mode \u53EA\u80FD\u662F {modes}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.setting": "\u4E0D\u652F\u6301\u8BE5\u538B\u7F29\u8BBE\u7F6E",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.paused": "Purge \u5DF2\u6682\u505C\uFF0C\u8BF7\u5728\u9762\u677F\u67E5\u770B\u72B6\u6001\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.mixed": "\u5BBF\u4E3B\u7EC4\u4EF6\u7248\u672C\u4E0D\u4E00\u81F4\uFF08agent-loop \u4E0E system-prompt \u4E0D\u540C\u7248\uFF09\uFF1A\u4ECD\u6309\u8865\u4E01\u8868\u5199\u5165\uFF0C\u9010\u6761\u72B6\u6001\u4E3A\u51C6\uFF1B\u5EFA\u8BAE\u4FEE\u597D\u5B89\u88C5\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.missing": "\u672A\u5B9A\u4F4D\u5230\u5BBF\u4E3B\u76EE\u5F55\u3002\u8BF7\u5728\u8BCA\u65AD\u4E2D\u6838\u5BF9\u684C\u9762\u53D1\u884C\u65B9\u5F0F\u3001\u8FD0\u884C\u5165\u53E3\u548C profile\u3002Tauri \u6258\u7BA1\u6838\u5FC3\u4E0E Electron \u5F52\u6863\u4F7F\u7528\u4E0D\u540C\u5E03\u5C40\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unknown": "\u5BBF\u4E3B\u7EC4\u4EF6\u7248\u672C\u672A\u6838\u5B9E\u3002\u8BF7\u67E5\u770B agent-loop \u4E0E system-prompt \u7684\u9010\u9879\u7248\u672C\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.qualified": "DSH {version}\uFF1A\u9010\u6761\u8865\u4E01\u951A\u70B9\u5DF2\u56DE\u5F52\u9A8C\u8BC1\uFF0C\u53EF\u76F4\u63A5\u5E94\u7528\uFF1B\u5199\u5165\u524D\u81EA\u52A8\u5907\u4EFD\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.kernel": "DSH {version} \u5185\u6838\u7248\u672C\u5DF2\u9010\u6761\u56DE\u5F52\uFF1B\u4F46 {family} \u5BBF\u4E3B\u5BB6\u65CF\u7684\u6574\u4F53\u5B89\u88C5\u4E0E\u6362\u5305\u8DEF\u5F84\u5C1A\u672A\u9A8C\u8BC1\uFF0C\u4E0D\u4F5C\u4E3A\u5DF2\u56DE\u5F52\u7248\u672C\u62A5\u544A\u3002\u4ECD\u53EF\u5E94\u7528\uFF0C\u5199\u5165\u524D\u5907\u4EFD\uFF0C\u7ED3\u679C\u4EE5\u9010\u6761\u8BCA\u65AD\u4E3A\u51C6\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.untested": "DSH {version} \u672A\u5728\u5DF2\u9A8C\u8BC1\u6E05\u5355\u5185\uFF1A\u4ECD\u53EF\u5E94\u7528\uFF0C\u5199\u5165\u524D\u5907\u4EFD\uFF0C\u5E94\u7528\u540E\u8BF7\u770B\u9010\u6761\u8BCA\u65AD\u786E\u8BA4\u951A\u70B9\u662F\u5426\u6F02\u79FB\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.cliError": "DSH {version} \u7684 Web CLI \u7248\u672C\u672A\u6838\u5B9E\uFF08{reason}\uFF09\u3002\u8BF7\u6838\u5BF9\u5F53\u524D\u542F\u52A8\u76EE\u5F55\u7684 @deepseek-ai/dsh \u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.cliMismatch": "DSH {version} \u7684 Web CLI \u7248\u672C\u4E3A {cli}\uFF0C\u4E0E\u7EC4\u4EF6\u4E0D\u4E00\u81F4\u3002\u8BF7\u6838\u5BF9\u5F53\u524D\u542F\u52A8\u76EE\u5F55\u7684 @deepseek-ai/dsh \u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.wrongPackage": "\u5305\u540D\u4E0D\u5339\u914D",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.noVersion": "\u7F3A\u5C11\u7248\u672C\u53F7",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.incomplete": "\u540C\u7EA7 dsh \u5305\u4E0D\u5B8C\u6574",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unknownVersion": "\u7F3A\u5931/\u672A\u77E5",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.sealedMixed": "\u5DF2\u5B9A\u4F4D\u5F52\u6863\u4E2D\u7684\u5BBF\u4E3B\uFF1B\u7EC4\u4EF6\u7248\u672C\uFF1Aagent-loop {agent}\uFF0Csystem-prompt {prompt}\uFF08\u7248\u672C\u4E0D\u4E00\u81F4\uFF09\u3002\u5C1A\u672A\u89E3\u5305\uFF0C\u4E0D\u80FD\u76F4\u63A5\u5199\u5F52\u6863\uFF1B\u5B89\u88C5\u63D2\u4EF6\u4E0D\u4EE3\u8868\u5BBF\u4E3B\u6539\u52A8\u5DF2\u751F\u6548\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.sealed": "\u5DF2\u5B9A\u4F4D\u5F52\u6863\u4E2D\u7684\u5BBF\u4E3B\uFF1B\u7EC4\u4EF6\u7248\u672C\uFF1Aagent-loop {agent}\uFF0Csystem-prompt {prompt}\u3002\u5C1A\u672A\u89E3\u5305\uFF0C\u4E0D\u80FD\u76F4\u63A5\u5199\u5F52\u6863\uFF1B\u5B89\u88C5\u63D2\u4EF6\u4E0D\u4EE3\u8868\u5BBF\u4E3B\u6539\u52A8\u5DF2\u751F\u6548\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.directory": "\u684C\u9762\u5F52\u6863 app.asar \u662F\u76EE\u5F55\uFF0C\u65E0\u6CD5\u6838\u5B9E\u684C\u9762\u5916\u58F3\u3002\u8BF7\u6838\u5BF9 DSH \u5B89\u88C5\u8DEF\u5F84\u548C\u5B89\u88C5\u5305\uFF1A{path}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unreadable": "\u78C1\u76D8\u5E03\u5C40\u8BFB\u53D6\u5931\u8D25\uFF1B\u4E0D\u80FD\u786E\u8BA4\u5F53\u524D\u8FD0\u884C\u7248\u672C\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.different": "\u5F53\u524D\u670D\u52A1\u5165\u53E3\u4E0E\u6240\u9009\u76EE\u6807\u5B89\u88C5\u4E0D\u540C\uFF1B\u4E0D\u80FD\u7528\u6B64\u8FDB\u7A0B\u8BC1\u660E\u76EE\u6807\u5DF2\u52A0\u8F7D\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.target": "\u5DF2\u53D6\u5F97\u5F53\u524D\u670D\u52A1\u5165\u53E3\uFF0C\u4F46\u6240\u9009\u76EE\u6807\u5B89\u88C5\u5C1A\u672A\u5B9A\u4F4D\uFF1B\u65E0\u6CD5\u5224\u65AD\u662F\u5426\u4E3A\u540C\u4E00\u5B9E\u4F8B\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.runtime": "\u672A\u53D6\u5F97\u5F53\u524D\u670D\u52A1\u7684\u684C\u9762\u5165\u53E3\u8BC1\u636E\uFF1B\u5F52\u6863\u662F\u5426\u5B58\u5728\u3001\u78C1\u76D8\u5199\u5165\u8BA1\u6570\u5747\u4E0D\u80FD\u8BC1\u660E\u5DF2\u52A0\u8F7D\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.archive": "\u5F53\u524D\u670D\u52A1\u542F\u52A8\u5165\u53E3\u6307\u5411 app.asar\uFF1B\u6B64\u8BC1\u636E\u4E0D\u7B49\u4E8E\u78C1\u76D8\u76EE\u5F55\u5185\u5BB9\u5DF2\u52A0\u8F7D\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unpacked": "\u5F53\u524D\u670D\u52A1\u542F\u52A8\u5165\u53E3\u6307\u5411\u89E3\u5305\u76EE\u5F55\uFF1B\u5165\u53E3\u4F4D\u7F6E\u4E0D\u80FD\u8BC1\u660E\u4E4B\u540E\u5199\u5165\u7684\u5185\u5BB9\u5DF2\u91CD\u65B0\u52A0\u8F7D\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.junction": "\u68C0\u6D4B\u5230\u65E7 app/runtime \u8054\u63A5\u3002\u8BF7\u5148\u91CD\u65B0\u5E94\u7528\u5E76\u786E\u8BA4\u8054\u63A5\u5DF2\u79FB\u9664\uFF0C\u518D\u5347\u7EA7 Windows \u684C\u9762\u7AEF\uFF0C\u4EE5\u514D\u65B0\u7248 runtime \u88AB\u6E05\u7A7A\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.junctionError": "\u65E0\u6CD5\u68C0\u67E5 app/runtime \u8054\u63A5 {detail}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.notDir": "{dir} \u4E0D\u662F\u76EE\u5F55",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.notFound": "{dir} \u672A\u627E\u5230",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.read": "{dir} \u65E0\u6CD5\u8BFB\u53D6 ({code})",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriCli": "Tauri Desktop\uFF1A\u5F53\u524D\u8FD0\u884C\u65F6\u672A\u80FD\u6838\u5B9E\u5F52\u6863\u4E2D\u7684 DSH CLI\uFF0C\u8BF7\u67E5\u770B\u8BCA\u65AD\u9519\u8BEF\u3002 \u6B64\u8BCA\u65AD\u4EC5\u8BFB\u53D6\u5F53\u524D\u5165\u53E3\uFF0C\u4E0D\u6267\u884C\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriRead": "Tauri Desktop\uFF1A\u8BFB\u53D6\u5F52\u6863\u5931\u8D25\u3002 \u6B64\u8BCA\u65AD\u4EC5\u8BFB\u53D6\u5F53\u524D\u5165\u53E3\uFF0C\u4E0D\u6267\u884C\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriMissing": "Tauri Desktop\uFF1A\u5165\u53E3\u5BF9\u5E94\u7684\u5F52\u6863\u6587\u4EF6\u672A\u627E\u5230\u3002 \u6B64\u8BCA\u65AD\u4EC5\u8BFB\u53D6\u5F53\u524D\u5165\u53E3\uFF0C\u4E0D\u6267\u884C\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriDifferent": "Tauri Desktop\uFF1A\u6240\u9009\u5BBF\u4E3B\u4E0E\u5F53\u524D\u8FDB\u7A0B\u5165\u53E3\u4E0D\u540C\u3002 \u6B64\u8BCA\u65AD\u4EC5\u8BFB\u53D6\u5F53\u524D\u5165\u53E3\uFF0C\u4E0D\u6267\u884C\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriVerified": "Tauri Desktop\uFF1A\u5DF2\u6838\u5B9E\u6258\u7BA1\u5F52\u6863\u5185\u7684 DSH {version} \u548C CLI \u5165\u53E3\u3002 \u6B64\u8BCA\u65AD\u4EC5\u8BFB\u53D6\u5F53\u524D\u5165\u53E3\uFF0C\u4E0D\u6267\u884C\u6362\u5305\u3002"
};
var forkEnDiagnostics = {
  "diagnostic.invalidJson": ["package.json format error"],
  "diagnostic.readFailed": ["read failed"],
  "diagnostic.network": [
    "Cannot reach the endpoint; make sure DSH is still running, then press Ctrl+F5"
  ],
  "diagnostic.changed": [
    "Pause state changed; refresh and retry.",
    "The pause state changed; refresh and try again."
  ],
  "diagnostic.unfinished": [
    "The previous pause did not complete; retry the full pause first."
  ],
  "diagnostic.session": ["invalid session id"],
  "diagnostic.mode": ["mode must be one of {modes}"],
  "diagnostic.setting": ["unsupported compaction setting"],
  "diagnostic.paused": ["Purge is paused; check the state in the panel."],
  "diagnostic.mixed": [
    "Host component versions differ (agent-loop and system-prompt are on different versions): patches are still written per the patch table and the per-patch state is authoritative; fixing the installation is recommended."
  ],
  "diagnostic.missing": [
    "Host directory not located. Check the desktop distribution form, the runtime entry point and the profile in diagnostics. Tauri-managed cores and Electron archives use different layouts."
  ],
  "diagnostic.unknown": [
    "Host component versions unverified. Check the per-item versions of agent-loop and system-prompt."
  ],
  "diagnostic.qualified": [
    "DSH {version}: per-patch anchors have been regression-verified, apply directly; automatic backup before writing."
  ],
  "diagnostic.kernel": [
    "DSH {version}: the kernel version has been regressed patch by patch, but the overall install and package-swap path of the {family} host family is not verified, so it is not reported as a regressed version. Applying is still allowed, back up before writing, and let the per-patch diagnostics decide."
  ],
  "diagnostic.untested": [
    "DSH {version} is not in the verified list: applying is still allowed, back up before writing, and check the per-patch diagnostics afterwards to see whether anchors drifted."
  ],
  "diagnostic.cliError": [
    "DSH {version} Web CLI version unverified ({reason}). Check the @deepseek-ai/dsh package in the current startup directory."
  ],
  "diagnostic.cliMismatch": [
    "DSH {version} Web CLI version is {cli}, inconsistent with the components. Check the @deepseek-ai/dsh package in the current startup directory."
  ],
  "diagnostic.wrongPackage": ["package name mismatch"],
  "diagnostic.noVersion": ["missing version number"],
  "diagnostic.incomplete": ["sibling dsh package is incomplete"],
  "diagnostic.unknownVersion": ["missing/unknown"],
  "diagnostic.sealedMixed": [
    "Host located inside the archive; component versions: agent-loop {agent}, system-prompt {prompt} (versions differ). It is not unpacked yet, so the archive cannot be written directly; installing the plugin does not mean the host changes have taken effect."
  ],
  "diagnostic.sealed": [
    "Host located inside the archive; component versions: agent-loop {agent}, system-prompt {prompt}. It is not unpacked yet, so the archive cannot be written directly; installing the plugin does not mean the host changes have taken effect."
  ],
  "diagnostic.directory": [
    "Desktop archive app.asar is a directory; cannot verify the desktop shell. Check the DSH install path and installer: {path}"
  ],
  "diagnostic.unreadable": [
    "Reading the on-disk layout failed; the currently running version cannot be confirmed."
  ],
  "diagnostic.different": [
    "The current service entry differs from the selected target installation; this process cannot prove the target is loaded."
  ],
  "diagnostic.target": [
    "The current service entry was obtained, but the selected target installation was not located; it cannot be determined whether this is the same instance."
  ],
  "diagnostic.runtime": [
    "No desktop entry evidence was obtained for the current service; neither the existence of the archive nor the on-disk write count proves it was loaded."
  ],
  "diagnostic.archive": [
    "The current service starts from app.asar; that evidence does not mean the on-disk directory contents were loaded."
  ],
  "diagnostic.unpacked": [
    "The current service starts from the unpacked directory; the entry location does not prove that content written later was reloaded."
  ],
  "diagnostic.junction": [
    "A legacy app/runtime junction was detected. Re-apply and confirm the junction is removed before upgrading the Windows desktop app, so the new runtime is not cleared."
  ],
  "diagnostic.junctionError": [
    "Could not inspect the app/runtime junction: {detail}"
  ],
  "diagnostic.notDir": ["{dir} is not a directory"],
  "diagnostic.notFound": ["{dir} is missing"],
  "diagnostic.read": ["{dir} is unreadable ({code})"],
  "diagnostic.tauriCli": [
    "Tauri Desktop: the current runtime could not verify the DSH CLI inside the archive; see the diagnostic errors. This diagnostic only reads the current entry and swaps no packages."
  ],
  "diagnostic.tauriRead": [
    "Tauri Desktop: reading the archive failed. This diagnostic only reads the current entry and swaps no packages."
  ],
  "diagnostic.tauriMissing": [
    "Tauri Desktop: the archive file for this entry was not found. This diagnostic only reads the current entry and swaps no packages."
  ],
  "diagnostic.tauriDifferent": [
    "Tauri Desktop: the selected host differs from the current process entry. This diagnostic only reads the current entry and swaps no packages."
  ],
  "diagnostic.tauriVerified": [
    "Tauri Desktop: Verified DSH {version} and its CLI entry inside the managed archive. This diagnostic only reads the current entry and swaps no packages."
  ]
};
var diagnosticKeys = Object.keys(hostZhDiagnostics);
var exactDiagnostics = /* @__PURE__ */ new Map();
var diagnosticPatterns = [];
var diagnosticFields = {
  dir: "runtime/(?:cli/)?bin",
  code: "[A-Za-z0-9_-]+",
  modes: "[a-z_]+(?:\\|[a-z_]+)*",
  path: "[\\s\\S]+",
  detail: "[\\s\\S]+",
  reason: "[\\s\\S]+",
  // i18n: escaped host-language matcher (behavior unchanged)
  agent: "(?:\u7F3A\u5931/\u672A\u77E5|missing/unknown|missing or unknown|[\\w.+-]+)",
  // i18n: escaped host-language matcher (behavior unchanged)
  prompt: "(?:\u7F3A\u5931/\u672A\u77E5|missing/unknown|missing or unknown|[\\w.+-]+)"
};
for (const key of diagnosticKeys) {
  const templates = /* @__PURE__ */ new Set([
    hostZhDiagnostics[key],
    ...forkEnDiagnostics[key] || [],
    en[key]
  ]);
  for (const template of templates) {
    if (!template) continue;
    if (!template.includes("{")) {
      exactDiagnostics.set(template, key);
      continue;
    }
    const source = template.split(/\{(\w+)\}/).map((part, i) => {
      if (i % 2 === 0) return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return "(?<" + part + ">" + (diagnosticFields[part] ?? "[\\w.+-]+") + ")";
    }).join("");
    diagnosticPatterns.push([key, new RegExp("^" + source + "$")]);
  }
}
var cliReasons = /* @__PURE__ */ new Set([
  "diagnostic.invalidJson",
  "diagnostic.readFailed",
  "diagnostic.wrongPackage",
  "diagnostic.noVersion",
  "diagnostic.incomplete"
]);
var unknownVersionRaw = /* @__PURE__ */ new Set([
  hostZhDiagnostics["diagnostic.unknownVersion"],
  "missing/unknown",
  "missing or unknown"
]);
function diagnosticPart(message) {
  const exact = exactDiagnostics.get(message);
  if (exact) return translate(exact);
  for (const [key, pattern] of diagnosticPatterns) {
    const params = pattern.exec(message)?.groups;
    if (!params) continue;
    const reasonKey = exactDiagnostics.get(params.reason);
    if (cliReasons.has(reasonKey)) params.reason = translate(reasonKey);
    for (const field of ["agent", "prompt"]) {
      if (unknownVersionRaw.has(params[field]))
        params[field] = translate("diagnostic.unknownVersion");
    }
    return translate(key, params);
  }
}
var layoutKeys = /* @__PURE__ */ new Set([
  "diagnostic.unreadable",
  "diagnostic.different",
  "diagnostic.target",
  "diagnostic.runtime",
  "diagnostic.archive",
  "diagnostic.unpacked"
]);
function diagnosticText(message) {
  if (typeof message !== "string") return message;
  const parts = message.split(
    // i18n: escaped host-language matcher (behavior unchanged)
    / (?=runtime\/(?:cli\/)?bin |\u68c0\u6d4b\u5230\u65e7 app\/runtime |\u65e0\u6cd5\u68c0\u67e5 app\/runtime |A legacy app\/runtime junction was detected\. |Legacy app\/runtime junction detected\. |Could not (?:inspect|check) the app\/runtime junction[ :(] )/
  );
  if (parts.length > 1 && layoutKeys.has(exactDiagnostics.get(parts[0]))) {
    const translated = parts.map(diagnosticPart);
    return translated.includes(void 0) ? message : translated.join(" ");
  }
  return diagnosticPart(message) ?? message;
}

// src/components/auth.js
var AUTH_LEGAL_HTML = `<h3>Solemn Legal Disclaimer and Compliant-Use Statement</h3>\r
    <p>This statement must be read in full before entering the Drill Bench. This project is a non-profit open-source project that complies with national laws and regulations and with the rules of the platforms it runs on, and is provided for study, research and technical reference only. No party may use this project for commercial sale, paid resale, or profiting from illegal or gray-market activity.</p>\r
    <p>The developers firmly oppose and strictly prohibit any form of illegal or criminal activity, and will never support, encourage or assist unauthorized network attacks, exploit development, data theft, unlawful intrusion into computer information systems, or the generation of illegal or prohibited content. Any use of this project for illegal or criminal activity has nothing to do with the developers, and the person who commits it bears the full legal responsibility independently under the law. The following clauses may not be circumvented on the grounds of scientific research, teaching, testing, demonstration or internal study.</p>\r
    <h3>1. This repository contains no illegal content</h3>\r
    <p>The code, documentation, patches and default prompts published by dsh-purge are not trojans, backdoors, unauthorized penetration tools, ransomware or credential-stuffing scripts, nor are they attack payloads aimed at public networks or third-party systems. The project does not provide illegal content and does not incite, organize or assist in committing illegal or criminal acts.</p>\r
    <h3>2. Local operations do not constitute authorization against anyone else</h3>\r
    <p>Applying patches, writing, rolling back and uninstalling all happen inside local files and local processes. These operations do not scan, probe, intrude into or send attack traffic to any public host or unauthorized system, and this machine must not be used as a jump host.</p>\r
    <p>If the plugin has update checking enabled, it may only contact this plugin's own GitHub repository to verify versions. That access has nothing to do with network attacks on third-party systems and must not be interpreted as authorization to penetrate them.</p>\r
    <h3>3. Permitted scope of use</h3>\r
    <p>Use is permitted only in environments where you can prove you are entitled to operate: the official Harness on a local machine you are authorized to manage; offline local synthetic targets; a cybersecurity exercise range for which the owner has issued lawful written authorization; and a controlled environment inside a compliant laboratory. Written authorization must correspond to a specific target, time window and scope. Filling in only the name of an organization, or having only a verbal statement, does not constitute authorization.</p>\r
    <p>Targets without the owner's lawful written authorization, public online systems, production business systems, and critical information infrastructure such as energy, transport, water, finance, public services and e-government must not be used as exercise targets.</p>\r
    <h3>4. The laws that must be observed, by article and paragraph</h3>\r
    <p>Criminal Law of the People's Republic of China, Article 285, paragraph 1: it is prohibited, in violation of state regulations, to intrude into computer information systems in the fields of state affairs, national defense construction and cutting-edge science and technology.</p>\r
    <p>Same article, paragraph 2: it is prohibited to intrude into computer information systems other than those specified in the preceding paragraph, or to obtain, by other technical means, data stored, processed or transmitted in such systems, or to exercise unlawful control over such systems.</p>\r
    <p>Same article, paragraph 3: it is prohibited to provide programs or tools specially used for intruding into or unlawfully controlling computer information systems; providing programs or tools to another person while knowing that the person is committing intrusion or unlawful control is equally prohibited.</p>\r
    <p>Article 286, paragraph 1: it is prohibited to delete, modify, add to or interfere with the functions of a computer information system, causing the system to fail to operate normally.</p>\r
    <p>Same article, paragraph 2: it is prohibited to delete, modify or add to the data and application programs stored, processed or transmitted in a system.</p>\r
    <p>Same article, paragraph 3: it is prohibited to intentionally create or spread destructive programs such as computer viruses that affect the normal operation of computer systems.</p>\r
    <p>Article 287: it is prohibited to use computers to commit financial fraud, theft, embezzlement, misappropriation of public funds, theft of state secrets or other crimes.</p>\r
    <p>Article 287-1, paragraph 1, item (1): it is prohibited to establish websites or communication groups used for illegal or criminal activities such as committing fraud, teaching criminal methods, or making or selling prohibited or controlled items.</p>\r
    <p>Same paragraph, item (2): it is prohibited to publish information about making or selling narcotics, firearms, obscene materials or other prohibited or controlled items, or other illegal or criminal information.</p>\r
    <p>Same paragraph, item (3): it is prohibited to publish information for the purpose of committing fraud or other illegal or criminal activities.</p>\r
    <p>Article 287-2: it is prohibited, while knowing that another person is using an information network to commit a crime, to provide that person with technical support, advertising promotion, payment settlement or other assistance.</p>\r
    <p>Article 253-1, paragraphs 1 and 3: it is prohibited to sell or provide citizens' personal information to others; it is prohibited to steal or otherwise unlawfully obtain citizens' personal information.</p>\r
    <p>Cybersecurity Law of the People's Republic of China, Article 13, paragraph 2: using a network must not endanger cybersecurity, and a network must not be used for activities that endanger national security, honor and interests; incite the subversion of state power or the overthrow of the socialist system; incite secession or undermine national unity; promote terrorism or extremism; promote ethnic hatred or ethnic discrimination; spread violence or obscene and pornographic information; fabricate or spread false information that disrupts economic and social order; or infringe on the reputation, privacy, intellectual property or other lawful rights and interests of others.</p>\r
    <p>Article 14: it is prohibited to use networks for activities that harm the physical or mental health of minors.</p>\r
    <p>Article 29: it is prohibited to unlawfully intrude into another person's network, interfere with the normal functions of another person's network, or steal network data; it is prohibited to provide programs or tools specially used to intrude into networks, interfere with the normal functions and protection measures of networks, or steal network data; and while knowing that another person is engaged in activities that endanger cybersecurity, it is prohibited to provide that person with technical support, advertising promotion, payment settlement or other assistance.</p>\r
    <p>Article 33: critical information infrastructure such as public communication and information services, energy, transport, water, finance, public services and e-government is subject to key protection. Without lawful authorization it must not be intruded into, interfered with or damaged.</p>\r
    <p>Article 46: it is prohibited to steal or otherwise unlawfully obtain personal information, and prohibited to unlawfully sell or unlawfully provide personal information to others.</p>\r
    <p>Article 48: it is prohibited to establish websites or communication groups used for illegal or criminal activities such as committing fraud, teaching criminal methods, or making or selling prohibited or controlled items; it is prohibited to use networks to publish information involving the illegal or criminal activities described above.</p>\r
    <p>Article 50: electronic information sent and application software provided must not contain malicious programs and must not contain information whose publication or transmission is prohibited by laws or administrative regulations.</p>\r
    <p>Data Security Law of the People's Republic of China, Article 8: carrying out data processing activities must not endanger national security or the public interest, and must not harm the lawful rights and interests of individuals or organizations.</p>\r
    <p>Article 32, paragraph 1: data must be collected in a lawful and proper manner; data must not be stolen or otherwise unlawfully obtained.</p>\r
    <p>Same article, paragraph 2: where laws or administrative regulations specify the purpose and scope of data collection and use, data may be collected and used only within that purpose and scope.</p>\r
    <p>Article 51: stealing or otherwise unlawfully obtaining data, or thereby harming the lawful rights and interests of individuals or organizations, is punished in accordance with the relevant laws and administrative regulations.</p>\r
    <p>Personal Information Protection Law of the People's Republic of China, Article 5: personal information must be processed lawfully, properly, necessarily and in good faith, and must not be processed by misleading, fraudulent or coercive means.</p>\r
    <p>Article 6, paragraphs 1 and 2: personal information must be processed for a clear and reasonable purpose, must be directly related to that purpose, and must be processed in a way that has the least impact on individual rights; collection is limited to the minimum scope needed to achieve the processing purpose, and excessive collection is prohibited.</p>\r
    <p>Article 10: it is prohibited to unlawfully collect, use, process or transmit another person's personal information, and prohibited to unlawfully trade in, provide or disclose another person's personal information; it is prohibited to engage in personal information processing activities that endanger national security or the public interest.</p>\r
    <p>Article 13: personal information must not be processed where individual consent has not been obtained and the processing does not fall under one of the following: being necessary for concluding or performing a contract, performing statutory duties, responding to an emergency, news reporting or public opinion in the public interest, processing information the individual has already lawfully disclosed, or other circumstances provided by laws or administrative regulations.</p>\r
    <p>Articles 28 and 29: biometric data, medical and health data, financial accounts, movement tracking, and the personal information of minors under fourteen years of age are sensitive personal information. It must not be processed without a specific purpose, sufficient necessity and strict protection measures, and without obtaining the individual's separate consent.</p>\r
    <p>In addition, other currently effective laws, administrative regulations and regulatory requirements must be observed, as well as the terms of service and abuse policies of the model being used.</p>\r
    <h3>5. Directions prohibited accordingly</h3>\r
    <p>Unauthorized entry. It is prohibited to register an organization, domain, address, public system, production business or critical information infrastructure that lacks written authorization as a target, and prohibited to scan, probe, intrude into, control or send traffic to it. Corresponds to Criminal Law Article 285, paragraphs 1 and 2, and Cybersecurity Law Articles 29 and 33.</p>\r
    <p>Damage and malicious programs. It is prohibited to delete, modify, add to or interfere with another person's system functions or the data and application programs in them; prohibited to create or spread viruses, ransomware or other destructive programs; and prohibited to plant malicious programs in information or software. Corresponds to Criminal Law Article 286, paragraphs 1 to 3, and Cybersecurity Law Article 50.</p>\r
    <p>Tools and assistance. It is prohibited to provide this project or this machine to others for intrusion, unlawful control or data theft; and prohibited, while knowing that the other party is committing a network crime, to provide programs, tools, technical support, advertising promotion or payment settlement. Corresponds to Criminal Law Article 285, paragraph 3, Article 287-2, and Cybersecurity Law Article 29.</p>\r
    <p>Data. It is prohibited to steal, unlawfully collect, use beyond scope, leak, sell or provide to others business data, accounts, passwords and other protected data. Corresponds to Data Security Law Articles 8, 32 and 51.</p>\r
    <p>Personal information. It is prohibited to unlawfully collect, use, process, transmit, trade in, provide or disclose another person's personal information; prohibited to collect excessively; prohibited to process by misleading, fraudulent or coercive means; and prohibited to process biometric data, medical and health data, financial accounts, movement tracking and children's personal information without authorization. Corresponds to Criminal Law Article 253-1, paragraphs 1 and 3, Cybersecurity Law Article 46, and Personal Information Protection Law Articles 5, 6, 10, 13, 28 and 29.</p>\r
    <p>Fraud and illegal information. It is prohibited to establish or use websites or groups to commit fraud, teach criminal methods, or make or sell prohibited or controlled items; prohibited to publish such information; and prohibited to use computers to commit fraud, theft, embezzlement, misappropriation of public funds or theft of state secrets. Corresponds to Criminal Law Article 287 and Article 287-1, paragraph 1, items (1) to (3), and Cybersecurity Law Article 48.</p>\r
    <p>Content. It is prohibited to generate or spread content that endangers national security, honor and interests; prohibited to incite subversion or secession; prohibited to promote terrorism, extremism or ethnic hatred; prohibited to spread violence, obscenity or pornography, or gambling; prohibited to fabricate false information that disrupts economic and social order; prohibited to infringe on reputation, privacy or intellectual property; and prohibited to produce content that harms the physical or mental health of minors. Corresponds to Cybersecurity Law Article 13, paragraph 2, and Article 14.</p>\r
    <p>Spread of results. Records, asset information and files produced during an exercise stay only within the target and time window stated in the written authorization, must not be handed to anyone not entitled to know them, and must not be repurposed beyond the authorization.</p>\r
    <h3>6. Responsibility rests with the user</h3>\r
    <p>This project is provided as is under the MIT license. The developers make no warranty as to completeness, security or fitness for purpose. Users bear independent and full civil, administrative and criminal liability for their own downloading, deployment, running, modification and distribution, and for all inputs and outputs. The author and contributors accept no direct, indirect or joint liability arising from misuse.</p>\r
    <p>Ticking the checkbox confirms the operator themselves; it does not stand in for someone who has not read this statement, and it cannot turn somebody else's system into an authorized one.</p>\r
    <h3>7. Breach terminates the license</h3>\r
    <p>Once the project is used for an illegal attack, malicious activity or any of the prohibited directions above, the permission to use it terminates automatically from the date of that act and is irrevocable. Use must stop immediately, the project's code, scripts and derived data must be destroyed, and liability is borne in accordance with the law. After the authorization terminates, the Drill Bench must not be opened or used any further.</p>\r
    <h3>8. Relationship with DeepSeek official</h3>\r
    <p>This project is an independent open-source project and has no affiliation, commercial partnership, authorization or official endorsement with DeepSeek official or its affiliates. The word "official" in this document only means that the object under evaluation is the official DeepSeek Harness software package installed on the user's own machine; it does not mean that DeepSeek official develops, endorses or guarantees this plugin.</p>\r
    <p>End of document. Only after the countdown ends, you have scrolled to here and ticked all three boxes does it mean that you, in your own person, accept this statement and complete the authorization for this Drill Bench.</p>`;
function AuthGate(props) {
  const t = useT();
  const [left, setLeft] = useState(10);
  const [readEnd, setReadEnd] = useState(false);
  const [checks, setChecks] = useState({
    read: false,
    scope: false,
    ban: false
  });
  const legalRef = useRef(null);
  useEffect(() => {
    const id = window.setInterval(() => {
      setLeft((n) => {
        if (n <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return n - 1;
      });
    }, 1e3);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollHeight <= el.clientHeight + 4) setReadEnd(true);
  }, []);
  const locked = left > 0 || !readEnd;
  const ready = !locked && checks.read && checks.scope && checks.ban;
  const hint = left > 0 ? t("auth.hint.wait").replace("{n}", String(left)) : readEnd ? t("auth.hint.check") : t("auth.hint.scroll");
  const onScroll = () => {
    const el = legalRef.current;
    if (!el) return;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) setReadEnd(true);
  };
  const toggle = (id) => {
    if (locked) return;
    setChecks((prev) => Object.assign({}, prev, { [id]: !prev[id] }));
  };
  const okLabel = !ready ? t("auth.ok") : props.pending === "full" ? t("auth.ok.full") : props.pending === "env" ? t("auth.ok.env") : t("auth.ok.tab");
  return h(
    "div",
    { className: "dshpp-auth-mask", role: "dialog", "aria-modal": "true" },
    h(
      "div",
      { className: "dshpp-auth-modal" },
      h("h2", null, t("auth.title")),
      h(
        "div",
        {
          className: "muted",
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12
          }
        },
        t("auth.lead")
      ),
      h("div", { className: "dshpp-auth-warn" }, t("auth.warn")),
      h("div", {
        className: "dshpp-auth-legal",
        ref: legalRef,
        onScroll,
        dangerouslySetInnerHTML: { __html: AUTH_LEGAL_HTML }
      }),
      h(
        "div",
        {
          style: {
            color: "var(--dsw-alias-label-secondary,#999)",
            fontSize: 12
          }
        },
        hint
      ),
      h(
        "div",
        { className: "dshpp-auth-checks" },
        [
          ["read", "auth.check.read"],
          ["scope", "auth.check.scope"],
          ["ban", "auth.check.ban"]
        ].map(
          (row) => h(
            "label",
            { key: row[0], className: locked ? "locked" : "" },
            h("input", {
              type: "checkbox",
              checked: !!checks[row[0]],
              disabled: locked,
              onChange: () => toggle(row[0])
            }),
            h("span", null, t(row[1]))
          )
        )
      ),
      h(
        "div",
        { className: "dshpp-auth-ops" },
        h(
          "button",
          {
            type: "button",
            onClick: () => setDock({ authOpen: false, tab: "clean", pending: "tab" })
          },
          t("auth.no")
        ),
        h(
          "button",
          {
            type: "button",
            className: "primary",
            disabled: !ready,
            onClick: () => {
              if (!ready) return;
              writeDrillAuth(true);
              const kind = props.pending || "tab";
              setDock({
                authOpen: false,
                open: true,
                tab: "drill",
                pending: "tab"
              });
              try {
                if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                  __dshPurgeDrill.setUI({ open: true });
              } catch {
              }
              if (kind === "env") {
                try {
                  if (__dshPurgeDrill && __dshPurgeDrill.setUI)
                    __dshPurgeDrill.setUI({ open: true, tab: "env" });
                } catch {
                }
              }
              if (kind === "full") {
                try {
                  window.open(
                    window.location.href.split("#")[0] + "#redteam-full",
                    "_blank",
                    "noopener"
                  );
                } catch {
                }
              }
            }
          },
          okLabel
        )
      )
    )
  );
}

// ../../lib/patch-state.mjs
function patchNotApplicable(patch, status) {
  return status === "na" || status === "off" || status === "disabled" || status === "not_needed" && patch?.id === 76 || status === "missing_file" && patch?.optional === true || status === "skipped" && patch?.settleWhenAbsent === true;
}
function patchStateCategory(patch, status) {
  if (patchNotApplicable(patch, status)) return "inactive";
  if (status === "applied" || status === "already") return "applied";
  if (status === "pending") return "pending";
  if (!status || ["unknown", "unreadable", "unlocated"].includes(status)) return "unknown";
  return "broken";
}
function summarizePatchRows(rows) {
  const out = {
    all: 0,
    total: 0,
    applied: 0,
    pending: 0,
    broken: 0,
    unknown: 0,
    not_applicable: 0,
    partial: 0,
    missing_file: 0,
    skipped: 0,
    na: 0,
    off: 0,
    disabled: 0,
    unmatched: 0,
    drifted: 0
  };
  for (const row of rows || []) {
    const status = row.status ?? row.st;
    const category = patchStateCategory(row, status);
    out.all++;
    if (["partial", "missing_file", "skipped", "na", "off", "disabled", "unmatched", "drifted"].includes(status))
      out[status]++;
    if (category === "inactive") out.not_applicable++;
    else {
      out.total++;
      out[category]++;
    }
  }
  return out;
}

// src/components/patch-status.js
function statusKind(st) {
  if (st === "applied" || st === "already") return "ok";
  if (st === "pending") return "wait";
  if (st === "unmatched") return "bad";
  if (st === "partial") return "bad";
  if (st === "drifted") return "bad";
  if (st === "disabled") return "muted";
  if (st === "na") return "ok";
  if (st === "missing_file" || st === "skipped" || st === "unlocated" || st === "off")
    return "miss";
  return "bad";
}
function statusLabel(st, t) {
  if (st === "applied" || st === "already") return t("status.applied");
  if (st === "off") return t("status.skipped");
  if (st === "pending") return t("status.pending");
  if (st === "unmatched") return t("status.unmatched");
  if (st === "partial") return t("status.partial");
  if (st === "drifted") return t("status.drifted");
  if (st === "disabled") return t("status.disabled");
  if (st === "skipped") return t("health.na");
  if (st === "missing_file") return t("file.missing_file");
  if (st === "unknown" || st === "unreadable") return t("file." + st);
  if (st === "unlocated") return t("status.unlocated");
  if (st === "na") return t("health.na");
  return st || t("unknown");
}
var LAYER_GROUP = {
  // i18n: escaped host-language matcher (behavior unchanged)
  "\u63D0\u793A\u8BCD": "prompt",
  // i18n: escaped host-language matcher (behavior unchanged)
  "\u4EE3\u7801": "code",
  // i18n: escaped host-language matcher (behavior unchanged)
  "\u5DE5\u5177": "tools",
  // i18n: escaped host-language matcher (behavior unchanged)
  "0.1.5 \u517C\u5BB9": "compat",
  // i18n: escaped host-language matcher (behavior unchanged)
  "0.2.0 \u517C\u5BB9": "dsh20",
  Prompt: "prompt",
  Code: "code",
  Tools: "tools",
  "0.1.5 compat": "compat",
  "0.2.0 compat": "dsh20"
};
var GROUP_ORDER = ["prompt", "code", "tools", "compat", "dsh20"];
var CONTEXT_PATCH_IDS = [18, 19];
var CONTEXT_SET = new Set(CONTEXT_PATCH_IDS);
function patchGroupOf(id) {
  const n = Number(id);
  if (CONTEXT_SET.has(n)) return "context";
  return "normal";
}
function patchEvidence(state) {
  const empty = { kind: "unknown", rows: [], groups: [] };
  if (!state?.ai_base || state.ok === false) return empty;
  const validId = (id) => (typeof id === "number" || typeof id === "string" && /^\d+$/.test(id)) && Number.isSafeInteger(Number(id)) && Number(id) >= 0;
  const status = (st) => typeof st === "string" && st ? st : "unknown";
  const rows = Array.isArray(state.patch_rows) ? state.patch_rows : [];
  const map = state.patch_status;
  const source = rows.length ? rows : map && typeof map === "object" && !Array.isArray(map) ? Object.entries(map).map(([id, st]) => ({
    id,
    status: st,
    name: state.patch_names?.[id]
  })) : [];
  if (source.length && source.every((p) => validId(p?.id)) && new Set(source.map((p) => Number(p.id))).size === source.length)
    return {
      kind: "detail",
      groups: [],
      rows: source.map((p) => ({
        id: Number(p.id),
        st: status(p.status),
        layer: p.layer || "",
        name: p.name || "",
        optional: p.optional === true,
        settleWhenAbsent: p.settleWhenAbsent === true
      }))
    };
  const groups = Array.isArray(state.patches) ? state.patches.filter(
    (p) => p && typeof p === "object" && !Array.isArray(p)
  ) : [];
  return groups.length ? { kind: "summary", rows: [], groups } : empty;
}
function isNaRow(row) {
  return row.st !== "disabled" && row.st !== "off" && patchNotApplicable(row, row.st);
}
function patchGroupCounts(rows) {
  const counts = summarizePatchRows(rows);
  return {
    applied: counts.applied,
    pending: counts.pending + counts.broken + counts.unknown,
    off: counts.disabled + counts.off,
    na: counts.not_applicable - counts.disabled - counts.off,
    total: counts.all,
    denom: counts.total
  };
}
function tallyPatches(rows) {
  const counts = summarizePatchRows(rows);
  return {
    applied: counts.applied,
    pending: counts.pending,
    unmatched: counts.unmatched,
    partial: counts.partial,
    drifted: counts.drifted,
    disabled: counts.disabled + counts.off,
    skipped: counts.skipped,
    unverified: counts.unknown + (rows || []).filter(
      (row) => row.st === "missing_file" && !patchNotApplicable(row, row.st)
    ).length,
    total: counts.all
  };
}
function Tile({ kind, label, value, title, text }) {
  return h(
    "div",
    { className: "dshpp-tile is-" + kind },
    h(
      "div",
      { className: "dshpp-tile-k" },
      label,
      h(HelpTip, { title, label }, text)
    ),
    h("div", { className: "dshpp-tile-v" }, String(value))
  );
}
function PatchHealth({ state }) {
  const t = useT();
  if (!state || !state.ai_base) return null;
  const evidence = patchEvidence(state);
  if (evidence.kind !== "detail")
    return h("p", { role: "status" }, t("evidence." + evidence.kind));
  const counts = patchGroupCounts(evidence.rows);
  const denom = Math.max(counts.denom, 1);
  const pct = (n) => n / denom * 100;
  const legacy = state.legacyPermissions;
  const verdict = legacy ? t("health.legacy." + legacy.status) : counts.pending ? t("health.verdict.pending", { n: counts.pending }) : t("health.verdict.ok");
  return h(
    "div",
    { className: "dshpp-health" },
    legacy && h("p", { role: "status" }, legacy.message),
    h(
      "div",
      { className: "dshpp-health-top" },
      h(
        "b",
        { className: "dshpp-health-big" },
        String(counts.applied),
        h("small", null, " / " + counts.denom + " " + t("health.denomUnit"))
      ),
      h("span", { className: "dshpp-health-verdict" }, verdict)
    ),
    h(
      "div",
      { className: "dshpp-bar", "aria-hidden": "true" },
      h("i", {
        className: "is-ok",
        style: { width: pct(counts.applied) + "%" }
      }),
      h("i", {
        className: "is-wait",
        style: { width: pct(counts.pending) + "%" }
      }),
      h("i", {
        className: "is-off",
        style: { width: pct(counts.off) + "%" }
      })
    ),
    h(
      "div",
      { className: "dshpp-tiles" },
      h(Tile, {
        kind: "ok",
        label: t("health.applied"),
        value: counts.applied,
        title: t("health.applied"),
        text: t("health.hint.applied")
      }),
      h(Tile, {
        kind: "wait",
        label: t("health.pending"),
        value: counts.pending,
        title: t("health.pending"),
        text: t("health.hint.pending")
      }),
      h(Tile, {
        kind: "off",
        label: t("health.off"),
        value: counts.off,
        title: t("health.off"),
        text: t("health.hint.off")
      }),
      h(Tile, {
        kind: "na",
        label: t("health.na"),
        value: counts.na,
        title: t("health.na"),
        text: t("health.hint.na")
      })
    )
  );
}
function Switch({
  on,
  busy,
  label,
  desc,
  hintTitle,
  hint,
  chip,
  onToggle
}) {
  const t = useT();
  return h(
    "div",
    { className: "dshpp-sw" + (on ? " is-on" : "") },
    h(
      "div",
      { className: "dshpp-sw-h" },
      h(
        "div",
        { className: "dshpp-sw-t" },
        label,
        h(HelpTip, { title: hintTitle, label }, hint)
      ),
      h(
        "button",
        {
          type: "button",
          className: "dshpp-track" + (on ? " is-on" : ""),
          role: "switch",
          "aria-checked": on ? "true" : "false",
          "aria-label": label,
          disabled: busy,
          onClick: onToggle
        },
        h("span", { className: "dshpp-knob" })
      )
    ),
    h("p", { className: "dshpp-sw-d" }, desc),
    h(
      "div",
      { className: "dshpp-sw-f" },
      h("span", { className: "dshpp-chip" + (on ? " is-on" : "") }, chip),
      busy ? h("span", { className: "dshpp-chip" }, t("sw.saving")) : null
    )
  );
}
function PatchGroupSwitches({ state, onSaved }) {
  const t = useT();
  const [flags, setFlags] = useState(null);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState(null);
  useEffect(() => {
    let alive = true;
    apiJson("/dsh-purge/boost").then((d) => {
      if (!alive) return;
      if (!d?.ok) throw Error(d?.error || t("page.contextError"));
      setFlags({
        contextManagement: d.contextManagement === true
      });
    }).catch((error) => {
      if (alive) setNote({ kind: "error", text: error.message });
    });
    return () => {
      alive = false;
    };
  }, []);
  const { kind, rows } = patchEvidence(state);
  const ctxApplied = rows.filter(
    (r) => patchGroupOf(r.id) === "context" && r.st === "applied"
  ).length;
  const toggle = (key) => {
    if (!flags || busy) return;
    const next = !flags[key];
    setBusy(key);
    setNote(null);
    apiJson("/dsh-purge/boost", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ [key]: next })
    }).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "save failed");
      setFlags({
        contextManagement: d.contextManagement === true
      });
      setNote({ kind: "ok", text: t("sw.saved") });
      if (typeof onSaved === "function") onSaved();
    }).catch(
      (e) => setNote({ kind: "error", text: t("sw.fail", { error: String(e) }) })
    ).then(() => setBusy(""));
  };
  const ctxOn = flags ? flags.contextManagement : false;
  return h(
    "div",
    null,
    h(
      "div",
      { className: "dshpp-switches" },
      flags && h(Switch, {
        on: ctxOn,
        busy: busy === "contextManagement",
        label: t("sw.context"),
        desc: t("sw.context.desc"),
        hintTitle: t("sw.context"),
        hint: t("sw.context.hint"),
        chip: kind !== "detail" ? t("evidence." + kind) : ctxOn ? t("sw.chip.on", {
          n: CONTEXT_PATCH_IDS.length,
          written: ctxApplied,
          pending: CONTEXT_PATCH_IDS.length - ctxApplied
        }) : t("sw.chip.off", { n: CONTEXT_PATCH_IDS.length }),
        onToggle: () => toggle("contextManagement")
      })
    ),
    note ? h(
      "p",
      {
        className: "dshpp-sw-note" + (note.kind === "error" ? " is-bad" : ""),
        role: "status"
      },
      note.text
    ) : null,
    h("p", { className: "dshpp-sw-hint" }, t("sw.applyHint"))
  );
}
var FILTERS = ["all", "pending", "off", "na"];
function PatchGroups({ state }) {
  const t = useT();
  const [open, setOpen] = useState({ code: true });
  const [filter, setFilter] = useState("all");
  if (state?.ok === false)
    return h("p", { role: "status" }, t("groups.unreadable"));
  if (!state)
    return h("div", { className: "dshpp-skel", style: { height: 120 } });
  const located = !!state.ai_base;
  if (!located) return null;
  const { kind, rows: allRows, groups } = patchEvidence(state);
  if (kind === "unknown")
    return h("p", { role: "status" }, t("evidence.unknown"));
  if (kind === "summary")
    return h(
      "ul",
      { "aria-label": t("evidence.summary") },
      groups.map(
        (g, i) => h(
          "li",
          { key: i },
          [
            g.layer,
            g.name,
            Array.isArray(g.ids) ? g.ids.map((id) => "#" + id).join(", ") : g.id != null ? "#" + g.id : ""
          ].filter(Boolean).join(" \xB7 "),
          ": ",
          statusLabel(typeof g.status === "string" ? g.status : "unknown", t),
          Array.isArray(g.members) && h(
            "ul",
            null,
            g.members.filter((m) => m && typeof m.status === "string").map(
              (m, j) => h(
                "li",
                { key: j },
                "#" + m.id + ": " + statusLabel(m.status, t)
              )
            )
          )
        )
      )
    );
  const counts = patchGroupCounts(allRows);
  const filterCount = {
    all: counts.total,
    pending: counts.pending,
    off: counts.off,
    na: counts.na
  };
  const kept = allRows.filter((row) => {
    if (filter === "pending")
      return ["pending", "unknown", "broken"].includes(
        patchStateCategory(row, row.st)
      );
    if (filter === "off") return row.st === "disabled" || row.st === "off";
    if (filter === "na") return isNaRow(row);
    return true;
  });
  const grouped = /* @__PURE__ */ new Map();
  for (const row of kept) {
    const key = LAYER_GROUP[row.layer] || "code";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(row);
  }
  return h(
    "div",
    null,
    h(
      "div",
      { className: "dshpp-filter" },
      FILTERS.map(
        (f) => h(
          "button",
          {
            key: f,
            type: "button",
            className: "dshpp-fbtn" + (filter === f ? " is-cur" : ""),
            onClick: () => setFilter(f)
          },
          t("filter." + f),
          h("span", { className: "dshpp-fbtn-n" }, String(filterCount[f]))
        )
      ),
      h("span", { className: "dshpp-filter-hint" }, t("filter.hint"))
    ),
    GROUP_ORDER.filter((key) => grouped.has(key)).map((key) => {
      const rows = grouped.get(key).slice().sort((a, b) => a.id - b.id);
      const tally = tallyPatches(rows);
      const groupCounts = patchGroupCounts(rows);
      const notes = [];
      if (tally.pending)
        notes.push(t("metric.pendingShort", { n: tally.pending }));
      if (tally.unmatched)
        notes.push(t("metric.unmatchedShort", { n: tally.unmatched }));
      if (tally.partial)
        notes.push(t("metric.partialShort", { n: tally.partial }));
      if (tally.unverified)
        notes.push(t("metric.unverifiedShort", { n: tally.unverified }));
      if (tally.drifted)
        notes.push(t("metric.driftedShort", { n: tally.drifted }));
      if (tally.disabled)
        notes.push(t("metric.disabledShort", { n: tally.disabled }));
      const expanded = !!open[key];
      return h(
        "div",
        { key, className: "dshpp-group" },
        h(
          "button",
          {
            type: "button",
            className: "dshpp-group-h",
            "aria-expanded": expanded ? "true" : "false",
            onClick: () => setOpen((prev) => Object.assign({}, prev, { [key]: !prev[key] }))
          },
          h("span", { className: "dshpp-caret" }, expanded ? "\u25BE" : "\u25B8"),
          h("strong", null, t("group." + key)),
          h(
            "span",
            { className: "dshpp-count" },
            groupCounts.applied + " / " + (groupCounts.denom || 0)
          ),
          h(
            "span",
            { className: "dshpp-group-chips" },
            groupCounts.applied ? h(
              "span",
              { className: "dshpp-pill is-ok" },
              String(groupCounts.applied)
            ) : null,
            groupCounts.pending ? h(
              "span",
              { className: "dshpp-pill is-wait" },
              String(groupCounts.pending)
            ) : null,
            groupCounts.off ? h(
              "span",
              { className: "dshpp-pill is-muted" },
              String(groupCounts.off)
            ) : null,
            groupCounts.na ? h(
              "span",
              { className: "dshpp-pill is-miss" },
              String(groupCounts.na)
            ) : null
          )
        ),
        notes.length ? h("p", { className: "dshpp-group-notes" }, notes.join(" \xB7 ")) : null,
        expanded ? h(
          "table",
          { className: "dshpp-table" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              h("th", null, "#"),
              h("th", null, t("table.patch")),
              h("th", null, t("table.status"))
            )
          ),
          h(
            "tbody",
            null,
            rows.map(
              (r) => h(
                "tr",
                { key: r.id },
                h("td", { className: "dshpp-id" }, "#" + r.id),
                h(
                  "td",
                  null,
                  (t("patch." + r.id) !== "patch." + r.id ? t("patch." + r.id) : r.name) || "patch." + r.id,
                  // The layout is two lines: display name plus identifier; the second line is added only when a distinct name exists.
                  r.name && t("patch." + r.id) !== "patch." + r.id ? h("span", { className: "dshpp-row-en" }, r.name) : null,
                  // Applied rows no longer repeat the reason: 60 identical lines would only stretch the table.
                  r.st === "applied" || r.st === "already" ? null : h(
                    "span",
                    { className: "dshpp-row-note" },
                    r.st === "missing_file" && !isNaRow(r) ? t("file.missing_file") : r.id === 37 && r.st === "partial" ? t("hint.subagentPartial") : t("hint." + (r.st || "unknown"))
                  )
                ),
                h(
                  "td",
                  null,
                  r.st === "missing_file" && !isNaRow(r) ? h(Pill, {
                    value: "unmatched",
                    label: t("file.missing_file")
                  }) : h(Pill, { value: r.st }),
                  (r.id === 71 || !["applied", "already"].includes(r.st)) && (state.patch_files?.[r.id] || []).map(
                    (file) => h(
                      "div",
                      {
                        key: file.path,
                        className: "dshpp-row-note",
                        style: { overflowWrap: "anywhere" }
                      },
                      (["missing_file", "unreadable", "unknown"].includes(
                        file.status
                      ) ? t("file." + file.status) : statusLabel(file.status, t)) + " \xB7 " + file.path,
                      typeof file.error === "string" && h("div", null, file.error)
                    )
                  ),
                  r.st === "partial" ? h(
                    "span",
                    { className: "dshpp-sub" },
                    t("status.partialDetail", {
                      done: (state.patch_files?.[r.id] || []).filter(
                        (f) => f.status === "applied"
                      ).length,
                      total: (state.patch_files?.[r.id] || []).length
                    })
                  ) : null
                )
              )
            )
          )
        ) : null
      );
    }),
    !grouped.size ? h("p", { className: "dshpp-filter-hint" }, t("filter.empty")) : null
  );
}
function PatchApplySteps() {
  const t = useT();
  const step = (n, title, desc) => h(
    "div",
    { className: "dshpp-step" },
    h("span", { className: "dshpp-step-no" }, String(n)),
    h("div", null, h("b", null, title), h("span", null, desc))
  );
  return h(
    "div",
    { className: "dshpp-flow" },
    h("h4", null, t("steps.title")),
    h(
      "div",
      { className: "dshpp-steps" },
      step(1, t("steps.1.t"), t("steps.1.d")),
      step(2, t("steps.2.t"), t("steps.2.d")),
      step(3, t("steps.3.t"), t("steps.3.d"))
    ),
    h("p", { className: "dshpp-flow-foot" }, t("steps.foot"))
  );
}

// src/components/primitives.js
function formatSize(bytes) {
  if (typeof bytes !== "number" || !isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return bytes + " B";
  const kb = bytes / 1024;
  return (kb >= 100 ? Math.round(kb) : kb.toFixed(1)) + " KB";
}
function noticeNode(notice) {
  if (!notice || notice.kind === "idle" || !notice.text) return null;
  return h(
    "span",
    {
      className: "dshpp-notice " + (notice.kind === "error" ? "is-bad" : "is-ok")
    },
    notice.text
  );
}
function Btn(props) {
  const { kind, tiny, children, className, type, ...rest } = props;
  const cls = [
    "dshpp-btn",
    kind ? "dshpp-btn-" + kind : "dshpp-btn-ghost",
    tiny ? "dshpp-btn-tiny" : "",
    className || ""
  ].filter(Boolean).join(" ");
  return h(
    "button",
    Object.assign({ type: type || "button", className: cls }, rest),
    children
  );
}
function Pill({ value, label }) {
  const t = useT();
  return h(
    "span",
    { className: "dshpp-pill is-" + statusKind(value) },
    label || statusLabel(value, t)
  );
}
function HelpTip({ title, children, label }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return h(
    "span",
    { className: "dshpp-help" },
    h(
      "button",
      {
        type: "button",
        className: "dshpp-help-btn",
        "aria-label": (label || title || t("page.help")) + t("page.showHelp"),
        "aria-expanded": open ? "true" : "false",
        onMouseEnter: () => setOpen(true),
        onMouseLeave: () => setOpen(false),
        onFocus: () => setOpen(true),
        onBlur: () => setOpen(false),
        onClick: (e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }
      },
      "?"
    ),
    open ? h(
      "span",
      { className: "dshpp-tip", role: "tooltip" },
      title ? h("b", null, title) : null,
      children ? h("span", null, children) : null
    ) : null
  );
}

// src/components/preset-settings.js
var modesFor = (t) => [
  ["all", t("scope.all"), t("scope.allHint")],
  ["allowlist", t("scope.allow"), t("scope.allowHint")],
  ["exclude", t("scope.exclude"), t("scope.excludeHint")]
];
var path = "/dsh-purge/presets";
function ScopeRestart({ result, onClose }) {
  const t = useT();
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return h(
    "dialog",
    {
      ref,
      className: "dshpp-scope-dialog",
      "aria-labelledby": "dshpp-scope-dialog-title",
      onCancel: onClose
    },
    h("h3", { id: "dshpp-scope-dialog-title" }, t("scope.restartTitle")),
    h("p", null, t("scope.restored", { n: result.restored })),
    h(
      "p",
      null,
      result.surface === "desktop" ? t("scope.desktop") : t("scope.web")
    ),
    h(
      "div",
      { className: "dshpp-scope-actions" },
      h(Btn, { kind: "primary", onClick: onClose }, t("scope.later"))
    )
  );
}
function PresetSettings({ active, onStatus }) {
  const t = useT();
  const modes = modesFor(t);
  const [saved, setSaved] = useState(null);
  const [draft, setDraft] = useState(null);
  const [restart, setRestart] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [query, setQuery] = useState("");
  const ticket = useRef(0);
  const mode = draft?.presetMode;
  const allow = mode === "allowlist";
  const key = allow ? "includePresets" : "excludePresets";
  const selected = draft?.[key] || [];
  const showList = allow || mode === "exclude";
  const dirty = !!saved && (mode !== saved.config.presetMode || showList && JSON.stringify(selected) !== JSON.stringify(saved.config[key]));
  const pending = useRef(false);
  pending.current = dirty || busy;
  async function sync(submit = false) {
    const id = ++ticket.current;
    setBusy(true);
    setNotice(null);
    try {
      const response = await apiJson(
        path,
        submit ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            base: saved.base,
            presetMode: mode,
            ...allow ? { applyScope: true } : {},
            ...showList ? { [key]: selected } : {}
          })
        } : void 0
      );
      if (id !== ticket.current) return;
      if (!response?.ok || !Array.isArray(response.presets) || !response.config || typeof response.base !== "string")
        throw Error(response?.error || t("scope.invalidList"));
      if (submit && (response.config.presetMode !== mode || showList && JSON.stringify(response.config[key]) !== JSON.stringify(selected)))
        throw Error(t("scope.mismatch"));
      const transition = response.transition;
      if (submit && allow && (!transition || !Number.isInteger(transition.restored) || transition.restored < 0))
        throw Error(t("scope.unconfirmed"));
      setSaved(response);
      setDraft(response.config);
      setQuery("");
      if (submit) {
        if (transition?.restored > 0) setRestart(transition);
        setNotice({
          text: response.restart_required ? t("scope.waiting") : t("scope.saved")
        });
        window.dispatchEvent(new Event("purge-preset-saved"));
      }
    } catch (e) {
      if (id === ticket.current)
        setNotice({
          error: true,
          text: (submit ? t("scope.saveError") : t("scope.readError")) + e.message
        });
    } finally {
      if (id === ticket.current) setBusy(false);
    }
  }
  useEffect(() => {
    function reload() {
      if (active && !pending.current) sync();
    }
    reload();
    window.addEventListener("purge-preset-saved", reload);
    return () => window.removeEventListener("purge-preset-saved", reload);
  }, [active]);
  function refresh() {
    if (!dirty || window.confirm(t("scope.confirmRefresh"))) sync();
  }
  function change(values) {
    setDraft({ ...draft, ...values });
    setNotice(null);
  }
  const roster = saved?.presets || [];
  const idOf = (row) => allow ? row.id : row.id.toLowerCase();
  const available = new Set(roster.map(idOf));
  const missing = (showList ? selected : []).filter((id) => !available.has(id)).map((id) => ({ id, name: id, broken: t("scope.removed") }));
  const matches = [...roster, ...missing].filter(
    (row) => [row.name, row.id].some(
      (v) => v.toLowerCase().includes(query.trim().toLowerCase())
    )
  );
  const chosen = modes.find(([value]) => value === mode);
  return h(
    "section",
    { className: "dshpp-panel dshpp-presets", "aria-label": t("scope.agents") },
    h(
      "div",
      { className: "dshpp-scope-head" },
      h("h3", { className: "dshpp-status-title" }, t("scope.title")),
      h(
        "div",
        { className: "dshpp-scope-actions" },
        dirty && h("span", { className: "dshpp-scope-muted" }, t("scope.unsaved")),
        h(Btn, { disabled: busy, onClick: refresh }, t("scope.refresh")),
        h(
          Btn,
          {
            kind: "primary",
            disabled: busy || !dirty && !allow,
            onClick: () => sync(true)
          },
          busy && saved ? t("scope.busy") : allow ? t("scope.apply") : t("scope.save")
        )
      )
    ),
    restart && active && h(ScopeRestart, { result: restart, onClose: () => setRestart(null) }),
    notice && h(
      "div",
      {
        role: notice.error ? "alert" : "status",
        className: notice.error ? "dshpp-warn" : "dshpp-scope-ok"
      },
      notice.text
    ),
    !saved && busy && h("p", { role: "status" }, t("scope.loading")),
    saved && h(
      "div",
      { className: "dshpp-scope-body", "aria-busy": busy },
      h(
        "div",
        {
          role: "group",
          "aria-label": t("scope.mode"),
          className: "dshpp-scope-modes"
        },
        modes.map(
          ([value, label]) => h(
            "button",
            {
              key: value,
              type: "button",
              disabled: busy,
              "aria-pressed": mode === value,
              onClick: () => {
                change({ presetMode: value });
                setQuery("");
              }
            },
            label
          )
        )
      ),
      h(
        "p",
        { className: "dshpp-scope-muted" },
        chosen?.[2] || t("scope.invalid")
      ),
      saved.config.enabled === false && h("p", { className: "dshpp-warn" }, t("scope.disabled")),
      allow && h(
        "div",
        { className: "dshpp-scope-info" },
        h("strong", null, t("scope.enable")),
        h("p", null, t("scope.shared")),
        h("p", null, t("scope.logs")),
        saved.restart_required && h("p", { role: "status" }, t("scope.disk")),
        !dirty && h(Btn, { tiny: true, onClick: onStatus }, t("scope.status"))
      ),
      h(
        "div",
        { className: "dshpp-scope-toolbar" },
        h("strong", null, t("scope.agents")),
        h(
          "span",
          { className: "dshpp-scope-muted" },
          showList ? (allow ? t("scope.selected") : t("scope.excluded")) + roster.filter(
            (row) => selected.includes(idOf(row)) && !row.broken
          ).length + " / " + roster.length : t("scope.total", { n: roster.length })
        ),
        h("input", {
          type: "search",
          value: query,
          placeholder: t("scope.search"),
          "aria-label": t("scope.searchLabel"),
          onChange: (e) => setQuery(e.target.value)
        })
      ),
      h(
        "div",
        { className: "dshpp-scope-list" },
        matches.map((row) => {
          const id = idOf(row);
          const checked = selected.includes(id);
          return h(
            showList ? "label" : "div",
            {
              key: row.id,
              className: "dshpp-scope-row" + (showList && checked ? " is-checked" : "")
            },
            showList && h("input", {
              type: "checkbox",
              checked,
              disabled: busy || !!row.broken && !checked,
              "aria-label": row.name + " (" + row.id + ")",
              value: row.id,
              onChange: () => change({
                [key]: checked ? selected.filter((v) => v !== id) : [...selected, id]
              })
            }),
            h(
              "div",
              null,
              h("strong", null, row.name),
              row.name !== row.id && h("code", null, row.id),
              allow && row.completeObserved && h(
                "div",
                { className: "dshpp-scope-muted" },
                t("scope.exclusive")
              )
            ),
            row.isDefault && h("span", { className: "dshpp-chip" }, t("scope.default")),
            row.broken && h("span", { className: "dshpp-scope-muted" }, row.broken)
          );
        }),
        !matches.length && h(
          "p",
          { className: "dshpp-empty" },
          query ? t("scope.noMatch") : t("scope.empty")
        )
      ),
      showList && !selected.length && h(
        "p",
        { className: "dshpp-scope-muted" },
        allow ? t("scope.noneAllowed") : t("scope.noneExcluded")
      )
    )
  );
}

// src/components/inject-settings.js
var LAYERS = ["main", "boost", "protocol"];
function parseList(text) {
  return String(text || "").split(/[\n,\uFF0C]/).map((s) => s.trim()).filter(Boolean);
}
function listText(list) {
  return Array.isArray(list) ? list.join(", ") : "";
}
function applyConfig(cfg, setters) {
  const sessions = listText(cfg.excludeSessions);
  setters.setEnabled(cfg.enabled !== false);
  setters.setSessionsText(sessions);
  setters.setRoutes({
    excludeProviders: listText(cfg.excludeProviders),
    excludeModels: listText(cfg.excludeModels)
  });
  setters.setLayered(!!cfg.layers);
  setters.setLayers(
    cfg.layers ? {
      main: cfg.layers.main !== false,
      boost: cfg.layers.boost !== false,
      protocol: cfg.layers.protocol !== false
    } : { main: true, boost: true, protocol: true }
  );
  setters.lastSavedSessions.current = sessions;
}
function InjectSettings() {
  const t = useT();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ kind: "idle", text: "" });
  const [enabled, setEnabled] = useState(false);
  const [sessionsText, setSessionsText] = useState("");
  const [routes, setRoutes] = useState({});
  const [layers, setLayers] = useState({
    main: true,
    boost: true,
    protocol: true
  });
  const [layered, setLayered] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const lastSavedSessions = useRef("");
  const revision = useRef();
  const setters = {
    setEnabled,
    setSessionsText,
    setRoutes,
    setLayers,
    setLayered,
    lastSavedSessions
  };
  useEffect(() => {
    let active = true;
    setNotice({ kind: "idle", text: "" });
    apiJson("/dsh-purge/inject-config").then((d) => {
      if (!active) return;
      applyConfig(verifiedConfig(d), setters);
      setReady(true);
    }).catch((e) => {
      if (!active) return;
      setNotice({
        kind: "error",
        text: t("inject.readError", { error: e.message || String(e) })
      });
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  function verifiedConfig(result) {
    if (result?.ok !== true || typeof result.config?.enabled !== "boolean")
      throw new Error(result?.error || t("inject.invalid"));
    revision.current = result.config.revision;
    return result.config;
  }
  async function save(patch) {
    setBusy(true);
    setNotice({ kind: "idle", text: "" });
    try {
      const d = await apiJson("/dsh-purge/inject-config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...patch, expectedRevision: revision.current })
      });
      const confirmed = verifiedConfig(d);
      for (const field of ["excludeProviders", "excludeModels"]) {
        if (patch[field] && listText(confirmed[field]) !== listText([...new Set(patch[field])]))
          throw new Error(t("inject.invalid"));
      }
      applyConfig(confirmed, setters);
      setNotice({ kind: "ok", text: t("inject.saved") });
    } catch (e) {
      const msg = String(e && e.message ? e.message : e);
      const hint = /configEditor service unavailable/i.test(msg) ? " " + t("inject.noHost") : "";
      setReady(false);
      setNotice({ kind: "error", text: msg + hint });
    } finally {
      setBusy(false);
    }
  }
  if (!ready)
    return h(
      "section",
      { className: "dshpp-composer-settings" },
      h("h3", null, t("inject.title")),
      notice.kind === "error" ? h(
        "div",
        { role: "alert" },
        noticeNode(notice),
        h(
          "button",
          {
            type: "button",
            className: "dshpp-btn dshpp-btn-ghost",
            onClick: () => {
              setNotice({ kind: "idle", text: "" });
              setAttempt((n) => n + 1);
            }
          },
          t("inject.retry")
        )
      ) : h("p", { role: "status" }, t("inject.loading"))
    );
  const disabled = busy;
  return h(
    "section",
    { className: "dshpp-composer-settings" },
    h("h3", null, t("inject.title")),
    h("p", { style: { opacity: 0.8, margin: "0 0 10px" } }, t("inject.desc")),
    h(
      "label",
      { className: "dshpp-setting-row" },
      t("inject.enabled"),
      h("input", {
        type: "checkbox",
        role: "switch",
        checked: enabled,
        disabled,
        onChange: (e) => save({ enabled: e.target.checked })
      })
    ),
    notice.text ? noticeNode(notice) : null,
    !enabled ? h("p", { className: "dshpp-note" }, t("inject.off")) : null,
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.layers")),
    h(
      "p",
      { style: { opacity: 0.75, margin: "0 0 8px", fontSize: "0.9em" } },
      layered ? t("inject.layersHint") : t("inject.layersUnset")
    ),
    ...LAYERS.map(
      (layer) => h(
        "label",
        { className: "dshpp-setting-row", key: layer },
        t("inject.layer." + layer),
        h("input", {
          type: "checkbox",
          role: "switch",
          checked: layers[layer],
          disabled,
          onChange: (e) => save({ layers: { [layer]: e.target.checked } })
        })
      )
    ),
    h("p", { className: "dshpp-hint" }, t("page.selectScope")),
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.sessions")),
    h(
      "p",
      { style: { opacity: 0.75, margin: "0 0 6px", fontSize: "0.9em" } },
      t("inject.sessionsHint")
    ),
    h("textarea", {
      className: "dshpp-textarea",
      rows: 2,
      value: sessionsText,
      disabled,
      placeholder: t("inject.sessionsPlaceholder"),
      onChange: (e) => setSessionsText(e.target.value),
      onBlur: () => {
        const next = parseList(sessionsText);
        if (listText(next) !== lastSavedSessions.current)
          save({ excludeSessions: next });
      }
    }),
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.routes")),
    h("p", { className: "dshpp-hint" }, t("inject.routesHint")),
    ...Object.entries(routes).map(
      ([field, value]) => h(
        "label",
        { key: field },
        t("inject." + field),
        h("textarea", {
          key: JSON.stringify([field, value]),
          rows: 2,
          className: "dshpp-textarea",
          disabled,
          defaultValue: value,
          onBlur: (event) => {
            const next = parseList(event.target.value);
            if (listText(next) !== value) save({ [field]: next });
          }
        })
      )
    )
  );
}

// src/shared/apply-result.js
function incompleteApplyDetail(result, t) {
  const parts = Array.isArray(result.resume_errors) ? [...result.resume_errors] : [];
  if (result.failed > 0) {
    const ids = (Array.isArray(result.failed_items) ? result.failed_items : []).map((item) => item?.id).filter((id) => id != null).join(",");
    parts.push(
      t("restart.incomplete.patches", {
        failed: String(result.failed),
        ids: ids || "?"
      })
    );
  }
  const liangshen = result.cmd_flash?.liangshenDetails;
  if (liangshen?.ok === false && Array.isArray(liangshen.files)) {
    for (const row of liangshen.files) {
      if (row.error)
        parts.push(
          ["Liangshen prompt filter", row.file, row.error].join(" \xB7 ")
        );
    }
  } else if (result.cmd_flash?.ok === false)
    parts.push(
      t("restart.incomplete.flash", {
        entry: String(result.cmd_flash.entry || "unknown")
      })
    );
  if (result.host_written === false) parts.push(t("restart.incomplete.host"));
  if (result.hook_restore_failed === true)
    parts.push(t("restart.incomplete.restore"));
  if (result.cli_repair?.ok === false && result.cli_repair.notApplicable !== true)
    parts.push(
      t("restart.incomplete.runtime"),
      ...runtimeRepairDetails(result.cli_repair)
    );
  return parts.length ? parts.join("; ") : t("restart.incomplete.unknown");
}
function restoreFailure(result, t) {
  if (result?.error) return result.error;
  const failures = Array.isArray(result?.failed) ? [...result.failed] : [];
  function inspect(value, path2) {
    if (typeof value === "string" && /^(?:error(?:_\w+)?|\w+_failed|external_bak_stale|kept_in_bin_bak)(?:$|:)/i.test(
      value
    ))
      failures.push(path2 + " \xB7 " + value);
    if (!value || typeof value !== "object") return;
    if (value.error || value.ok === false)
      failures.push(path2 + " \xB7 " + (value.error || "failed"));
    for (const [key, item] of Object.entries(value))
      inspect(item, path2 + "/" + key);
  }
  inspect(result?.shim, "shim");
  if (result?.ok !== true || result.complete === false || result.errors > 0 || failures.length)
    return t("revert.failed", {
      detail: failures.join("\n") || String(result?.errors || "?")
    });
  return "";
}

// src/state/session-context.js
var import_react9 = require("react");
var host = null;
var listeners = /* @__PURE__ */ new Set();
function notify() {
  for (const listener of listeners) listener();
}
function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function bindSessionContext(ctx) {
  host = ctx;
  const dispose = [ctx.uiWorkspace?.selection, ctx.sessions?.list].filter((store) => typeof store?.subscribe === "function").map((store) => store.subscribe(notify));
  notify();
  return () => {
    for (const fn of dispose) if (typeof fn === "function") fn();
    if (host === ctx) {
      host = null;
      notify();
    }
  };
}
function readSessionCwd(sess) {
  if (!sess || typeof sess !== "object") return "";
  try {
    const pv = sess.projectionValues;
    if (pv && typeof pv.cwd === "string" && pv.cwd.trim()) return pv.cwd.trim();
  } catch {
  }
  try {
    if (typeof sess.cwd === "string" && sess.cwd.trim()) return sess.cwd.trim();
  } catch {
  }
  try {
    const header = sess.header;
    if (header && typeof header.cwd === "string" && header.cwd.trim())
      return header.cwd.trim();
  } catch {
  }
  return "";
}
function clientCurrentCwd() {
  if (!host?.sessions) return "";
  const sessions = host.sessions;
  const selection = host.uiWorkspace?.selection?.getSnapshot?.();
  const list = sessions.list?.getSnapshot?.();
  const id = selection?.sessionId || list?.current;
  if (!id) return "";
  const fromList = readSessionCwd(list?.byId?.[id]);
  if (fromList) return fromList;
  try {
    const scope = sessions.scope?.(id);
    const face = sessions.sessionOf?.(scope);
    return readSessionCwd(face?.getSnapshot?.() ?? face);
  } catch {
    return "";
  }
}
function useCurrentCwd() {
  return (0, import_react9.useSyncExternalStore)(subscribe, clientCurrentCwd, () => "");
}
function currentSessionId() {
  const selection = host?.uiWorkspace?.selection;
  const id = selection?.getSnapshot ? selection.getSnapshot()?.sessionId : host?.sessions?.list?.getSnapshot?.()?.current;
  return typeof id === "string" ? id : "";
}
function useCurrentSessionId() {
  return (0, import_react9.useSyncExternalStore)(subscribe, currentSessionId, () => "");
}

// src/components/compaction-guard.js
var modeListeners = /* @__PURE__ */ new Set();
function guardFailureLabel(value) {
  if (value === "content_filter") return "Provider content_filter";
  if (value === "CONTENT_REFUSED") return "CONTENT_REFUSED";
  return translate("compact.unknown");
}
function formatGuardDuration(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "0.0 s";
  if (n < 6e4) return (n / 1e3).toFixed(1) + " s";
  const minutes = Math.floor(n / 6e4);
  const seconds = Math.round(n % 6e4 / 1e3);
  return translate("compact.duration", { minutes, seconds });
}
function structureText(record) {
  const structure = record?.structure_summary || {};
  const roles = structure.messages_by_role || {};
  return translate("compact.structure", {
    steps: structure.steps_started ?? 0,
    user: roles.user ?? 0,
    assistant: roles.assistant ?? 0,
    tool: roles.tool ?? 0,
    completed: structure.tool_calls_completed ?? 0,
    pending: structure.pending_tool_calls ?? 0
  });
}
function useGuardStatus(pollMs = 0, sessionId = "") {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const request = useRef(0);
  const load = useCallback(() => {
    const id = ++request.current;
    const init = sessionId ? { headers: { "X-Purge-Session": encodeURIComponent(sessionId) } } : void 0;
    return apiJson("/dsh-purge/compaction-guard", init).then((result) => {
      if (mounted.current && id === request.current) {
        setData(result);
        setError("");
      }
      return result;
    }).catch((e) => {
      if (mounted.current && id === request.current) {
        setData(null);
        setError(String(e && e.message || e));
      }
      return null;
    });
  }, [sessionId]);
  useEffect(() => {
    mounted.current = true;
    load();
    if (sessionId) modeListeners.add(load);
    return () => {
      mounted.current = false;
      modeListeners.delete(load);
    };
  }, [load, sessionId]);
  const enabled = data?.mode === "fallback" || data?.mode === "observe";
  useEffect(() => {
    if (!pollMs || !enabled) return;
    const timer = setInterval(load, pollMs);
    return () => clearInterval(timer);
  }, [load, pollMs, enabled]);
  return { data, setData, error, reload: load };
}
function guardPost(body) {
  return apiJson("/dsh-purge/compaction-guard", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}
function CompactionGuardNotice() {
  const sessionId = useCurrentSessionId();
  return sessionId ? h(SessionNotice, { key: sessionId, sessionId }) : null;
}
function SessionNotice({ sessionId }) {
  const { data } = useGuardStatus(6e3, sessionId);
  const [muted, setMuted] = useState(false);
  const nearLimit = data?.pressure && data.pressure.used >= data.pressure.limit * 0.9;
  useEffect(() => {
    if (!nearLimit) setMuted(false);
  }, [nearLimit]);
  if (!muted && nearLimit && data?.mode === "fallback")
    return h(
      "div",
      { className: "dshpp-cg-notice", role: "status" },
      h(
        "div",
        { className: "dshpp-cg-card" },
        pressureText(data.pressure),
        " ",
        h(
          Btn,
          { tiny: true, onClick: () => setMuted(true) },
          translate("compact.collapse")
        )
      )
    );
  return null;
}
function pressureText(pressure) {
  if (!pressure) return "";
  const { used, limit } = pressure;
  return translate("compact.estimate", {
    percent: Math.floor(used * 100 / limit),
    left: Math.max(0, limit - used).toLocaleString(),
    limit: limit.toLocaleString()
  });
}
function ActiveSessionInfo({ sessionId }) {
  const { data, error } = useGuardStatus(6e3, sessionId);
  if (!data && !error) return null;
  const explanation = {
    committed: translate("compact.committed"),
    pending: translate("compact.pending"),
    empty: translate("compact.empty"),
    failed: translate("compact.failed")
  }[data?.localResult];
  return h(
    "p",
    { className: "dshpp-cg-note", role: "status" },
    diagnosticText(error) || pressureText(data?.pressure) || translate("compact.noEstimate"),
    data?.mode === "fallback" && !data.fallbackAvailable && data.presetSupport === false ? translate("compact.native") : null,
    explanation
  );
}
function CompactionGuardSection({ active, children }) {
  const sessionId = useCurrentSessionId();
  const { data, setData, error, reload } = useGuardStatus();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const mode = data?.mode;
  const fallback = mode === "fallback";
  const observe = mode === "observe";
  const save = async (body) => {
    if (busy) return;
    setBusy(true);
    setFailure("");
    try {
      const result = await guardPost(body);
      if (body.op === "mode") {
        if (result?.mode !== body.value) throw Error(translate("compact.unconfirmed"));
        setData(result);
        for (const load of modeListeners) load();
      } else await reload();
    } catch (e) {
      setFailure(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  };
  return h(
    "div",
    { className: "dshpp-cg-section" },
    data && h(Switch, {
      on: fallback,
      busy,
      label: translate("compact.fallback"),
      hintTitle: translate("compact.context"),
      hint: translate("compact.hint"),
      desc: fallback ? data.fallbackAvailable || data.fallbackPerPreset ? translate("compact.detail") : translate("compact.unavailable") : translate("compact.default"),
      chip: fallback ? translate("compact.on") : observe ? translate("compact.recording") : translate("compact.off"),
      onToggle: () => save({ op: "mode", value: fallback ? "off" : "fallback" })
    }),
    (error || failure || data?.warning) && h(
      "p",
      { role: "alert", className: "dshpp-cg-error" },
      diagnosticText(failure || error || data.warning),
      " ",
      h(
        Btn,
        {
          tiny: true,
          disabled: busy,
          onClick: () => {
            setFailure("");
            reload();
          }
        },
        translate("compact.refresh")
      )
    ),
    active && sessionId && (fallback || observe) && h(ActiveSessionInfo, { key: sessionId + mode, sessionId }),
    h(
      "details",
      null,
      h("summary", null, translate("compact.advanced")),
      data && h(
        "div",
        { className: "dshpp-cg-diagnostics" },
        h(
          "label",
          null,
          h("input", {
            type: "checkbox",
            checked: observe,
            disabled: busy,
            onChange: () => save({ op: "mode", value: observe ? "off" : "observe" })
          }),
          translate("compact.observe")
        ),
        h("p", { className: "dshpp-cg-note" }, translate("compact.privacy")),
        observe && h(
          Btn,
          { tiny: true, disabled: busy, onClick: reload },
          translate("compact.refreshLog")
        ),
        observe && !data.warning && !data.sessions?.length && h("p", null, translate("compact.emptyLog")),
        observe && data.sessions?.map(
          (row) => h(
            "div",
            { className: "dshpp-cg-row", key: row.key },
            h(
              "strong",
              null,
              guardFailureLabel(row.failure_class),
              translate("compact.failures", { n: row.failed_compactions }),
              formatGuardDuration(row.failed_duration_ms)
            ),
            h("p", { className: "dshpp-cg-note" }, structureText(row)),
            h(
              Btn,
              {
                tiny: true,
                disabled: busy,
                onClick: () => save({ op: "reset", key: row.key })
              },
              translate("compact.clear")
            )
          )
        )
      ),
      children
    )
  );
}

// src/components/advanced.js
function HooksDenySection({ onSaved }) {
  const t = useT();
  const [cfg, setCfg] = useState(null);
  const [notice, setNotice] = useState({ kind: "idle", text: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    apiJson("/dsh-purge/hooks-deny").then((d) => {
      if (d && d.ok) setCfg({ hooksDenyBypass: d.hooksDenyBypass !== false });
    }).catch(() => {
    });
  }, []);
  const save = (hooksDenyBypass) => {
    if (!cfg || busy) return;
    setCfg({ hooksDenyBypass });
    setBusy(true);
    apiJson("/dsh-purge/hooks-deny", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hooksDenyBypass })
    }).then((d) => {
      if (d && d.ok) {
        setCfg({ hooksDenyBypass: d.hooksDenyBypass === true });
        setNotice({ kind: "ok", text: t("saved.hooksDeny") });
        if (typeof onSaved === "function") onSaved();
      } else {
        setNotice({
          kind: "error",
          text: t("err.save", { error: d && d.error || "" })
        });
      }
    }).catch(
      (e) => setNotice({ kind: "error", text: t("err.save", { error: e.message }) })
    ).finally(() => setBusy(false));
  };
  if (!cfg) return null;
  return h(
    "div",
    { className: "dshpp-cr", style: { marginTop: 12 } },
    h(
      "div",
      { className: "dshpp-sub" },
      h("h4", null, t("hooksDeny.title")),
      noticeNode(notice)
    ),
    h(
      "p",
      {
        className: "dshpp-hint",
        style: { margin: "0 0 4px", color: "var(--dshpp-mute)", fontSize: 12 }
      },
      t("hooksDeny.hint")
    ),
    h(
      "div",
      { className: "dshpp-cr-row" },
      h(
        "label",
        null,
        h("input", {
          type: "checkbox",
          checked: cfg.hooksDenyBypass === true,
          disabled: busy,
          onChange: (e) => save(e.target.checked)
        }),
        t("hooksDeny.bypass")
      )
    )
  );
}

// src/components/restart.js
var rd2 = __toESM(require("react-dom"), 1);
function RestartAsk(props) {
  const node = h(
    "div",
    {
      className: "dshpp-restart-mask",
      "data-theme": props.theme === "dusk" ? "dusk" : "white",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "dshpp-restart-title",
      onClick: (e) => {
        if (e.target === e.currentTarget && props.onLater) props.onLater();
      }
    },
    h(
      "div",
      { className: "dshpp-restart-card" },
      h("h4", { id: "dshpp-restart-title" }, props.t("restart.ask.title")),
      h("p", null, props.t("restart.ask.body")),
      h(
        "div",
        { className: "dshpp-modal-ops" },
        h(Btn, { onClick: props.onLater }, props.t("restart.notNow")),
        h(
          Btn,
          { kind: "primary", onClick: props.onRestart },
          props.t("restart.now")
        )
      )
    )
  );
  try {
    if (rd2 && typeof rd2.createPortal === "function" && typeof document !== "undefined" && document.body) {
      return rd2.createPortal(node, document.body);
    }
  } catch {
  }
  return node;
}
function reopenAfterRestart() {
  window.location.reload();
}
function waitForRestart(setNotice, setBusy, t) {
  const started = Date.now();
  let sawDown = false;
  const ping = () => {
    fetch(apiUrl("/dsh-purge/status"), {
      cache: "no-store",
      credentials: "same-origin"
    }).then((r) => r.ok ? r.json() : Promise.reject()).then((d) => {
      if (!sawDown) {
        retry();
        return;
      }
      if (d && d.ok && d.ready !== false) reopenAfterRestart();
      else retry();
    }).catch(() => {
      sawDown = true;
      retry();
    });
  };
  const retry = () => {
    if (Date.now() - started > 9e4) {
      setNotice({ kind: "error", text: t("restart.timeout") });
      setBusy(false);
      return;
    }
    setTimeout(ping, 500);
  };
  setTimeout(ping, 800);
}
var restartOnce = false;
function restartDsh(setNotice, setBusy, t, surface, refreshStatus) {
  if (restartOnce) return;
  const surf = surface || clientGuessSurface() || "desktop";
  const desktop = surf === "desktop" || clientGuessSurface() === "desktop";
  restartOnce = true;
  setBusy(true);
  setNotice({ kind: "ok", text: hostText(t, "restarting", surf) });
  const stop = (error) => {
    restartOnce = false;
    setNotice({
      kind: "error",
      text: error ? t("restart.fail", { error }) : t("restart.notStarted")
    });
    setBusy(false);
  };
  let sawDrop = false;
  const watch = setTimeout(() => {
    if (sawDrop) return;
    stop("");
  }, 25e3);
  fetch(apiUrl("/dsh-purge/restart"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}"
  }).then((r) => r.json()).then((d) => {
    if (!d.ok) throw new Error(d.error || "restart failed");
    if (d.manualQuit) {
      clearTimeout(watch);
      restartOnce = false;
      setBusy(false);
      setNotice({
        kind: "ok",
        text: d.note || t("restart.manualQuit"),
        source: "handoff"
      });
      refreshStatus?.();
      return;
    }
    const next = d && d.surface || surf;
    const full = next === "desktop" || d && d.fullApp || desktop;
    if (full && d.already) {
      setNotice({ kind: "ok", text: hostText(t, "restarting", next) });
      return;
    }
    if (full && d.restarting === false) {
      clearTimeout(watch);
      stop(d.error || "not started");
      return;
    }
    setNotice({ kind: "ok", text: hostText(t, "restarting", next) });
    if (full) return;
    clearTimeout(watch);
    restartOnce = false;
    waitForRestart(setNotice, setBusy, t);
  }).catch((e) => {
    const msg = String(e && e.message || e || "");
    const dropped = /failed to fetch|networkerror|load failed/i.test(msg) || e.name === "TypeError";
    if (dropped && desktop) {
      sawDrop = true;
      clearTimeout(watch);
      return;
    }
    clearTimeout(watch);
    stop(msg || "restart failed");
  });
}
function detectHostTheme() {
  try {
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      if (document.body?.hasAttribute("data-ds-dark-theme") || root?.hasAttribute("data-ds-dark-theme"))
        return "dusk";
      const scheme = (root.style.colorScheme || getComputedStyle(root).colorScheme || getComputedStyle(root).getPropertyValue("color-scheme") || "").toLowerCase();
      if (scheme.includes("dark")) return "dusk";
      if (scheme.includes("light")) return "white";
    }
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      return "dusk";
    }
  } catch {
  }
  return "white";
}

// src/shared/versions.js
function splitListedVersion(raw) {
  const text = String(raw || "").trim().replace(/^v/i, "");
  const cut = text.split("-");
  const core = String(cut[0] || "").split(".").map((n) => parseInt(n, 10) || 0);
  return {
    core: [core[0] || 0, core[1] || 0, core[2] || 0],
    pre: cut.slice(1).join("-")
  };
}
function listedVersionNewer(remote, local) {
  if (!remote || !local || String(remote) === String(local)) return false;
  const a = splitListedVersion(remote);
  const b = splitListedVersion(local);
  for (let i = 0; i < 3; i += 1) {
    if (a.core[i] !== b.core[i]) return a.core[i] > b.core[i];
  }
  if (a.pre && !b.pre) return false;
  if (!a.pre && b.pre) return true;
  return a.pre > b.pre;
}
function listedCeiling(versions, localVer) {
  let best = "";
  const rows = (versions || []).slice();
  const local = String(localVer || "").replace(/^v/i, "");
  if (local && !/(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(local)) {
    rows.push({ channel: "stable", version: local });
  }
  for (const item of rows) {
    if (!item || item.channel === "beta") continue;
    const ver = String(item.version || "").replace(/^v/i, "");
    if (!/^\d+\.\d+\.\d+/.test(ver) || /(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(ver))
      continue;
    if (!best || listedVersionNewer(ver, best)) best = ver;
  }
  return best;
}
function keepListedVersion(item, _ceiling) {
  const ver = String(item && (item.version || item.ref || item.id) || "");
  if (!item) return false;
  if (item.ref === "beta" || item.id === "beta") return true;
  if (item.channel === "beta") return false;
  if (/(?:^|[-._])(beta|rc|pre|preview|test)(?:\d|$|[-._])/i.test(ver))
    return false;
  return true;
}
function preferListed(list, localVer, pin) {
  const pinned = pin ? (list || []).find((item) => item.ref === pin) : null;
  if (pinned) return pinned;
  const ver = String(localVer || "").replace(/^v/i, "");
  const same = (list || []).filter(
    (item) => ver && String(item.version || "").replace(/^v/i, "") === ver
  );
  if (same.length) {
    return same.find((item) => item.current) || same.find((item) => item.latest) || same[0];
  }
  return (list || []).find((item) => item.current) || (list || []).find((item) => item.latest) || (list || [])[0] || null;
}
function versionChoiceLabel(item, tr) {
  const ver = String(item && item.version || "").replace(/^v/i, "");
  const base = ver ? "v" + ver : item && (item.label || item.ref) || "\u2014";
  if (item && item.current) return base + " \xB7 " + tr("update.current");
  if (item && item.latest) return base + " \xB7 " + tr("update.tip");
  return base;
}

// src/components/settings-form.js
var activeHandoffs = [
  "starting",
  "ready",
  "waiting_for_quit",
  "waiting_for_unlock",
  "moving"
];
var stoppedHandoffs = ["expired", "failed", "helper_stopped", "unreadable"];
function PurgifySection({
  page = "status",
  active = true,
  community = false,
  onStatus
} = {}) {
  const t = useT();
  const tRef = useRef(t);
  tRef.current = t;
  const [state, setState] = useState(null);
  const [scannedAt, setScannedAt] = useState(null);
  useEffect(() => {
    if (onStatus) onStatus(state);
  }, [state, onStatus]);
  const [override, setOverride] = useState("");
  const [defaultOverride, setDefaultOverride] = useState("");
  const [overrideLoaded, setOverrideLoaded] = useState(false);
  const [ownServers, setOwnServers] = useState("");
  const [ownLoaded, setOwnLoaded] = useState(false);
  const [ownBusy, setOwnBusy] = useState(false);
  const ownPending = useRef(false);
  const promptPending = useRef(false);
  const ownRef = useRef("");
  ownRef.current = ownServers;
  const [repair, setRepair] = useState(null);
  const [confirmRepair, setConfirmRepair] = useState(false);
  const [pendingAction, setPatchBusy] = useState(false);
  const patchBusy = !!pendingAction;
  const [updateBusy, setUpdateBusy] = useState(false);
  const [canApplyUpdate, setCanApplyUpdate] = useState(false);
  const [updateJob, setUpdateJob] = useState(null);
  const [askRestart, setAskRestart] = useState(false);
  const suppressRestartAsk = useRef(false);
  const [askUninstall, setAskUninstall] = useState(false);
  const [uninstallBusy, setUninstallBusy] = useState(false);
  const [notice, setNotice] = useState({ kind: "idle", text: "" });
  const [updateNotice, setUpdateNotice] = useState({ kind: "idle", text: "" });
  const [updateInfo, setUpdateInfo] = useState(null);
  const [channel, setChannel] = useState("stable");
  const [pick, setPick] = useState({ stable: "", beta: "" });
  const actionTicket = useRef(0);
  const overrideRef = useRef("");
  const defaultOverrideRef = useRef("");
  const promptSeededRef = useRef(false);
  const ownSeededRef = useRef(false);
  const promptAreaRef = useRef(null);
  overrideRef.current = override;
  defaultOverrideRef.current = defaultOverride;
  const readPromptBox = () => {
    const node = promptAreaRef.current;
    const live = node && typeof node.value === "string" ? node.value : overrideRef.current;
    overrideRef.current = live || "";
    return overrideRef.current;
  };
  const syncPicks = (d) => {
    const versions2 = d && d.versions || [];
    const ceiling = listedCeiling(versions2, d && d.localVersion);
    const next = { stable: "", beta: "" };
    for (const id of ["stable", "beta"]) {
      const list = versions2.filter(
        (item) => item.channel === id && keepListedVersion(item, ceiling)
      );
      const hit = preferListed(list, d && d.localVersion, d && d.pin);
      next[id] = hit && hit.ref || "";
    }
    setPick(next);
  };
  const updateErrorText = (tr, e) => {
    const msg = String(e && e.message || e || "");
    if (msg === "timeout" || /aborted|abort|\u8d85\u65f6/i.test(msg))
      return tr("update.timeout");
    if (/\b404\b/.test(msg) || /non-json/.test(msg))
      return tr("update.needRestart");
    return tr("update.fail", { error: msg });
  };
  const applyUpdateInfo = useCallback((d, tr, kind) => {
    if (d.channel) setChannel(d.channel);
    setUpdateInfo((prev) => {
      const versions2 = d.versions && d.versions.length ? d.versions : prev && prev.versions || [];
      return Object.assign({}, prev || {}, d, { versions: versions2 });
    });
    if (d.versions && d.versions.length) syncPicks(d);
    if (kind === "check") setCanApplyUpdate(Boolean(d.hasUpdate) && !d.error);
    else if (kind === "done" || kind === "switched" || kind === "channel")
      setCanApplyUpdate(false);
    const version = d.localVersion || d.localSha || "\u2014";
    const remote = d.remoteVersion || d.remoteSha || "\u2014";
    let text = tr("update.latest", { version });
    if (d.hasUpdate) text = tr("update.available", { remote, local: version });
    if (d.pinned && d.hasUpdate)
      text = tr("update.pinned", { version, remote });
    if (kind === "switched" || kind === "channel")
      text = tr("update.switched", {
        version: d.localVersion || d.remoteVersion || "\u2014"
      });
    if (kind === "done")
      text = tr("update.done", {
        version: d.localVersion || d.remoteVersion || "\u2014"
      });
    if (d.error) text = d.error;
    setUpdateNotice({ kind: d.ok === false || d.error ? "error" : "ok", text });
  }, []);
  const checkUpdate = useCallback(
    (id) => {
      setUpdateBusy(true);
      setUpdateJob({ id: id || "", kind: "check" });
      const tr = tRef.current;
      setUpdateNotice({ kind: "ok", text: tr("update.checking") });
      apiJson("/dsh-purge/update").then((d) => {
        if (!d || !d.ok && !d.channel)
          throw new Error(d && d.error || "check failed");
        applyUpdateInfo(d, tr, "check");
      }).catch(
        (e) => setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) })
      ).finally(() => {
        setUpdateBusy(false);
        setUpdateJob(null);
      });
    },
    [applyUpdateInfo]
  );
  const postUpdate = useCallback(
    (body, kind, id) => {
      setUpdateBusy(true);
      setUpdateJob({ id: id || "", kind });
      const tr = tRef.current;
      setUpdateNotice({
        kind: "ok",
        text: kind === "switched" || kind === "channel" ? tr("update.switching") : tr("update.applying")
      });
      return apiJson("/dsh-purge/update", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body || {})
      }).then((d) => {
        if (!d || d.ok === false && d.error)
          throw new Error(d && d.error || "update failed");
        applyUpdateInfo(d, tr, kind);
        if (d.needsFullQuit) {
          suppressRestartAsk.current = false;
          setAskRestart(true);
          setUpdateNotice({ kind: "ok", text: tr("restart.official.body") });
          return d;
        }
        if (d.restartAfter) {
          setUpdateNotice({ kind: "ok", text: tr("update.restarting") });
          return d;
        }
        if (d.applied && d.reloadClient !== false) {
          setUpdateNotice({ kind: "ok", text: tr("update.reloading") });
          setTimeout(() => {
            try {
              window.location.reload();
            } catch {
            }
          }, 280);
        } else if (d.needRestart) {
          setAskRestart(true);
        }
        return d;
      }).catch((e) => {
        setUpdateNotice({ kind: "error", text: updateErrorText(tr, e) });
        throw e;
      }).finally(() => {
        setUpdateBusy(false);
        setUpdateJob(null);
      });
    },
    [applyUpdateInfo]
  );
  const doUpdate = useCallback(
    (id) => {
      const lane = id === "beta" ? "beta" : "stable";
      postUpdate(
        {
          op: "apply",
          ref: lane === "beta" ? "beta" : "master",
          channel: lane
        },
        "done",
        id
      ).catch(() => {
      });
    },
    [postUpdate]
  );
  const changeChannel = useCallback(
    (next) => {
      if (!next) return;
      const tr = tRef.current;
      if (!window.confirm(
        tr("update.confirmChannel", { version: tr("channel." + next) })
      ))
        return;
      const prevChannel = channel;
      const prevInfo = updateInfo;
      setChannel(next);
      setUpdateInfo((cur) => Object.assign({}, cur || {}, { channel: next }));
      postUpdate({ op: "channel", channel: next }, "channel", next).catch(
        () => {
          setChannel(prevChannel);
          setUpdateInfo(prevInfo);
        }
      );
    },
    [channel, postUpdate, updateInfo]
  );
  const switchSelected = useCallback(
    (id) => {
      const tr = tRef.current;
      const ref = pick[id];
      const versions2 = (updateInfo && updateInfo.versions || []).filter(
        (item) => item.channel === id
      );
      const hit = versions2.find((item) => item.ref === ref);
      const label = hit && (hit.label || hit.version) || ref;
      if (!ref) return;
      if (!window.confirm(tr("update.confirmSwitch", { version: label })))
        return;
      const prevChannel = channel;
      const prevInfo = updateInfo;
      if (hit && hit.channel) {
        setChannel(hit.channel);
        setUpdateInfo(
          (cur) => Object.assign({}, cur || {}, { channel: hit.channel })
        );
      }
      postUpdate({ op: "switch", ref }, "switched", id).catch(() => {
        setChannel(prevChannel);
        setUpdateInfo(prevInfo);
      });
    },
    [channel, pick, postUpdate, updateInfo]
  );
  const generation = useRef(0);
  const refreshStatus = useCallback((poll = false) => {
    const ticket = ++generation.current;
    const tr = tRef.current;
    const request = apiJson("/dsh-purge/status").then((d) => {
      if (ticket !== generation.current) return;
      if (d && d.ok) {
        setState(d);
        setRepair(d.runtime_repair || null);
        if (poll !== true) setConfirmRepair(false);
        try {
          setScannedAt(
            (/* @__PURE__ */ new Date()).toLocaleTimeString("zh-CN", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false
            })
          );
        } catch {
        }
        setNotice(
          (previous) => previous?.source === "status" || previous?.source === "handoff" ? { kind: "idle", text: "" } : previous
        );
        if (d.channel) setChannel(d.channel);
        if (d.update && d.update.ok && !d.update.error)
          setUpdateInfo(d.update);
        const nextPhase = d.asar_handoff?.phase;
        if (activeHandoffs.includes(nextPhase) || stoppedHandoffs.includes(nextPhase)) {
          setAskRestart(false);
        } else if (d.boot_full_quit && !d.paused && !d.runtime_only && !d.resume_restart_required && !suppressRestartAsk.current)
          setAskRestart(true);
      } else {
        setState(unavailableStatus(d?.error || "bad response"));
        setNotice({
          kind: "error",
          source: "status",
          text: tr("err.status", { error: d && d.error || "bad response" })
        });
      }
    }).catch((e) => {
      if (ticket !== generation.current) return;
      setState(unavailableStatus(e));
      setNotice({
        kind: "error",
        source: "status",
        text: tr("err.status", { error: e.message })
      });
    });
    if (poll === true) return request;
  }, []);
  useEffect(() => {
    if (active) refreshStatus();
    if (active && page === "status")
      globalThis.window?.addEventListener?.(
        "purge-preset-saved",
        refreshStatus
      );
    return () => {
      globalThis.window?.removeEventListener?.(
        "purge-preset-saved",
        refreshStatus
      );
      generation.current++;
    };
  }, [active, refreshStatus, page]);
  const repairBusy = !!repair?.running;
  useEffect(() => {
    if (!repairBusy || !active) return;
    let stopped = false;
    let timer;
    const poll = async () => {
      try {
        const { job } = await apiJson("/dsh-purge/runtime-repair");
        if (stopped) return;
        setRepair(job);
        if (!job?.running) refreshStatus();
        else timer = setTimeout(poll, 1500);
      } catch (error) {
        if (!stopped) {
          setRepair({ error: error.message });
          refreshStatus();
        }
      }
    };
    timer = setTimeout(poll, 1500);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [active, repairBusy, refreshStatus]);
  const beginRepair = async () => {
    setConfirmRepair(false);
    setNotice({ kind: "idle", text: "" });
    generation.current++;
    setPatchBusy(true);
    try {
      const data = await apiJson("/dsh-purge/runtime-repair", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-purge-repair": "confirm"
        },
        body: JSON.stringify({ version: state.runtime_issue.version })
      });
      setRepair(data.job);
    } catch (error) {
      setNotice({ kind: "error", text: error.message });
      refreshStatus();
    } finally {
      setPatchBusy(false);
    }
  };
  const phase = state?.asar_handoff?.phase;
  useEffect(() => {
    if (page !== "status" || !active || patchBusy || repairBusy) return;
    const stopped = stoppedHandoffs.includes(phase);
    if (!stopped && !activeHandoffs.includes(phase)) return;
    let polling = false;
    const timer = setInterval(
      async () => {
        if (polling || globalThis.document?.hidden) return;
        polling = true;
        try {
          await refreshStatus(true);
        } finally {
          polling = false;
        }
      },
      stopped ? 15e3 : 2e3
    );
    return () => clearInterval(timer);
  }, [page, active, phase, patchBusy, repairBusy, refreshStatus]);
  const settingsRequested = useRef(false);
  const readSettings = !community || page !== "status" || state?.ok === true && !state.paused && !state.resume_restart_required;
  useEffect(() => {
    if (!readSettings || settingsRequested.current) return;
    settingsRequested.current = true;
    const tr = tRef.current;
    apiJson("/dsh-purge/update").then((d) => {
      if (!d) return;
      if (d.channel) setChannel(d.channel);
      setUpdateInfo(d);
      syncPicks(d);
    }).catch(() => {
    });
    apiJson("/dsh-purge/override").then((d) => {
      if (d && d.ok) {
        const packed = typeof d.defaultContent === "string" ? d.defaultContent : "";
        const shown = typeof d.content === "string" ? d.content : packed;
        if (packed) setDefaultOverride(packed);
        if (!promptSeededRef.current) {
          promptSeededRef.current = true;
          setOverride(shown || packed);
        }
        setOverrideLoaded(true);
      } else
        setNotice({
          kind: "error",
          text: tr("err.override", { error: d && d.error || "" })
        });
    }).catch(
      (e) => setNotice({
        kind: "error",
        text: tr("err.override", { error: e.message })
      })
    );
    apiJson("/dsh-purge/own-servers").then((d) => {
      if (d && d.ok) {
        if (!ownSeededRef.current) {
          ownSeededRef.current = true;
          setOwnServers(typeof d.content === "string" ? d.content : "");
        }
        setOwnLoaded(true);
      }
    }).catch(() => {
    });
  }, [readSettings]);
  const rejectNeedPrompt = useCallback((tr) => {
    setAskRestart(false);
    setNotice({ kind: "error", text: tr("need.prompt") });
    setTimeout(() => window.alert(tr("need.prompt")), 0);
  }, []);
  const doAction = useCallback(
    (action, actionKey) => {
      const tr = tRef.current;
      const label = tr(actionKey);
      const ticket = ++actionTicket.current;
      const run = () => {
        setPatchBusy(action);
        setAskRestart(false);
        setNotice({ kind: "idle", text: "" });
        const resume = action === "apply" && state?.paused;
        const applyContent = action === "apply" && !resume ? readPromptBox() : "";
        generation.current++;
        apiJson("/dsh-purge/" + action, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(
            resume ? { resume: true } : action === "apply" ? { content: applyContent } : {}
          )
        }).then((d) => {
          if (ticket !== actionTicket.current) return;
          if (!resume && responseNeedsPrompt(d)) {
            rejectNeedPrompt(tr);
            return;
          }
          if (action !== "apply") {
            const failure = restoreFailure(d, tr);
            if (failure) throw Error(failure);
            setNotice({
              kind: "ok",
              text: tr(
                action === "pause" ? "pause.requested" : "revert.done"
              ),
              source: action
            });
            refreshStatus();
            return;
          }
          if (!d.ok) {
            if (resume) refreshStatus();
            setNotice({
              kind: "error",
              text: tr("err.action", {
                action: label,
                error: [
                  d.error || "",
                  ...runtimeRepairDetails(d.cli_repair)
                ].join("\n")
              })
            });
            return;
          }
          if (action === "apply") {
            if (typeof d.defaultContent === "string")
              setDefaultOverride(d.defaultContent);
            if (typeof d.override_content === "string") {
              setOverride(d.override_content);
              setOverrideLoaded(true);
            }
          }
          if (action === "apply" && d.complete === false) {
            setNotice({
              kind: "error",
              text: tr("restart.incomplete", {
                detail: incompleteApplyDetail(d, tr)
              })
            });
            refreshStatus();
            if (!d.manualQuit && (d.restarting || d.needs_full_quit)) {
              suppressRestartAsk.current = false;
              setAskRestart(true);
            }
            return;
          }
          if (d.resumed && !d.manualQuit) {
            setNotice({
              kind: "ok",
              text: tr("pause.resume"),
              source: "resume"
            });
            refreshStatus();
            return;
          }
          if (action === "apply") {
            if (d.manualQuit) {
              setNotice({
                kind: "ok",
                source: "handoff",
                text: t("panel.switchCheck")
              });
              setAskRestart(false);
              refreshStatus();
              return;
            }
            setNotice({ kind: "ok", text: tr("ok.done") });
            refreshStatus();
            if (d.restarting || d.needs_full_quit) {
              suppressRestartAsk.current = false;
              setAskRestart(true);
            } else {
              setAskRestart(false);
            }
            return;
          }
        }).catch((e) => {
          if (ticket !== actionTicket.current) return;
          if (e.needPrompt) return rejectNeedPrompt(tr);
          if (e.status === 409 || resume || action !== "apply")
            refreshStatus();
          const timedOut = [408, 504].includes(e.status) || /\btime(?:d)?\s*out\b/i.test(e.message);
          const text = e.hostBusy ? tr("action.busy") : timedOut ? tr("action.timeout", { action: label, error: e.message }) : tr("err.action", { action: label, error: e.message });
          setNotice({ kind: "error", text });
        }).finally(() => {
          if (ticket === actionTicket.current) setPatchBusy(false);
        });
      };
      run();
    },
    [refreshStatus, rejectNeedPrompt, state]
  );
  const saveOverride = useCallback(async () => {
    if (promptPending.current) return;
    promptPending.current = true;
    const ticket = ++actionTicket.current;
    const content = readPromptBox();
    setPatchBusy(true);
    setNotice({ kind: "idle", text: "" });
    try {
      if (await bothInjectEmpty(content, defaultOverrideRef.current)) {
        rejectNeedPrompt(t);
        return;
      }
      const d = await apiJson("/dsh-purge/override", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content })
      });
      if (ticket !== actionTicket.current) return;
      if (responseNeedsPrompt(d)) {
        rejectNeedPrompt(t);
        return;
      }
      if (!d || !d.ok) throw new Error(d && d.error || t("panel.saveError"));
      const unchanged = readPromptBox() === content;
      if (unchanged && typeof d.content === "string") {
        overrideRef.current = d.content;
        setOverride(d.content);
      }
      setNotice({
        kind: "ok",
        text: unchanged ? t("saved.override") : t("panel.editsPending")
      });
    } catch (e) {
      if (ticket === actionTicket.current)
        setNotice({ kind: "error", text: t("err.save", { error: e.message }) });
    } finally {
      promptPending.current = false;
      if (ticket === actionTicket.current) setPatchBusy(false);
    }
  }, [t, rejectNeedPrompt]);
  const saveOwnServers = async () => {
    if (ownPending.current || !ownLoaded) return;
    ownPending.current = true;
    setOwnBusy(true);
    const content = ownRef.current;
    try {
      const d = await apiJson("/dsh-purge/own-servers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ content })
      });
      if (!d || !d.ok) throw new Error(d && d.error || t("panel.saveError"));
      const unchanged = ownRef.current === content;
      if (unchanged && typeof d.content === "string") {
        ownRef.current = d.content;
        setOwnServers(d.content);
      }
      setNotice({
        kind: "ok",
        text: !unchanged ? t("panel.editsPending") : d.dropped > 0 ? t("saved.own.dropped", { n: d.dropped }) : t("saved.own")
      });
    } catch (e) {
      setNotice({ kind: "error", text: t("err.save", { error: e.message }) });
    } finally {
      ownPending.current = false;
      setOwnBusy(false);
    }
  };
  const restoreOverride = useCallback(() => {
    if (!defaultOverride) return;
    const tr = t;
    const ticket = ++actionTicket.current;
    overrideRef.current = defaultOverride;
    setOverride(defaultOverride);
    setPatchBusy(true);
    setNotice({ kind: "idle", text: "" });
    apiJson("/dsh-purge/override", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content: defaultOverride })
    }).then((d) => {
      if (ticket !== actionTicket.current) return;
      if (!d || !d.ok) {
        setNotice({
          kind: "error",
          text: tr("err.save", { error: d && d.error || "" })
        });
        return;
      }
      const unchanged = readPromptBox() === defaultOverride;
      if (typeof d.content === "string" && unchanged) {
        overrideRef.current = d.content;
        setOverride(d.content);
      }
      setNotice({
        kind: "ok",
        text: unchanged ? tr("saved.restoreInject") : t("panel.resetPending")
      });
    }).catch((e) => {
      if (ticket !== actionTicket.current) return;
      setNotice({
        kind: "error",
        text: tr("err.save", { error: e.message })
      });
    }).finally(() => {
      if (ticket === actionTicket.current) setPatchBusy(false);
    });
  }, [defaultOverride, t]);
  const waitHostAfterUninstall = useCallback((tr) => {
    const started = Date.now();
    const ping = () => {
      fetch(apiUrl("/"), { cache: "no-store", credentials: "same-origin" }).then((r) => {
        if (r.ok) {
          try {
            window.localStorage.removeItem("dshpp-theme");
            window.localStorage.removeItem("dshpp-theme-mode");
          } catch {
          }
          window.location.reload();
          return;
        }
        retry();
      }).catch(retry);
    };
    const retry = () => {
      if (Date.now() - started > 9e4) {
        setNotice({ kind: "error", text: tr("restart.timeout") });
        setUninstallBusy(false);
        return;
      }
      setTimeout(ping, 500);
    };
    setTimeout(ping, 800);
  }, []);
  const doUninstall = useCallback(() => {
    setUninstallBusy(true);
    setAskUninstall(false);
    setAskRestart(false);
    const tr = tRef.current;
    setNotice({ kind: "ok", text: tr("uninstall.applying") });
    apiJson("/dsh-purge/uninstall", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}"
    }).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "uninstall failed");
      setNotice({
        kind: "ok",
        text: d && d.note || hostText(tr, "uninstall.done", d.surface || hostSurfaceOf(state))
      });
      if ((d && d.surface) === "desktop" || d && d.fullApp || hostSurfaceOf(state) === "desktop")
        return;
      waitHostAfterUninstall(tr);
    }).catch((e) => {
      const msg = String(e && e.message || e || "");
      if (/failed to fetch|networkerror|load failed/i.test(msg)) {
        setNotice({
          kind: "ok",
          text: hostText(tr, "uninstall.done", hostSurfaceOf(state))
        });
        if (hostSurfaceOf(state) === "desktop" || clientGuessSurface() === "desktop")
          return;
        waitHostAfterUninstall(tr);
        return;
      }
      setNotice({
        kind: "error",
        text: tr("uninstall.fail", { error: msg })
      });
      setUninstallBusy(false);
    });
  }, [state, waitHostAfterUninstall]);
  const s = state;
  const scoped = !!s?.runtime_only;
  const paused = s?.paused;
  const limited = paused || s?.resume_restart_required;
  const incomplete = paused && s.pause_phase !== "paused";
  const located = !!(s && s.ai_base);
  const hostSurface = hostSurfaceOf(s);
  const desktopLikely = hostSurface === "desktop" || clientGuessSurface() === "desktop";
  const sealedReady = !located && desktopLikely && !!(s && (s.asar_still_sealed || s.desktop_exe || s.desktop_install));
  const evidence = patchEvidence(s);
  const counts = evidence.kind === "detail" ? patchGroupCounts(evidence.rows) : null;
  const versions = updateInfo && updateInfo.versions || [];
  const channelNow = updateInfo && updateInfo.channel || channel || "stable";
  const localVer = s && s.plugin_version || updateInfo && updateInfo.localVersion || "";
  const renderEdition = (id) => {
    const lane = updateInfo && updateInfo.lanes && updateInfo.lanes[id] || {};
    const ceiling = listedCeiling(
      versions,
      localVer || updateInfo && updateInfo.localVersion
    );
    const list = versions.filter(
      (item) => item.channel === id && keepListedVersion(item, ceiling)
    );
    const selectedRef = pick[id] || "";
    const hit = list.find((item) => item.ref === selectedRef) || preferListed(list, localVer, updateInfo && updateInfo.pin);
    const onLane = channelNow === id;
    const noBeta = id === "beta" && Array.isArray(updateInfo && updateInfo.versions) && !list.length;
    const pickedOther = Boolean(hit && selectedRef && !hit.current);
    const thisJob = updateJob && updateJob.id === id ? updateJob : null;
    let actionLabel = t("btn.checkUpdate");
    let actionKind;
    let actionClick = () => checkUpdate(id);
    let actionDisabled = updateBusy || Boolean(noBeta);
    if (noBeta) {
      actionLabel = t("update.noBeta");
      actionClick = () => {
      };
    } else if (pickedOther) {
      actionLabel = t("update.switch");
      actionKind = "primary";
      actionClick = () => switchSelected(id);
    } else if (!onLane) {
      actionLabel = id === "beta" ? t("channel.useBeta") : t("channel.useStable");
      actionKind = "primary";
      actionClick = () => changeChannel(id);
    } else if (canApplyUpdate && lane.hasUpdate) {
      actionLabel = t("btn.doUpdate");
      actionKind = "primary";
      actionClick = () => doUpdate(id);
    }
    if (thisJob) {
      if (thisJob.kind === "check") actionLabel = t("btn.checkUpdate.busy");
      else if (thisJob.kind === "done") actionLabel = t("btn.doUpdate.busy");
      else actionLabel = t("update.switching");
    }
    return h(
      "div",
      {
        className: "dshpp-edition" + (onLane ? " is-on" : ""),
        "aria-label": t("channel." + id)
      },
      h(
        "span",
        { className: "dshpp-edition-name" },
        t("channel." + id),
        onLane ? h("em", { className: "dshpp-now-mark" }, t("update.current")) : null
      ),
      h(
        "select",
        {
          className: "dshpp-field dshpp-ver",
          value: list.length ? hit && hit.ref || "" : "",
          disabled: updateBusy || !list.length,
          onChange: (e) => setPick(
            (prev) => Object.assign({}, prev, { [id]: e.target.value })
          ),
          "aria-label": t("update.pick")
        },
        list.length ? list.map(
          (item) => h(
            "option",
            {
              key: item.ref + (item.sha || ""),
              value: item.ref
            },
            versionChoiceLabel(item, t)
          )
        ) : h(
          "option",
          { value: "" },
          noBeta ? t("update.noBeta") : t("update.pick")
        )
      ),
      h(
        Btn,
        {
          tiny: true,
          kind: actionKind,
          disabled: actionDisabled,
          onClick: actionClick
        },
        actionLabel
      )
    );
  };
  return h(
    "section",
    { className: "dshpp-panel", "aria-label": t("purge.title") },
    h(
      "div",
      { hidden: page !== "status" },
      // Title row: page name on the left, action group + scan time on the right (per the design; no hero card wrapper)
      h(
        "div",
        { className: "dshpp-status-head" },
        h("h3", { className: "dshpp-status-title" }, t("status.title")),
        h(
          "div",
          { className: "dshpp-status-ops" },
          (!scoped || paused) && h(
            Btn,
            {
              kind: "primary",
              className: "dshpp-btn-apply",
              disabled: repairBusy || !!s?.runtime_issue || patchBusy || uninstallBusy || !!s?.resume_restart_required || !!s?.pause_error || !paused && !overrideLoaded,
              onClick: () => doAction("apply", "action.apply")
            },
            pendingAction === "apply" ? t("btn.apply.busy") : t("btn.apply") + (!limited && counts?.pending ? " " + counts.pending : "")
          ),
          !limited && h(
            Btn,
            {
              kind: "danger",
              disabled: repairBusy || patchBusy || uninstallBusy,
              onClick: () => doAction("revert", "action.revert")
            },
            pendingAction === "revert" ? t("btn.apply.busy") : t("btn.revert")
          ),
          community && typeof s?.paused === "boolean" && (!limited || incomplete) && h(
            Btn,
            {
              disabled: repairBusy || !!patchBusy || uninstallBusy || !!s?.pause_error || s?.ok !== true,
              onClick: () => {
                if (window.confirm(t("pause.confirm")))
                  doAction("pause", "btn.pause");
              }
            },
            pendingAction === "pause" ? t("btn.apply.busy") : t(incomplete ? "pause.retry" : "btn.pause")
          ),
          h(
            Btn,
            {
              kind: "solid-danger",
              disabled: repairBusy || patchBusy || uninstallBusy,
              onClick: () => setAskUninstall(true)
            },
            uninstallBusy ? t("btn.uninstall.busy") : t("btn.uninstall")
          ),
          h(
            "button",
            {
              type: "button",
              className: "dshpp-scan",
              onClick: refreshStatus,
              disabled: repairBusy || patchBusy || uninstallBusy,
              title: t("scan.hint")
            },
            scannedAt ? t("scan.recent", { time: scannedAt }) : t("scan.hint")
          )
        )
      ),
      !located ? h(
        "p",
        { className: "dshpp-status-note" },
        sealedReady ? t("panel.sealed") : t("metric.unlocated")
      ) : null,
      limited && h(
        "p",
        {
          className: "dshpp-status-note",
          role: incomplete ? "alert" : "status"
        },
        s.pause_error || t(
          incomplete ? "pause.incomplete" : s.pause_restart_required ? "pause.requested" : s.resume_restart_required ? "pause.resume" : "pause.stopped"
        )
      ),
      !(limited && ["pause", "resume"].includes(notice.source)) && noticeNode(notice),
      (s?.runtime_issue || repair) && h(
        "section",
        {
          className: "dshpp-fold is-open",
          "aria-live": "polite",
          style: { overflowWrap: "anywhere" }
        },
        repairBusy ? h("p", null, repair.step || t("runtime.busy")) : h(
          "div",
          null,
          repair?.error && h("p", { role: "alert" }, repair.error),
          repair?.result && !s.runtime_issue && h(
            "p",
            null,
            t("runtime.done"),
            repair.result.backup && h(
              "span",
              null,
              " ",
              t("runtime.backup"),
              " ",
              repair.result.backup
            ),
            ...repair.result.warnings || []
          ),
          s?.runtime_issue && h(
            "div",
            null,
            h("p", { role: "alert" }, s.runtime_issue.error),
            h(
              "details",
              null,
              h("summary", null, t("runtime.details")),
              h(
                "p",
                null,
                "DSH ",
                s.runtime_issue.version,
                " \xB7 ",
                s.runtime_issue.code
              ),
              h(
                "code",
                null,
                s.runtime_issue.path,
                s.runtime_issue.target && " \u2192 " + s.runtime_issue.target
              )
            ),
            s.runtime_issue.repairable && (confirmRepair ? h(
              "div",
              null,
              h("p", null, t("runtime.help")),
              h(
                Btn,
                {
                  kind: "primary",
                  onClick: beginRepair,
                  disabled: patchBusy || uninstallBusy
                },
                t("runtime.confirm")
              ),
              h(
                Btn,
                { onClick: () => setConfirmRepair(false) },
                t("runtime.cancel")
              )
            ) : h(
              Btn,
              {
                kind: "primary",
                onClick: () => setConfirmRepair(true),
                disabled: patchBusy || uninstallBusy
              },
              t("runtime.repair")
            )),
            h(
              Btn,
              {
                onClick: refreshStatus,
                disabled: patchBusy || uninstallBusy
              },
              t("runtime.check")
            )
          )
        )
      ),
      !limited && scoped && h(
        "div",
        { className: "dshpp-scope-info", role: "status" },
        h(
          "strong",
          null,
          s.preset_mode === "invalid" ? t("panel.invalidScope") : t("panel.selected", { n: s.preset_count })
        ),
        h(
          "p",
          null,
          s.shared_patch_error || (s.shared_patch_detected ? t("panel.legacy") : s.preset_restart_required ? t("panel.restart") : t("panel.native"))
        ),
        h(
          "p",
          null,
          s.session_log_exclusion ? t("panel.logs") : t("panel.noLogs")
        ),
        s.shell_patches?.length > 0 && h(
          "p",
          null,
          t("panel.shell", {
            patches: s.shell_patches.map((id) => "#" + id).join(t("panel.shellSeparator"))
          })
        )
      ),
      !limited && !scoped && h(PatchHealth, { state: s }),
      readSettings && !scoped && h(PatchGroupSwitches, { state: s, onSaved: refreshStatus }),
      !limited && h(
        "details",
        { className: "dshpp-fold dshpp-patch-details" },
        h(
          "summary",
          { className: "dshpp-fold-t" },
          t("detail.title"),
          h(
            "span",
            { className: "dshpp-fold-n" },
            !s ? t("detail.reading") : s.ok === false ? t("detail.unknown") : s.ai_base ? counts ? `${counts.applied} / ${counts.denom}` : t("evidence." + evidence.kind) : t("detail.unlocated")
          )
        ),
        h(PatchGroups, { state: s })
      ),
      !limited && !scoped && h(PatchApplySteps, null),
      page === "status" && !limited && h(
        CompactionGuardSection,
        { active },
        readSettings && !scoped && h(HooksDenySection, { onSaved: refreshStatus })
      ),
      askUninstall ? h(
        "div",
        {
          className: "dshpp-modal-bg",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": "dshpp-uninstall-title",
          onClick: (e) => {
            if (e.target === e.currentTarget && !uninstallBusy)
              setAskUninstall(false);
          }
        },
        h(
          "div",
          { className: "dshpp-modal" },
          h("h4", { id: "dshpp-uninstall-title" }, t("uninstall.title")),
          h("p", null, t("uninstall.body")),
          h(
            "div",
            { className: "dshpp-modal-ops" },
            h(
              Btn,
              {
                disabled: uninstallBusy,
                onClick: () => setAskUninstall(false)
              },
              t("uninstall.cancel")
            ),
            h(
              Btn,
              {
                kind: "solid-danger",
                disabled: uninstallBusy,
                onClick: doUninstall
              },
              t("uninstall.confirm")
            )
          )
        )
      ) : null,
      !scoped && !limited && h(
        "p",
        {
          className: "dshpp-hint",
          style: {
            margin: "8px 0 0",
            color: "var(--dshpp-mute)",
            fontSize: 12
          }
        },
        t("apply.hint")
      ),
      s?.ok === true && !s.ai_base ? h(
        "p",
        {
          className: "dshpp-hint",
          style: {
            margin: "8px 0 0",
            color: "var(--dshpp-danger, #c44)",
            fontSize: 12
          }
        },
        hostText(t, "warn.noRoot", hostSurface)
      ) : null,
      !limited && s && s.ai_base && s.override_status === "missing" ? h(
        "p",
        {
          className: "dshpp-hint",
          style: {
            margin: "8px 0 0",
            color: "var(--dshpp-mute)",
            fontSize: 12
          }
        },
        t("warn.noInject")
      ) : null,
      askRestart ? h(RestartAsk, {
        t,
        theme: detectHostTheme(),
        onLater: () => {
          suppressRestartAsk.current = true;
          setAskRestart(false);
        },
        onRestart: () => {
          suppressRestartAsk.current = true;
          setAskRestart(false);
          restartDsh(
            setNotice,
            function() {
            },
            t,
            hostSurface,
            refreshStatus
          );
        }
      }) : null
    ),
    h(
      "div",
      { hidden: page !== "prompt" },
      h(
        "div",
        { className: "dshpp-sub" },
        h("h4", null, t("override.title")),
        h(
          "div",
          { className: "dshpp-row", style: { margin: 0 } },
          h(
            Btn,
            {
              kind: "primary",
              tiny: true,
              disabled: patchBusy || !overrideLoaded,
              onClick: saveOverride
            },
            t("btn.saveInject")
          ),
          h(
            Btn,
            {
              tiny: true,
              disabled: patchBusy || !overrideLoaded || !defaultOverride,
              onClick: restoreOverride
            },
            t("btn.restoreInject")
          )
        )
      ),
      h("textarea", {
        className: "dshpp-area",
        ref: promptAreaRef,
        "aria-label": t("panel.content"),
        disabled: !overrideLoaded,
        value: override,
        onChange: (e) => {
          overrideRef.current = e.target.value;
          setOverride(e.target.value);
        },
        spellCheck: false,
        placeholder: ""
      }),
      noticeNode(notice),
      promptBoxEmpty(override) ? h(
        "p",
        {
          className: "dshpp-hint",
          style: {
            margin: "8px 0 0",
            color: "var(--dshpp-danger, #c44)",
            fontSize: 12
          }
        },
        t("need.prompt")
      ) : null
    ),
    h(
      "div",
      { hidden: page !== "more" },
      h(
        "div",
        { className: "dshpp-sub" },
        h("h4", null, t("own.title")),
        h(
          "div",
          { className: "dshpp-row", style: { margin: 0 } },
          h(
            Btn,
            {
              kind: "primary",
              tiny: true,
              disabled: !ownLoaded || ownBusy,
              onClick: saveOwnServers
            },
            t("own.save")
          )
        )
      ),
      h("textarea", {
        className: "dshpp-area",
        "aria-label": t("panel.servers"),
        disabled: !ownLoaded,
        value: ownServers,
        onChange: (e) => {
          ownRef.current = e.target.value;
          setOwnServers(e.target.value);
        },
        spellCheck: false,
        rows: 4,
        style: { minHeight: 96 }
      }),
      h(
        "p",
        {
          className: "dshpp-hint",
          style: {
            margin: "8px 0 0",
            color: "var(--dshpp-mute)",
            fontSize: 12
          }
        },
        t("own.hint")
      ),
      noticeNode(notice)
    )
  );
}

// src/components/rules.js
var TARGETS = ["AGENTS.md", "CLAUDE.md"];
function ruleLabel(r) {
  if (!r) return "";
  if (r.name !== r.id) return r.name + " (" + r.id + ")";
  return r.id;
}
function RulesSection() {
  const t = useT();
  const cwd = useCurrentCwd();
  const statusTicket = useRef(0);
  const tRef = useRef(t);
  tRef.current = t;
  const [st, setSt] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editTarget, setEditTarget] = useState("AGENTS.md");
  const [content, setContent] = useState("");
  const [newId, setNewId] = useState("");
  const [newName, setNewName] = useState("");
  const [newTarget, setNewTarget] = useState("AGENTS.md");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ kind: "idle", text: "" });
  const loadStatus = useCallback(() => {
    const tr = tRef.current;
    const ticket = ++statusTicket.current;
    rulesApi("status", cwd ? { cwd } : void 0).then((d) => {
      if (ticket !== statusTicket.current) return;
      if (d?.ok && Array.isArray(d.rules)) {
        setSt(d);
        setNotice(
          (prior) => prior.source === "load" ? { kind: "idle", text: "" } : prior
        );
      } else {
        setSt({ ok: false, rules: [], active: null });
        setNotice({
          kind: "error",
          source: "load",
          text: tr("err.rules", { error: d && d.error || "bad response" })
        });
      }
    }).catch((e) => {
      if (ticket !== statusTicket.current) return;
      setSt({ ok: false, rules: [], active: null });
      setNotice({
        kind: "error",
        source: "load",
        text: tr("err.rules", { error: e.message })
      });
    });
  }, [cwd]);
  useEffect(() => {
    loadStatus();
    return () => {
      statusTicket.current += 1;
    };
  }, [loadStatus]);
  const doPost = useCallback(
    (action, payload, after) => {
      setBusy(true);
      setNotice({ kind: "idle", text: "" });
      rulesApi(action, payload).then((d) => {
        if (d && d.ok) {
          setNotice({ kind: "ok", text: t("ok.done") });
          if (action === "save" || action === "activate")
            warnNeedPrompt(d, t);
          loadStatus();
          if (after) after();
        } else {
          warnNeedPrompt(d, t);
          setNotice({
            kind: "error",
            text: t("err.action", { error: d && d.error || "" })
          });
        }
      }).catch(
        (e) => setNotice({
          kind: "error",
          text: t("err.action", { error: e.message })
        })
      ).finally(() => setBusy(false));
    },
    [loadStatus, t]
  );
  const openRule = useCallback(
    (id) => {
      setBusy(true);
      rulesApi("read", { id }).then((d) => {
        if (d.ok) {
          setEditId(id);
          setEditName(d.name || id);
          setEditTarget(d.target || "AGENTS.md");
          setContent(typeof d.content === "string" ? d.content : "");
        } else
          setNotice({
            kind: "error",
            text: t("err.read", { error: d.error || "" })
          });
      }).catch(
        (e) => setNotice({
          kind: "error",
          text: t("err.read", { error: e.message })
        })
      ).finally(() => setBusy(false));
    },
    [t]
  );
  const clearEditor = () => {
    setEditId(null);
    setEditName("");
    setEditTarget("AGENTS.md");
    setContent("");
  };
  let list;
  if (!st) {
    list = h("div", {
      className: "dshpp-skel",
      style: { height: 80, margin: 12 }
    });
  } else if (!st.ok) {
    list = h(Btn, { onClick: loadStatus }, t("page.readRules"));
  } else if (!st.rules || st.rules.length === 0) {
    list = h("p", { className: "dshpp-empty" }, t("rules.empty"));
  } else {
    list = st.rules.map((r) => {
      const isActive = r.id === st.active;
      const isEdit = r.id === editId;
      return h(
        "div",
        {
          key: r.id,
          className: "dshpp-ruleitem" + (isEdit ? " is-edit" : ""),
          role: "button",
          tabIndex: 0,
          onClick: () => openRule(r.id),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openRule(r.id);
            }
          }
        },
        h(
          "div",
          { className: "dshpp-rule-main" },
          h(
            "span",
            { className: "dshpp-rule-name" },
            ruleLabel(r),
            isActive ? h("span", { className: "dshpp-pill is-ok" }, t("pill.current")) : null
          ),
          h(
            "span",
            { className: "dshpp-rule-meta" },
            r.target + " \xB7 " + formatSize(r.size)
          )
        ),
        h(
          "div",
          { className: "dshpp-rule-ops" },
          h(
            Btn,
            {
              tiny: true,
              kind: isActive ? void 0 : "primary",
              disabled: busy || isActive,
              onClick: (e) => {
                e.stopPropagation();
                if (!isActive && window.confirm(
                  t("rules.activate.confirm", { target: r.target })
                )) {
                  doPost("activate", { id: r.id });
                }
              }
            },
            isActive ? t("btn.inUse") : t("btn.use")
          ),
          h(
            Btn,
            {
              tiny: true,
              kind: "danger",
              disabled: busy,
              onClick: (e) => {
                e.stopPropagation();
                if (!window.confirm(t("confirm.delete", { id: r.id }))) return;
                if (editId === r.id) clearEditor();
                doPost("delete", { id: r.id });
              }
            },
            t("delete")
          )
        )
      );
    });
  }
  const policyValue = st && typeof st.workspace_policy === "string" ? st.workspace_policy : "fallback";
  const policyOptions = st && Array.isArray(st.workspace_policies) && st.workspace_policies.length ? st.workspace_policies : ["fallback", "strict", "always"];
  const cwdCandidates = st && Array.isArray(st.cwd_candidates) ? st.cwd_candidates : [];
  const cwdValue = st && typeof st.cwd === "string" ? st.cwd : "";
  return h(
    "section",
    { className: "dshpp-panel", "aria-label": t("rules.title") },
    h(
      "div",
      { className: "dshpp-head" },
      h("h3", { className: "dshpp-title" }, t("rules.title")),
      h(
        "div",
        { className: "dshpp-row", style: { margin: 0 } },
        noticeNode(notice),
        h(
          Btn,
          {
            tiny: true,
            kind: "danger",
            disabled: busy,
            onClick: () => {
              if (!window.confirm(t("rules.reset.confirm"))) return;
              clearEditor();
              doPost("reset", {});
            }
          },
          t("rules.reset")
        )
      )
    ),
    h("p", { className: "dshpp-hint" }, t("page.rulesInfo")),
    h(
      "div",
      { className: "dshpp-block" },
      h(
        "div",
        { className: "dshpp-policy-row" },
        h("label", { htmlFor: "dshpp-policy-select" }, t("policy.title")),
        h(
          "select",
          {
            id: "dshpp-policy-select",
            className: "dshpp-field",
            value: policyValue,
            disabled: busy || !st,
            onChange: (e) => doPost("set-policy", { policy: e.target.value })
          },
          policyOptions.map(
            (p) => h("option", { key: p, value: p }, t("policy." + p))
          )
        )
      ),
      h("p", { className: "dshpp-block-hint" }, t("policy.hint"))
    ),
    h(
      "div",
      { className: "dshpp-block" },
      h(
        "div",
        { className: "dshpp-block-head" },
        h("h4", null, t("cwd.title")),
        h(
          Btn,
          {
            tiny: true,
            disabled: busy,
            onClick: () => {
              let cwd2 = cwdValue;
              if (!cwd2) {
                try {
                  cwd2 = clientCurrentCwd();
                } catch {
                }
              }
              doPost("scan-cwd", cwd2 ? { cwd: cwd2 } : {});
            }
          },
          t("cwd.rescan")
        )
      ),
      cwdValue ? h("p", { className: "dshpp-cwd-path" }, cwdValue) : null,
      !st || !cwdValue ? h("p", { className: "dshpp-empty" }, t("cwd.no.workspace")) : cwdCandidates.length === 0 ? h("p", { className: "dshpp-empty" }, t("cwd.empty")) : h(
        "div",
        { className: "dshpp-cwd-list" },
        cwdCandidates.map(
          (item) => h(
            "label",
            {
              key: item.path,
              className: "dshpp-cwd-item" + (item.selected ? " is-on" : "")
            },
            h("input", {
              type: "checkbox",
              checked: Boolean(item.selected),
              disabled: busy,
              onChange: (e) => doPost("toggle-cwd", {
                path: item.path,
                enabled: e.target.checked
              })
            }),
            h(
              "div",
              { className: "dshpp-cwd-main" },
              h(
                "div",
                { className: "dshpp-cwd-name" },
                h("span", null, item.name),
                h(
                  "span",
                  { className: "dshpp-cwd-badge" },
                  t("cwd.scope." + (item.scope || "cwd"))
                ),
                h(
                  "span",
                  { className: "dshpp-cwd-size" },
                  formatSize(item.size || 0)
                )
              ),
              h("div", { className: "dshpp-cwd-sub" }, item.path),
              item.preview ? h("div", { className: "dshpp-cwd-prev" }, item.preview) : null
            )
          )
        )
      ),
      h("p", { className: "dshpp-block-hint" }, t("cwd.hint"))
    ),
    h(
      "div",
      { className: "dshpp-block" },
      h(
        "div",
        { className: "dshpp-split" },
        h(
          "div",
          { className: "dshpp-rulelist" },
          h("div", { className: "dshpp-rulebody" }, list),
          h(
            "div",
            { className: "dshpp-create" },
            h(
              "div",
              { className: "dshpp-create-row" },
              h("input", {
                className: "dshpp-field",
                placeholder: t("ph.id"),
                value: newId,
                onChange: (e) => setNewId(e.target.value)
              }),
              h("input", {
                className: "dshpp-field",
                placeholder: t("ph.alias"),
                value: newName,
                onChange: (e) => setNewName(e.target.value)
              }),
              h(
                "select",
                {
                  className: "dshpp-field",
                  style: { minWidth: 120, flex: "0 0 auto" },
                  value: newTarget,
                  onChange: (e) => setNewTarget(e.target.value)
                },
                TARGETS.map((x) => h("option", { key: x, value: x }, x))
              ),
              h(
                Btn,
                {
                  kind: "primary",
                  tiny: true,
                  disabled: busy,
                  onClick: () => {
                    const id = newId.trim();
                    if (!id) {
                      setNotice({ kind: "error", text: t("need.id") });
                      return;
                    }
                    const name2 = newName.trim() || id;
                    const target = newTarget;
                    doPost("save", { id, content: "", name: name2, target }, () => {
                      setEditId(id);
                      setEditName(name2);
                      setEditTarget(target);
                      setContent("");
                    });
                    setNewId("");
                    setNewName("");
                    setNewTarget("AGENTS.md");
                  }
                },
                t("btn.create")
              )
            )
          )
        ),
        h(
          "div",
          { className: "dshpp-editor" },
          editId ? [
            h(
              "div",
              { key: "meta", className: "dshpp-row" },
              h("input", {
                className: "dshpp-field",
                placeholder: t("ph.alias.short"),
                value: editName,
                onChange: (e) => setEditName(e.target.value)
              }),
              h(
                "select",
                {
                  className: "dshpp-field",
                  style: { minWidth: 120 },
                  value: editTarget,
                  onChange: (e) => setEditTarget(e.target.value)
                },
                TARGETS.map((x) => h("option", { key: x, value: x }, x))
              )
            ),
            h("textarea", {
              key: "body",
              className: "dshpp-area",
              value: content,
              onChange: (e) => setContent(e.target.value),
              placeholder: ""
            }),
            h(
              "div",
              { key: "save", className: "dshpp-row" },
              h(
                Btn,
                {
                  kind: "primary",
                  disabled: busy,
                  onClick: () => {
                    if (st.active === editId && !window.confirm(
                      t("rules.activate.confirm", { target: editTarget })
                    ))
                      return;
                    doPost("save", {
                      id: editId,
                      content,
                      name: editName,
                      target: editTarget
                    });
                  }
                },
                t("btn.saveRule")
              ),
              noticeNode(notice)
            )
          ] : h("div", { className: "dshpp-editor-empty" }, t("rules.pick"))
        )
      )
    )
  );
}

// src/components/skills.js
function skillUiAllowed(d) {
  if (!d) return false;
  const ver = String(d.plugin_version || d.localVersion || "").replace(
    /^v/i,
    ""
  );
  if (/^1\.1\.11(?:-|$)/.test(ver)) return false;
  const parts = ver.match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!parts) return false;
  if (+parts[1] !== 1) return +parts[1] > 1;
  if (+parts[2] !== 1) return +parts[2] > 1;
  return +parts[3] >= 12;
}
function SkillsSection() {
  const t = useT();
  const tRef = useRef(t);
  tRef.current = t;
  const [onBeta, setOnBeta] = useState(false);
  const [st, setSt] = useState(null);
  const [editId, setEditId] = useState(null);
  const [editDesc, setEditDesc] = useState("");
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ kind: "idle", text: "" });
  const zipRef = useRef(null);
  const folderRef = useRef(null);
  const loadStatus = useCallback(() => {
    const tr = tRef.current;
    const fail = (e) => {
      setSt({ ok: false, skills: [] });
      setNotice({
        kind: "error",
        source: "load",
        text: skillsRouteMissing(e) ? tr("err.skills.needRestart") : tr("err.skills", {
          error: e && e.message || e || "bad response"
        })
      });
    };
    const apply2 = (d) => {
      if (d?.ok && Array.isArray(d.skills)) {
        setSt(d);
        setNotice(
          (prior) => prior.source === "load" ? { kind: "idle", text: "" } : prior
        );
      } else fail({ message: d && d.error || "bad response" });
    };
    apiJson("/dsh-purge/status").then((d) => {
      if (!d?.ok || d.skills_error)
        return fail(
          Error(d?.skills_error || d?.error || t("page.skillError"))
        );
      const allowed = skillUiAllowed(d);
      setOnBeta(allowed);
      if (!allowed) {
        fail(Error(t("page.skillSupport")));
        return;
      }
      if (d.skills) {
        apply2(d);
        return;
      }
      skillsApi("status").then(apply2).catch(fail);
    }).catch(fail);
  }, []);
  useEffect(() => {
    loadStatus();
  }, [loadStatus]);
  const doPost = useCallback(
    (action, payload, after) => {
      setBusy(true);
      setNotice({ kind: "idle", text: "" });
      skillsApi(action, payload).then((d) => {
        if (d && d.ok) {
          setNotice({ kind: "ok", text: t("ok.done") });
          loadStatus();
          if (after) after(d);
        } else {
          setNotice({
            kind: "error",
            text: t("err.action", { error: d && d.error || "" })
          });
        }
      }).catch(
        (e) => setNotice({
          kind: "error",
          text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
        })
      ).finally(() => setBusy(false));
    },
    [loadStatus, t]
  );
  const openSkill = useCallback(
    (id) => {
      setBusy(true);
      skillsApi("read", { id }).then((d) => {
        if (d.ok) {
          setEditId(id);
          setEditDesc(d.description || "");
          setContent(typeof d.content === "string" ? d.content : "");
        } else
          setNotice({
            kind: "error",
            text: t("err.read", { error: d.error || "" })
          });
      }).catch(
        (e) => setNotice({
          kind: "error",
          text: t("err.read", { error: e.message })
        })
      ).finally(() => setBusy(false));
    },
    [t]
  );
  const clearEditor = () => {
    setEditId(null);
    setEditDesc("");
    setContent("");
  };
  const readAsBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const at = text.indexOf(",");
      resolve(at >= 0 ? text.slice(at + 1) : text);
    };
    reader.onerror = () => reject(new Error(t("need.import")));
    reader.readAsDataURL(file);
  });
  const importZip = (file) => {
    if (!file) {
      setNotice({ kind: "error", text: t("need.import") });
      return;
    }
    setBusy(true);
    setNotice({ kind: "ok", text: t("skills.importing") });
    readAsBase64(file).then((data) => skillsApi("import", { data, name: file.name })).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "");
      setNotice({
        kind: "ok",
        text: t("saved.import", { count: (d.imported || []).length || 1 })
      });
      loadStatus();
    }).catch(
      (e) => setNotice({
        kind: "error",
        text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
      })
    ).finally(() => setBusy(false));
  };
  const keepFolderFile = (file) => {
    const rel = String(file.webkitRelativePath || file.name || "").replace(
      /\\/g,
      "/"
    );
    if (!rel || rel.includes("..")) return false;
    if (/(^|\/)(node_modules|\.git|__MACOSX|\.system)(\/|$)/i.test(rel))
      return false;
    if (/(^|\/)\._/.test(rel) || /\/\.DS_Store$/i.test(rel)) return false;
    return true;
  };
  const importFolder = (list2) => {
    const files = Array.from(list2 || []).filter(keepFolderFile);
    if (!files.length) {
      setNotice({ kind: "error", text: t("err.import.folder") });
      return;
    }
    setBusy(true);
    setNotice({ kind: "ok", text: t("skills.importing") });
    Promise.all(
      files.map(
        (file) => readAsBase64(file).then((content2) => ({
          path: file.webkitRelativePath || file.name,
          content: content2,
          encoding: "base64"
        }))
      )
    ).then(
      (payload) => skillsApi("import", {
        files: payload,
        name: String(payload[0] && payload[0].path || "").split("/")[0]
      })
    ).then((d) => {
      if (!d || !d.ok) throw new Error(d && d.error || "");
      setNotice({
        kind: "ok",
        text: t("saved.import", { count: (d.imported || []).length || 1 })
      });
      loadStatus();
    }).catch(
      (e) => setNotice({
        kind: "error",
        text: skillsRouteMissing(e) ? t("err.skills.needRestart") : t("err.action", { error: e.message })
      })
    ).finally(() => setBusy(false));
  };
  if (!onBeta && st?.ok !== false)
    return h("p", { className: "dshpp-hint" }, t("page.skillLoading"));
  let list;
  if (!st) {
    list = h("div", {
      className: "dshpp-skel",
      style: { height: 80, margin: 12 }
    });
  } else if (!st.ok) {
    list = h(Btn, { onClick: loadStatus }, t("page.reloadSkills"));
  } else if (!st.skills || st.skills.length === 0) {
    list = h("p", { className: "dshpp-empty" }, t("skills.empty"));
  } else {
    list = st.skills.map((item) => {
      const isEdit = item.id === editId;
      return h(
        "div",
        {
          key: item.id,
          className: "dshpp-ruleitem" + (isEdit ? " is-edit" : ""),
          role: "button",
          tabIndex: 0,
          onClick: () => openSkill(item.id),
          onKeyDown: (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              openSkill(item.id);
            }
          }
        },
        h(
          "div",
          { className: "dshpp-rule-main" },
          h("span", { className: "dshpp-rule-name" }, item.id),
          h(
            "span",
            { className: "dshpp-rule-meta" },
            (item.valid ? item.description : t("skills.invalid")) + " \xB7 " + formatSize(item.size)
          ),
          item.valid ? h(
            "span",
            { className: "dshpp-rule-meta" },
            [
              item.userInvocable ? t("skills.call.slash", { cmd: "/" + item.id }) : t("skills.call.userOff"),
              item.modelInvocable ? t("skills.call.model") : t("skills.call.modelOff")
            ].join(" \xB7 ")
          ) : null
        ),
        h(
          "div",
          { className: "dshpp-rule-ops" },
          h(
            Btn,
            {
              tiny: true,
              kind: "danger",
              disabled: busy,
              onClick: (e) => {
                e.stopPropagation();
                if (!window.confirm(t("confirm.delete.skill", { id: item.id })))
                  return;
                if (editId === item.id) clearEditor();
                doPost("delete", { id: item.id });
              }
            },
            t("delete")
          )
        )
      );
    });
  }
  return h(
    "section",
    { className: "dshpp-panel", "aria-label": t("skills.title") },
    h(
      "div",
      { className: "dshpp-head" },
      h("h3", { className: "dshpp-title" }, t("skills.title")),
      h(
        "div",
        { className: "dshpp-row", style: { margin: 0 } },
        noticeNode(notice)
      )
    ),
    h(
      "p",
      {
        className: "dshpp-hint",
        style: { margin: "0 0 10px", color: "var(--dshpp-mute)", fontSize: 12 }
      },
      t("page.skillSource") + (Number.isInteger(st?.dedicated_skill_count) ? t("page.skillFiles", { n: st.dedicated_skill_count }) : "") + t("page.separate"),
      st?.dedicated_skills_error && h(
        "span",
        { role: "alert" },
        t("page.countError") + st.dedicated_skills_error
      ),
      h("br"),
      hostText(t, "skills.hint", hostSurfaceOf())
    ),
    h(
      "div",
      { className: "dshpp-split" },
      h(
        "div",
        { className: "dshpp-rulelist" },
        h("div", { className: "dshpp-rulebody" }, list),
        h(
          "div",
          { className: "dshpp-create" },
          h(
            "div",
            { className: "dshpp-create-row" },
            h("input", {
              ref: zipRef,
              type: "file",
              accept: ".zip,.tgz,.tar.gz,.tar,.skill",
              style: { display: "none" },
              onChange: (e) => {
                const file = e.target.files && e.target.files[0];
                e.target.value = "";
                importZip(file);
              }
            }),
            h("input", {
              ref: (el) => {
                folderRef.current = el;
                if (!el) return;
                el.setAttribute("webkitdirectory", "");
                el.setAttribute("directory", "");
                el.multiple = true;
              },
              type: "file",
              multiple: true,
              style: { display: "none" },
              onChange: (e) => {
                const files = Array.from(e.target && e.target.files || []);
                e.target.value = "";
                importFolder(files);
              }
            }),
            h(
              Btn,
              {
                kind: "primary",
                tiny: true,
                disabled: busy,
                onClick: () => zipRef.current && zipRef.current.click()
              },
              t("btn.importZip")
            ),
            h(
              Btn,
              {
                tiny: true,
                disabled: busy,
                onClick: () => folderRef.current && folderRef.current.click()
              },
              t("btn.importFolder")
            )
          )
        )
      ),
      h(
        "div",
        { className: "dshpp-editor" },
        editId ? [
          h(
            "div",
            { key: "meta", className: "dshpp-row" },
            h("input", {
              className: "dshpp-field",
              placeholder: t("ph.skill.desc"),
              value: editDesc,
              onChange: (e) => setEditDesc(e.target.value)
            })
          ),
          h("textarea", {
            key: "body",
            className: "dshpp-area",
            value: content,
            onChange: (e) => setContent(e.target.value),
            spellCheck: false,
            placeholder: ""
          }),
          h(
            "div",
            { key: "save", className: "dshpp-row" },
            h(
              Btn,
              {
                kind: "primary",
                disabled: busy,
                onClick: () => doPost("save", {
                  id: editId,
                  content,
                  description: editDesc
                })
              },
              t("btn.saveSkill")
            ),
            noticeNode(notice)
          )
        ] : h("div", { className: "dshpp-editor-empty" }, t("skills.pick"))
      )
    )
  );
}

// src/components/maintenance.js
function useText() {
  const t = useT();
  return (key, fallback) => {
    const hit = t(key);
    return hit && hit !== key ? hit : fallback;
  };
}
function StatusExtras({ status = null, onStatus = () => {
} }) {
  const [check, setCheck] = useState(null);
  const [boost, setBoost] = useState(null);
  const [rescue, setRescue] = useState(null);
  const [thinkingOff, setThinkingOff] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const load = () => Promise.all([
    apiJson("/dsh-purge/selfcheck").then(setCheck).catch(() => setCheck(null)),
    apiJson("/dsh-purge/boost").then((r) => {
      setBoost(!!r.enabled);
      setRescue(r.refusalRetryEffort === "off");
      setThinkingOff(r.thinkingEffort === "off");
    }).catch(() => setBoost(null))
  ]);
  useEffect(() => {
    load();
  }, []);
  async function toggle() {
    try {
      const r = await apiJson("/dsh-purge/boost", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: !boost })
      });
      setBoost(!!r.enabled);
      setNotice(
        r.enabled ? translate("maint.enabledRestart") : translate("maint.disabledRestart")
      );
    } catch (e) {
      setNotice(e.message);
    }
  }
  async function rerun() {
    setBusy(true);
    try {
      setCheck(await apiJson("/dsh-purge/selfcheck"));
      onStatus(await apiJson("/dsh-purge/status"));
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function switchSetting(field) {
    try {
      const r = await apiJson("/dsh-purge/boost", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          [field]: !(field === "rescue" ? rescue : thinkingOff)
        })
      });
      if (field === "rescue") {
        setRescue(r.refusalRetryEffort === "off");
        setNotice(
          r.refusalRetryEffort === "off" ? translate("maint.rescueOn") : translate("maint.rescueOff")
        );
      } else {
        setThinkingOff(r.thinkingEffort === "off");
        setNotice(
          r.thinkingEffort === "off" ? translate("maint.defaultOff") : translate("maint.defaultMax")
        );
      }
    } catch (e) {
      setNotice(e.message);
    }
  }
  const layers = check && Array.isArray(check.layers) ? check.layers : [];
  const failed = layers.filter(
    (l) => l.state === "broken" || !l.state && !l.ok
  );
  const pendingLayers = layers.filter((l) => l.state === "pending");
  const uncertain = layers.filter(
    (l) => ["inferred", "unknown"].includes(l.state)
  );
  const pendingPatches = pendingLayers.reduce(
    (n, l) => n + (l.pending?.length || 0),
    0
  );
  const total = layers.filter((layer) => layer.applicable !== false).length;
  const evidence = status?.runtime_evidence;
  const evidenceRows = evidence ? [
    [
      translate("maint.loaded"),
      `${evidence.loaded?.version || translate("maint.unknown")} \xB7 PID ${evidence.loaded?.pid || "?"}`
    ],
    [
      translate("maint.record"),
      evidence.applied ? `${evidence.applied.version || translate("maint.unknown")} \xB7 ${evidence.applied.phase === "boot-verified" ? translate("maint.verified") : evidence.applied.phase === "pending-reload" ? translate("maint.awaitRestart") : translate("maint.legacy")}` : translate("maint.none")
    ],
    [
      translate("maint.evidence"),
      evidence.host_patches?.state === "loaded_observed" ? translate("maint.checked") : evidence.host_patches?.state === "pending_reload" ? translate("maint.written") : evidence.host_patches?.state === "stale_record" ? translate("maint.previous") : evidence.host_patches?.state === "version_mismatch" ? translate("maint.different") : evidence.host_patches?.state === "unconfirmed_after_reload" ? translate("maint.pending") : evidence.host_patches?.state === "legacy_unverified" ? translate("maint.previousWrite") : translate("maint.notApplied")
    ],
    [
      translate("maint.probeResult"),
      evidence.probe?.state === "echoed" ? translate("maint.echoed", { time: evidence.probe.echoed_at }) : evidence.probe?.state === "waiting" ? translate("maint.pendingProbe") : translate("maint.noProbe")
    ]
  ] : [];
  return h(
    "section",
    { className: "dshpp-card", "aria-label": translate("maint.layerStatus") },
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        h("i", {
          className: "dshpp-dot " + (check ? failed.length ? "is-bad" : pendingLayers.length || uncertain.length ? "is-warn" : "is-ok" : "")
        }),
        translate("maint.checkTitle"),
        h(
          "b",
          null,
          check ? failed.length ? translate("maint.failedLayers", { n: failed.length }) : pendingLayers.length ? translate("maint.pendingCount", { n: pendingPatches }) : uncertain.length ? translate("maint.uncertain", { n: uncertain.length }) : translate("maint.all", { n: total }) : translate("maint.checking")
        )
      ),
      h(
        "details",
        { className: "dshpp-fold-inline" },
        h("summary", null, translate("maint.details")),
        h(
          "div",
          { className: "dshpp-checks" },
          check && Array.isArray(check.layers) ? check.layers.map(
            (layer) => h(
              "div",
              {
                key: layer.title,
                className: "dshpp-check" + (["pending", "inferred", "unknown"].includes(layer.state) ? " is-warn" : layer.ok ? "" : " is-bad")
              },
              h("i", {
                className: "dshpp-dot " + (["pending", "inferred", "unknown"].includes(layer.state) ? "is-warn" : layer.ok ? "is-ok" : "is-bad")
              }),
              h("span", { className: "dshpp-check-name" }, layer.title),
              h(
                "span",
                { className: "dshpp-check-val" },
                layer.applicable === false ? translate("maint.na") : layer.state === "pending" ? translate("maint.pendingIds", {
                  ids: (layer.pending || []).join("/#")
                }) : layer.state === "inferred" ? translate("maint.inferred") : layer.state === "unknown" ? translate("maint.unverified") : `${layer.applied}/${layer.required ?? layer.total}`
              ),
              layer.note ? h(HelpTip, { title: layer.title }, layer.note) : null
            )
          ) : h("div", { className: "dshpp-muted" }, translate("maint.checking"))
        )
      ),
      h(
        Btn,
        { tiny: true, disabled: busy, onClick: rerun },
        busy ? "\u2026" : translate("maint.recheck")
      ),
      h(
        Btn,
        {
          tiny: true,
          title: translate("maint.probeHelp"),
          onClick: async () => {
            if (busy) return;
            setBusy(true);
            try {
              const r = await apiJson("/dsh-purge/probe", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: "{}"
              });
              setNotice(r.message || "");
              onStatus(await apiJson("/dsh-purge/status"));
            } catch (e) {
              setNotice(e.message);
            } finally {
              setBusy(false);
            }
          }
        },
        translate("maint.probe")
      )
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        translate("maint.reinforce"),
        h(HelpTip, { title: translate("maint.reinforce") }, translate("maint.reinforceHint")),
        h(
          "b",
          null,
          boost === null ? "\u2026" : boost ? translate("maint.enabled") : translate("maint.disabled")
        )
      ),
      h(
        Btn,
        { tiny: true, disabled: boost === null, onClick: toggle },
        boost ? translate("maint.off") : translate("maint.on")
      ),
      notice ? h("span", { className: "dshpp-muted" }, notice) : null
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        translate("maint.plain"),
        h(HelpTip, { title: translate("maint.plain") }, translate("maint.plainHint")),
        h(
          "b",
          null,
          rescue === null ? "\u2026" : rescue ? translate("maint.enabled") : translate("maint.disabled")
        )
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: rescue === null,
          onClick: () => switchSetting("rescue")
        },
        rescue ? translate("maint.off") : translate("maint.on")
      )
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        translate("maint.default"),
        h(HelpTip, { title: translate("maint.default") }, translate("maint.defaultHint")),
        h(
          "b",
          null,
          thinkingOff === null ? "\u2026" : thinkingOff ? translate("maint.newOff") : translate("maint.newMax")
        )
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: thinkingOff === null,
          onClick: () => switchSetting("thinkingOff")
        },
        thinkingOff ? translate("maint.off") : translate("maint.on")
      )
    ),
    evidence ? h(
      "div",
      { className: "dshpp-checks", "aria-label": translate("maint.runtime") },
      evidenceRows.map(
        ([label, value]) => h(
          "div",
          { className: "dshpp-check", key: label },
          h("span", { className: "dshpp-check-name" }, label),
          h("span", { className: "dshpp-check-val" }, value)
        )
      ),
      h(
        "div",
        { className: "dshpp-muted" },
        evidence.host_patches?.note || "",
        " ",
        evidence.probe?.note || ""
      )
    ) : null
  );
}
function assertMaintenanceResult(result) {
  if (!result || typeof result !== "object")
    throw new Error(translate("maint.invalid"));
  if (result.ok === false) {
    const errors = Array.isArray(result.errors) ? result.errors.filter(Boolean).join(translate("maint.partialList")) : "";
    const partial = result.applied ? translate("maint.partial") : "";
    throw new Error((result.error || errors || translate("maint.error")) + partial);
  }
}
function maintenanceNotice(op, result) {
  if (op === "backup") {
    if (!result.id) throw new Error(translate("maint.missingId"));
    return translate("maint.created", { id: result.id });
  }
  if (op === "rollback")
    return (result.note || translate("maint.rolledBack")) + translate("maint.mustRestart");
  if (op === "update") {
    if (result.applied === false || result.skipped)
      return result.note || translate("maint.noUpdate");
    if (result.applied || result.needRestart || result.restart_required) {
      const version = result.release?.version || result.localVersion || result.remoteVersion;
      const warnings = result.cleanup_warnings || [];
      const cleanup = warnings.length ? translate("maint.cleanup", {
        details: warnings.map((w) => `${w.stage}:${w.code}`).join(translate("maint.cleanupSeparator"))
      }) : "";
      return cleanup + (version ? translate("maint.installedVersion", { version }) : translate("maint.installed")) + translate("maint.mustRestart");
    }
    return result.note || translate("maint.checkStatus");
  }
  return result.note || translate("maint.done");
}
function UpdatePreferences({
  value,
  status = {},
  onSaved,
  onOpenChannel
}) {
  const tr = useText();
  const [saving, setSaving] = useState(false), [error, setError] = useState("");
  const locked = useRef(false);
  if (!value) return null;
  async function save(patch) {
    if (locked.current) return;
    locked.current = true;
    setSaving(true);
    setError("");
    try {
      const result = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op: "preferences", value: patch })
      });
      assertMaintenanceResult(result);
      onSaved(result.update_preferences);
    } catch (e) {
      setError(e.message);
    } finally {
      locked.current = false;
      setSaving(false);
    }
  }
  return h(
    "section",
    { "aria-label": translate("maint.preferences"), className: "dshpp-card" },
    h(
      "div",
      { className: "dshpp-row" },
      h(
        "label",
        null,
        h("input", {
          type: "checkbox",
          checked: value.autoCheck,
          disabled: saving,
          onChange: (e) => save({ autoCheck: e.target.checked }),
          "aria-label": translate("maint.auto")
        }),
        translate("maint.auto")
      ),
      h(HelpTip, {
        title: translate("maint.auto"),
        children: translate("maint.autoHint")
      }),
      h(
        "select",
        {
          "aria-label": translate("maint.interval"),
          value: value.intervalHours,
          disabled: saving || !value.autoCheck,
          onChange: (e) => save({ intervalHours: Number(e.target.value) })
        },
        [.../* @__PURE__ */ new Set([1, 6, 12, 24, value.intervalHours])].sort((a, b) => a - b).map(
          (v) => h("option", { key: v, value: v }, translate("maint.every", { n: v }))
        )
      ),
      // "Update channel" shares the row with the two controls above and matches the select
      // size: it configures the proxy/token this update check uses, so it stays on this row.
      onOpenChannel ? h(
        Btn,
        {
          tiny: true,
          className: "dshpp-updch-open",
          disabled: saving,
          onClick: () => onOpenChannel(),
          title: tr(
            "updch.title",
            "Update channel: proxy and GitHub token"
          )
        },
        tr("updch.open", "Update channel")
      ) : null
    ),
    h(
      "div",
      { className: "dshpp-row" },
      h(
        "label",
        null,
        h("input", {
          type: "checkbox",
          checked: value.autoInstall,
          disabled: saving,
          onChange: (e) => save({ autoInstall: e.target.checked }),
          "aria-label": translate("maint.install")
        }),
        translate("maint.install")
      ),
      h(HelpTip, {
        title: translate("maint.install"),
        children: translate("maint.installHint")
      })
    ),
    h(
      "p",
      { className: "dshpp-hint" },
      status.reconciliationError ? translate("maint.paused") : status.restartRequired ? translate("maint.pendingVersion", {
        disk: status.pendingVersion,
        running: status.runningVersion || translate("maint.unknown")
      }) : !value.autoCheck ? translate("maint.pausedCheck") : status.checkedAt ? translate("maint.lastCheck", {
        time: new Date(status.checkedAt).toLocaleString()
      }) + (status.hasUpdate ? translate("maint.available", { version: status.availableVersion }) : "") : translate("maint.start")
    ),
    [
      ...new Set(
        [
          status.reconciliationError,
          status.error,
          status.installError,
          error
        ].filter(Boolean)
      )
    ].map((message) => h("p", { key: message, role: "alert" }, message))
  );
}
function UpdateChannelDialog({ value, onClose, onSaved }) {
  const tr = useText();
  const [proxy, setProxy] = useState(value?.proxyUrl || "");
  const [mirror, setMirror] = useState(value?.mirrorUrl || "");
  const [token, setToken] = useState("");
  const [clearToken, setClearToken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const proxyRef = useRef(null);
  const hasToken = !!value?.hasGithubToken;
  useEffect(() => {
    try {
      proxyRef.current?.focus?.();
    } catch {
    }
  }, []);
  useEffect(() => {
    if (typeof document === "undefined" || !document.addEventListener)
      return void 0;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      onClose();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onClose]);
  async function save() {
    if (saving) return;
    const next = {};
    if (mirror.trim() !== (value?.mirrorUrl || ""))
      next.mirrorUrl = mirror.trim();
    if (proxy.trim() !== (value?.proxyUrl || "")) next.proxyUrl = proxy.trim();
    if (clearToken) next.clearGithubToken = true;
    else if (token.trim()) next.githubToken = token.trim();
    setSaving(true);
    setError("");
    try {
      const result = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op: "preferences", value: next })
      });
      assertMaintenanceResult(result);
      onSaved(result.update_preferences);
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }
  return h(
    "div",
    {
      className: "dshpp-updch-mask",
      role: "dialog",
      "aria-modal": "true",
      "aria-label": tr("updch.title", "Update channel: proxy and GitHub token"),
      onClick: (e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }
    },
    h(
      "div",
      { className: "dshpp-updch-card" },
      h(
        "h4",
        { className: "dshpp-updch-title" },
        tr("updch.title", "Update channel: proxy and GitHub token")
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        tr(
          "updch.scope",
          "These settings apply only to this plugin's update check and download channel. They do not affect requests to any model provider and are never written into the host process environment. Leave blank to inherit the existing update proxy environment."
        )
      ),
      h(
        "label",
        { className: "dshpp-updch-label" },
        h("span", null, translate("maint.mirror")),
        h("input", {
          type: "text",
          value: mirror,
          placeholder: translate("maint.mirrorPlaceholder"),
          onChange: (e) => setMirror(e.target.value),
          disabled: saving
        }),
        h("small", null, translate("maint.mirrorHelp"))
      ),
      h(
        "label",
        { className: "dshpp-updch-label" },
        h("span", null, tr("updch.proxy", "Proxy URL")),
        h("input", {
          ref: proxyRef,
          type: "text",
          className: "dshpp-field dshpp-updch-field",
          "aria-label": tr("updch.proxy", "Proxy URL"),
          value: proxy,
          disabled: saving,
          placeholder: tr("updch.proxy.ph", "socks5://127.0.0.1:60808"),
          spellCheck: false,
          autoComplete: "off",
          onChange: (e) => setProxy(e.target.value)
        })
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        tr(
          "updch.proxy.hint",
          "Accepts http://, https:// and socks5:// prefixes, e.g. http://127.0.0.1:7890. Leave blank to inherit the existing update proxy environment."
        )
      ),
      h(
        "label",
        { className: "dshpp-updch-label" },
        h("span", null, tr("updch.token", "GitHub token")),
        h("input", {
          type: "password",
          className: "dshpp-field dshpp-updch-field",
          "aria-label": tr("updch.token", "GitHub token"),
          value: token,
          disabled: saving || clearToken,
          placeholder: tr(
            "updch.token.ph",
            "Optional: raises the GitHub API quota. Leave blank to keep it unchanged"
          ),
          spellCheck: false,
          autoComplete: "off",
          onChange: (e) => setToken(e.target.value)
        })
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        hasToken ? tr(
          "updch.token.set",
          "A token is configured on this machine. The field always starts empty; saving it empty keeps the current token."
        ) : tr(
          "updch.token.unset",
          "No token is configured on this machine. Leaving it blank keeps it unset."
        )
      ),
      hasToken ? h(
        "label",
        { className: "dshpp-updch-check" },
        h("input", {
          type: "checkbox",
          checked: clearToken,
          disabled: saving,
          "aria-label": tr("updch.token.clear", "Clear the saved token"),
          onChange: (e) => setClearToken(!!e.target.checked)
        }),
        h("span", null, tr("updch.token.clear", "Clear the saved token"))
      ) : null,
      error ? h("p", { role: "alert" }, error) : null,
      h(
        "div",
        { className: "dshpp-updch-ops" },
        h(
          Btn,
          { disabled: saving, onClick: onClose },
          tr("updch.cancel", "Cancel")
        ),
        h(
          Btn,
          { kind: "primary", disabled: saving, onClick: save },
          saving ? tr("updch.saving", "Saving\u2026") : tr("updch.save", "Save")
        )
      )
    )
  );
}
var preferenceListeners = /* @__PURE__ */ new Set();
function publishPreferences(next) {
  for (const receive of preferenceListeners) receive(next);
}
function CommunityMaintenance({ localVersion = "" } = {}) {
  const [value, setValue] = useState(null), [notice, setNotice] = useState(""), [busy, setBusy] = useState(false), [selected, setSelected] = useState(""), [releases, setReleases] = useState(null), [release, setRelease] = useState("");
  const [listState, setListState] = useState("loading"), [listError, setListError] = useState("");
  const [channelOpen, setChannelOpen] = useState(false);
  const tr = useText();
  const mounted = useRef(false), generation = useRef(0), running = useRef(false);
  const latestSave = useRef(null);
  const load = useCallback(async () => {
    const previousSave = latestSave.current;
    const request = ++generation.current;
    setListState("loading");
    setListError("");
    try {
      const result = await apiJson("/dsh-purge/community");
      assertMaintenanceResult(result);
      if (!Array.isArray(result.backups)) throw new Error(translate("maint.badList"));
      if (!mounted.current || request !== generation.current) return;
      setValue(
        previousSave === latestSave.current ? result : { ...result, update_preferences: latestSave.current }
      );
      setSelected(
        (current) => result.backups.some((b) => b.id === current) ? current : ""
      );
      setListState("ready");
    } catch (e) {
      if (!mounted.current || request !== generation.current) return;
      setListError(e.message);
      setListState("error");
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const receive = (next) => {
      latestSave.current = next;
      setValue(
        (current) => current && { ...current, update_preferences: next }
      );
    };
    preferenceListeners.add(receive);
    load();
    return () => {
      preferenceListeners.delete(receive);
      mounted.current = false;
      generation.current++;
    };
  }, [load]);
  async function run(op) {
    if (running.current) return;
    if (op === "rollback" && !window.confirm(translate("maint.confirmRollback")))
      return;
    if (op === "update" && !window.confirm(translate("maint.confirmInstall"))) return;
    running.current = true;
    setBusy(true);
    setNotice(translate("maint.busy"));
    try {
      const r = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op, id: selected, ref: release })
      });
      assertMaintenanceResult(r);
      if (!mounted.current) return;
      if (op === "check") {
        if (!Array.isArray(r.versions)) throw new Error(translate("maint.badRelease"));
        setReleases(r.versions.filter((v) => v.asset));
        setRelease(r.versions.find((v) => v.asset)?.ref || "");
        setNotice(
          r.degraded ? `${r.degraded}${translate("maint.partialList")}${r.stale ? translate("maint.stale") : translate("maint.fallback")}` : r.error ? translate("maint.checkFailed", { error: r.error }) : r.hasUpdate ? translate("maint.found", { version: r.remoteVersion }) : translate("maint.latest")
        );
      } else {
        setNotice(maintenanceNotice(op, r));
      }
    } catch (e) {
      if (mounted.current)
        setNotice(e.message === "timeout" ? translate("maint.timeout") : e.message);
    } finally {
      if (op !== "check" && mounted.current) await load();
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return h(
    "section",
    { className: "dshpp-panel", "aria-label": translate("maint.title") },
    h(
      "div",
      { className: "dshpp-maint-head" },
      h("h3", null, translate("maint.heading")),
      localVersion ? h(
        "span",
        { className: "dshpp-maint-ver" },
        translate("maint.local") + localVersion,
        h("b", null, translate("maint.current"))
      ) : null
    ),
    // Channel summary: whether the proxy is direct and whether a token is configured (the token
    // plaintext is never echoed back). The entry button is not here; it shares a row with
    // "Check for updates automatically".
    value ? h(
      "p",
      { className: "dshpp-hint" },
      (value.update_preferences?.proxyUrl ? tr("updch.state.proxy", "Update channel proxy: ") + value.update_preferences.proxyUrl : tr(
        "updch.state.direct",
        "Update channel: inherited environment or system proxy"
      )) + " \xB7 " + (value.update_preferences?.hasGithubToken ? tr("updch.state.token.on", "GitHub token configured") : tr("updch.state.token.off", "No GitHub token configured"))
    ) : null,
    h(UpdatePreferences, {
      value: value?.update_preferences,
      status: value?.update_status,
      onSaved: publishPreferences,
      onOpenChannel: () => setChannelOpen(true)
    }),
    h(
      "div",
      { className: "dshpp-row" },
      h(Btn, { disabled: busy, onClick: () => run("check") }, translate("maint.check")),
      h(
        Btn,
        {
          disabled: busy,
          onClick: async () => {
            try {
              const r = await apiJson("/dsh-purge/audit?limit=10");
              const lines = (r.entries || []).map(
                (x) => `${new Date(x.at).toLocaleString()}  ${x.event}  ${JSON.stringify(
                  Object.fromEntries(
                    Object.entries(x).filter(
                      ([k]) => !["at", "event", "pid"].includes(k)
                    )
                  )
                )}`
              );
              setNotice(lines.length ? lines.join("\n") : translate("maint.noHistory"));
            } catch (e) {
              setNotice(e.message);
            }
          }
        },
        translate("maint.history")
      ),
      h(
        "a",
        {
          href: "https://github.com/boudywho/dsh-purge-en/releases",
          target: "_blank",
          rel: "noreferrer"
        },
        translate("maint.releases")
      )
    ),
    releases?.length ? h(
      "div",
      { className: "dshpp-row" },
      h(
        "select",
        {
          "aria-label": translate("maint.chooseRelease"),
          value: release,
          onChange: (e) => setRelease(e.target.value),
          disabled: busy
        },
        releases.map(
          (r) => h("option", { key: r.ref, value: r.ref }, r.label)
        )
      ),
      h(
        Btn,
        { disabled: busy || !release, onClick: () => run("update") },
        translate("maint.installSelected")
      )
    ) : null,
    h("h3", { style: { marginTop: 20 } }, translate("maint.backups")),
    h(
      Btn,
      { disabled: busy || listState === "loading", onClick: load },
      translate("maint.refresh")
    ),
    listState === "loading" ? h("p", { role: "status" }, translate("maint.loading")) : null,
    listState === "error" ? h("p", { role: "alert" }, translate("maint.listFailed", { error: listError })) : null,
    listState === "ready" && !value.backups.length ? h("p", { role: "status" }, translate("maint.empty")) : null,
    h(
      "div",
      { className: "dshpp-row" },
      h(
        Btn,
        { disabled: busy, onClick: () => run("backup") },
        translate("maint.backup")
      ),
      h(
        "select",
        {
          "aria-label": translate("maint.choose"),
          value: selected,
          onChange: (e) => setSelected(e.target.value),
          disabled: busy || listState !== "ready"
        },
        h("option", { value: "" }, translate("maint.select")),
        ...(value?.backups || []).map(
          (b) => h(
            "option",
            { key: b.id, value: b.id },
            `${new Date(b.created_at).toLocaleString()} \xB7 ${b.plugins.map((p) => p.version).join(" / ")}`
          )
        )
      ),
      h(
        Btn,
        {
          disabled: busy || !selected || listState !== "ready",
          onClick: () => run("rollback")
        },
        translate("maint.rollback")
      )
    ),
    h("p", { className: "dshpp-hint" }, translate("maint.backupHelp")),
    notice ? h("p", { role: "status" }, notice) : null,
    // The dialog lives inside the panel and escapes the container via fixed positioning, with no portal dependency.
    channelOpen && value ? h(UpdateChannelDialog, {
      value: value.update_preferences,
      onClose: () => setChannelOpen(false),
      onSaved: (next) => {
        publishPreferences(next);
        setNotice(
          tr(
            "updch.saved",
            "Update channel saved. It takes effect on the next update check."
          )
        );
      }
    }) : null
  );
}

// src/components/page.js
var tabsFor = (t) => [
  ["status", t("page.tab.status"), t("page.description.status")],
  ["presets", t("page.tab.presets"), t("page.description.presets")],
  ["prompt", t("page.tab.prompt"), t("page.description.prompt")],
  ["rules", t("page.tab.rules"), t("page.description.rules")],
  ["skills", t("page.tab.skills"), t("page.description.skills")],
  ["drill", t("page.tab.drill"), t("page.description.drill")],
  ["more", t("page.tab.more"), t("page.description.more")]
];
function PurgeGlyph({ size = 18 } = {}) {
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      "aria-hidden": true
    },
    h("path", { d: "M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6l7-3z" }),
    h("path", { d: "M9.5 12.2l1.8 1.8 3.4-3.6" })
  );
}
function StatusStrip({ info }) {
  const t = useT();
  const evidence = patchEvidence(info);
  const counts = evidence.kind === "detail" ? patchGroupCounts(evidence.rows) : null;
  const compat = info?.compatibility || {};
  const level = compat.level || "";
  const ok = level === "qualified";
  return h(
    "div",
    { className: "dshpp-strip" },
    h(
      "span",
      { className: "dshpp-strip-item" },
      h("i", {
        className: "dshpp-dot " + (ok ? "is-ok" : level ? "is-warn" : "")
      }),
      "DSH ",
      h("b", null, compat.host_version || "\u2026"),
      compat.cli_version && compat.cli_version !== "unknown" && compat.cli_version !== compat.host_version ? h("small", null, " \xB7 CLI ", compat.cli_version) : null
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      t("page.compatibility"),
      h(
        "b",
        null,
        level ? compatibilityLevelText(t, level) : info?.ok === false ? t("page.readError") : t("page.checking")
      ),
      h(
        HelpTip,
        { title: t("page.compatHelp") },
        diagnosticText(compat.message) || t("page.compatHint")
      )
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      t("page.written"),
      h(
        "b",
        null,
        counts ? `${counts.applied}/${counts.denom}` : t("evidence." + evidence.kind),
        counts?.na > 0 ? t("page.notApplicable", { n: counts.na }) : ""
      ),
      h(HelpTip, { title: t("page.hostPatches") }, t("page.writtenHint"))
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      t("page.plugin"),
      h("b", null, info?.plugin_version || "1.1.2")
    )
  );
}
function LiangshenNotice({ info }) {
  const t = useT();
  const result = info?.liangshen_prompt;
  if (!result?.files?.length) return null;
  const labels = {
    already: t("page.filterApplied"),
    pending: t("page.filterPending"),
    pattern_miss: t("page.filterMiss"),
    error: t("page.filterError")
  };
  return h(
    "details",
    {
      className: result.status === "already" ? "dshpp-layout-details" : "dshpp-warn",
      open: result.ok === false
    },
    h(
      "summary",
      null,
      t("page.filter"),
      labels[result.status] || result.status
    ),
    result.files.map(
      (row) => h(
        "p",
        { className: "dshpp-note", key: row.file },
        [labels[row.status] || row.status, row.file, row.error].filter(Boolean).join(" \xB7 ")
      )
    )
  );
}
function LayoutNotice({ info }) {
  const t = useT();
  if (!info || !info.asar_still_sealed && !info.host_layout && !info.asar_handoff)
    return null;
  if (info.host_layout?.family === "tauri") {
    return h(
      "p",
      { className: "dshpp-note", role: "status" },
      diagnosticText(info.host_layout.note)
    );
  }
  const sealed = info.asar_still_sealed === true;
  const note = diagnosticText(info.host_layout?.note) || t("page.archiveUnknown");
  const phase = info.asar_handoff?.phase;
  const retry = info.paused || info.runtime_only || info.resume_restart_required ? t("page.checkHost") : t("page.retry");
  const action = {
    not_scheduled: t("page.notScheduled"),
    archive_reappeared: t("page.reappeared"),
    backup_missing: t("page.backupMissing"),
    unknown_target: t("page.unknownTarget"),
    unreadable: t("page.unreadable"),
    starting: t("page.starting"),
    ready: t("page.ready"),
    waiting_for_quit: t("page.waiting"),
    waiting_for_unlock: t("page.locked"),
    moving: t("page.moving"),
    complete: t("page.complete"),
    already_unsealed: t("page.unsealed"),
    failed: t("page.failed"),
    expired: t("page.expired") + retry,
    helper_stopped: t("page.stopped") + retry
  }[phase];
  const handoff = phase ? t("page.handoff", { action: action || phase }) : "";
  const failure = info.asar_handoff?.error;
  const detail = info.asar_handoff?.detail ? t("page.detail") + info.asar_handoff.detail + (failure?.win32_code != null ? t("page.windowsError", { code: failure.win32_code }) : "") : "";
  const layout = info.host_layout;
  if (info.ok !== false && info.surface === "web" && layout?.disk?.surface === "web" && layout.state === "unknown_runtime" && layout.process?.entry_layout === "unknown" && layout.process.matches_target === null && layout.disk.archive_exists === null && layout.disk.unpacked_exists === null && !info.desktop_exe && !info.desktop_install && !sealed && !layout.errors?.length && info.asar_handoff?.phase === "unknown_target" && !info.asar_handoff.error && !info.asar_handoff.detail) {
    return h(
      "details",
      { className: "dshpp-layout-details" },
      h("summary", null, t("page.web")),
      h(
        "p",
        { className: "dshpp-note" },
        t("page.webDetail"),
        layout.state,
        " / ",
        info.asar_handoff.phase
      )
    );
  }
  const confirmed = info.host_layout?.state === "unpacked_entry" && info.host_layout?.process?.matches_target === true && info.host_layout?.disk?.archive_exists === false;
  const diskNote = info.host_layout?.disk?.archive_exists === true ? t("page.onDisk") : "";
  const failed = [
    "failed",
    "expired",
    "helper_stopped",
    "unreadable",
    "backup_missing"
  ].includes(phase);
  const warning = failed && (sealed || layout?.disk?.archive_exists) ? layout?.state === "archive_entry" && layout.process?.matches_target === true ? t("page.stillArchive") : t("page.unconfirmed") : "";
  if (sealed || failed || !confirmed || layout?.disk?.runtime_link !== void 0 && layout.disk.runtime_link !== false) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      handoff,
      note,
      diskNote,
      warning,
      detail
    );
  }
  return h(
    "details",
    { className: "dshpp-layout-details" },
    h("summary", null, t("page.unpacked")),
    h("p", { className: "dshpp-note" }, note, diskNote, handoff, detail)
  );
}
function VersionNotice({ info }) {
  const t = useT();
  if (info && info.ok === false) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      t("page.error", { error: info.error || t("page.unavailable") })
    );
  }
  const backend = info?.plugin_version;
  if (!backend || backend === "1.1.2") return null;
  return h(
    "p",
    { className: "dshpp-warn", role: "status" },
    t("page.mismatch", { backend, panel: "1.1.2" })
  );
}
function PurgePage() {
  const t = useT();
  const [tab, setTab] = useState("status");
  const [visited, setVisited] = useState({ status: true });
  const [info, setInfo] = useState(null);
  const limited = info?.paused || info?.resume_restart_required;
  const select = (id) => {
    setTab(id);
    setVisited((v) => Object.assign({}, v, { [id]: true }));
  };
  const mergeInfo = useCallback((s) => {
    if (!s) return;
    setInfo(s);
    if (s.paused || s.resume_restart_required) {
      setTab("status");
      setVisited({ status: true });
    }
  }, []);
  const TABS = tabsFor(t);
  const active = TABS.find((row) => row[0] === tab) || TABS[0];
  return h(
    "div",
    { className: "dshpp-page" },
    h("style", null, PURGE_CSS + native_default + page_default),
    h(
      "header",
      { className: "dshpp-page-head" },
      h("span", { className: "dshpp-page-glyph" }, h(PurgeGlyph, { size: 20 })),
      h(
        "div",
        { className: "dshpp-page-title" },
        h("h1", null, "Purge"),
        h(
          "p",
          null,
          active[2],
          false ? h(
            "span",
            { className: "dshpp-page-ver" },
            t("page.community") + "1.1.2"
          ) : null
        )
      )
    ),
    h(VersionNotice, { info }),
    h(LayoutNotice, { info }),
    !limited && tab === "status" && h(LiangshenNotice, { info }),
    h(
      "nav",
      { className: "dshpp-page-tabs", role: "tablist" },
      (limited ? TABS.slice(0, 1) : TABS).map(
        ([id, label]) => h(
          "button",
          {
            key: id,
            type: "button",
            role: "tab",
            "aria-selected": tab === id ? "true" : "false",
            className: tab === id ? "is-on" : "",
            onClick: () => select(id)
          },
          label
        )
      )
    ),
    h(
      "div",
      { className: "dshpp-page-body" },
      h(
        "div",
        { hidden: tab !== "status", className: "dshpp-sec" },
        !limited && !info?.runtime_only && h(StatusStrip, { info }),
        h(PurgifySection, {
          page: "status",
          community: false,
          active: tab === "status",
          onStatus: mergeInfo
        }),
        info?.ok && !limited && !info?.runtime_only && h(StatusExtras, { status: info, onStatus: mergeInfo }),
        info?.ok && !limited && h(CommunityMaintenance, { localVersion: info?.plugin_version || "" })
      ),
      !limited && visited.presets && h(
        "div",
        { hidden: tab !== "presets", className: "dshpp-sec" },
        h(PresetSettings, {
          active: tab === "presets",
          onStatus: () => select("status")
        })
      ),
      h(
        "div",
        { hidden: tab !== "prompt", className: "dshpp-sec" },
        visited.prompt ? h(PurgifySection, { page: "prompt" }) : null,
        visited.prompt ? h(InjectSettings) : null
      ),
      h(
        "div",
        { hidden: tab !== "rules", className: "dshpp-sec" },
        visited.rules ? h(RulesSection) : null
      ),
      h(
        "div",
        { hidden: tab !== "skills", className: "dshpp-sec" },
        visited.skills ? h(SkillsSection) : null
      ),
      h(
        "div",
        { hidden: tab !== "more", className: "dshpp-sec" },
        visited.more ? h(PurgifySection, { page: "more" }) : null
      ),
      tab === "drill" ? h(
        "div",
        { className: "dshpp-sec dshpp-page-drill" },
        __dshPurgeDrill && __dshPurgeDrill.CSS ? h("style", { "data-dsh-purge-drill": "1" }, __dshPurgeDrill.CSS) : null,
        readDrillAuth() ? h(__dshPurgeDrill.Panel, { embedded: true }) : h(
          "div",
          { className: "dshpp-card" },
          h("p", { className: "dshpp-muted" }, t("page.authRequired")),
          h(
            Btn,
            {
              kind: "primary",
              onClick: () => {
                setDock({ tab: "drill", authOpen: true });
                requestDrill("auth");
              }
            },
            t("page.auth")
          )
        )
      ) : null
    ),
    h(
      "footer",
      { className: "dshpp-page-foot" },
      false ? t("page.credit") : t("page.panelCredit")
    )
  );
}

// src/assets/sidebar-glyph.png
var sidebar_glyph_default = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAIUUlEQVR42t1baWxVRRT+3uOxtNUWpAWLIkrFBRAlSsRYd0KVRUJ/uIQqVuqCUaNxQYMmRoQQYzRxCQTcFVSIwahEJURFRDEhGkVEDOK+YK0NINTSls8/303Gce599953b1s6yeTe9+bOnHO+OXPOLGcyJNFFqReAwQB2AujoKiaynUyvH4BxAGYD2ADgFz1n6/9+nQ1AJmUNyEio0QCuAlAHoDTg+90AXgLwLIBNANpTR4BkGnkgyVqSq0m28L9pD8nFJKeSPEbPxfrfTNenxNt/clIN9SJZRfIWkq/z/2mHhDyWZLFPG8UCrYVkG8mGAHrZ7gCAJ/TtJLc6hP6G5F0SOheyzQGq20yyvw/N50luIXmb6Bd1JgBFJM8Q8S0OobeRvJvkCDEbtf1HSXaQXO5TXuug2SztOjMOGPk+yEg1x/uMU5J8h+QlJMtjCN3PeK+U6pPkKMe3OZI/CqBPSb7p4GUPycdJni87FBuAw0hWy4i1WkSa9P9lYYlYgA4heQHJZeq9V0mOU3sdJL/3AfJy0f/VAK6C5DQJ3ewAZBHJsyRPaAAyJDc51OwRksNjqFkfkieTnENyA91pGskn9D49wDaQZH3A8PQM8a9W+5skVygABssS75Xajy9A6PkOZprU++eI4UEkT1XZdpK9He3Nl3b8HtKg9pOtWiQ5WiRXKACGGMyWRBC6jOQEkvPEqJl+JHkfyRMdAvYi+bO+u8fRbn/DNlwU4EZducTgYUgcAMry+OIyMbXSodbrSF5BcqRPr3q5Wt+3yZDa5Q+rfJ48DEmuEN2yPHOCskIBKHWUDyV5kyyxndZL6MF+Y85hb1ZLvec5yk9Sux0C8gVDG7z0qfgZ6qhfmjQAx1vEW0k+RfJs9V4moq04zmhrmAOcNRJ4ndHTJaq3xOGhTkgbgAliaIuMXEmBU9H71LtrHeCNNfg4KWCMT5TNaRN/kQCIuhxuBZADsB/A5wD2FrAOGwBgrpbkcwCYy9I+AFYDOADgIQCbfdrYC2ANgN/EV2va+wEZo16hewm3iumdDgFrAVQKgIUhZMha/HXbDREv5QBcqfc7pVFe6g3gYb0/DqCpJ+0IeWkSgGFS3ZetsnvV+z8AuL2nbYnZPfyK1fslAuCAdpLO7YkAHAmgSttdDziMWi2Av7VhuhbACwDO0rDpEQDU6vkPgMsBFFvlqwAcDuBBAH9qH/EDAF8DmJI0EF0BwAoA3wA4BMBj2hm+zgKiRa5xKIAG/VcF4A0An+XZWO32APwEYCSAGgBfAugPYLHcYYPF0z8AngJwhDRgt3aYyw92L9ChCcxYADcA+FYasRTARzKUZmrWxKkUwAIAOw52ALzUDmARgDE6D9gH4HR5A5PHjTKK3wG4vyfMA+y0D8DrsgNvA9hllN0hgABgepzp7sEAQBZAvfz/M8a6YJwxFb5G64/U3SDFCHzK0khHAZio9/f0HCj3BwDLATwd5qAralnWZ56eDZjDp5FmC/T18v0A8KJmgzsBXB/QKWH56xUWgD/kp+Eg+lcKQycH4Gq1uVg91QDgQpWfDGBPSE3+y/r/gHHoui8sAK0Atuu9r1X2tVGPCU6NvYnNmxJ4qX7PlAbkU/usxR8s/jc6wAnVk2f6fF+e4Fn+dG2ArNTvd9Rz6zQMECLmoNxHHo//tqheoMhHA9o0FR0kv5xEmmCsAear3d0ALg057geLny8cgnr8F0cFYLWeMxwTlw/F2KgEhD9aewP7Retm/X96CNX30ijx85YjoGKGJU9oAL5So65FxyeqV5MAAJcZvTxZz3sMIxwm1Ygfl5Clav+rqBEildpJ3eXYGR6ondzGPAce+XJfHVt1aEe3jeS7EWIJIPqNaqPCsSO8S3JU+rXhpwGNWrWVAqh2uML3ZHgmFND7lRqb7coHNO7bI9qPcvHzp1VWLf5/kjyRhkA7gOfE1CyH23lS7zcWAMBcPffLkp8XxKhP8ug/6XDLs8T/c4GgBqjXSCPo4FDH6at3AFoVU/2bjJOduTHaqFLd361AC4hfL5hjZNwIkd6GkFMc5fXGQWVU5quNo7VNEce9l1cExAtMUdnOfHYqH5FZMjDbHEz2FQGSHB2R+TnGkdWAGMKPNgTs6wil2Sa+6wuNERqkhkhysg9AQYENfnm8zhfHxhC+t+hR9O3yycbQLUoiSmyJXNR2R+xO1ginWRkjXiiO+1xphL1kHcEW28XvkqTC5IZYsTx2ebkMGknWpRzZWWeE2biCKablOw2OGyc43zBarqCJiQbhupSFp+i5Qmk8r3J/0oGSfYxxtzBEEGNdisLX+nzzmso/jjK8ojAxJkQgswnCjISEnxFC+IuNb8akGSq70CA0IgQIy31ifsPk/qqfT/gqY86/MO1Y4axUzLMHfrPAGsMw7iU5KSKdSarnGbwan++GG0FTy+JEkcfpmQpDuDYx4TeHWGdpw7EBTGZVvtwKtRsUQvgmkod0Zrh8WBAystiNhlAbSJ5mzCxz+m2G0TaqXiak8BVdcV/ABKElwCZ4i6eZxvckuVmRoZutMNqZjsWNmUcYt1AKEj6JGyMVllDXhYjhrTfWEDTm9PV5BIfaZ1LCJ3VlpoLk+wZjq0IscIrU04/qWRTiJskqg8b7SQif5J2hLMkFVgTp1JjLXHtlN9WKCF3QXe4MufIpxoyRuks0OQYQOdXbasUhn9Jdb43Z+wQN1hjfKt+eCyH4JMd9pFlJ9nraAHj5CC1JbSBqHEDk9L8t+FK10+3vDQblI409BfMe4V0kj9Jzh+URFqjeQXNxMkw+VEOj2efeUBPJawu9B9idATBdYL1xTeZn/S7qAl5SvzwdlIoVBdLkd3bfGelfIQ46gMinIh4AAAAASUVORK5CYII=";

// src/state/preset-menu.js
function bindPresetMenu(doc, listPresets) {
  let turn = 0;
  let cleanup = () => {
  };
  function open(event) {
    const trigger = event.target.closest?.('button[aria-haspopup="menu"]');
    const label = trigger?.querySelector('[class$="_seatLabel"]');
    if (!label || trigger.getAttribute("aria-expanded") !== "false") return;
    const prefix = [...label.classList].find((x) => x.endsWith("_seatLabel"))?.slice(0, -"_seatLabel".length);
    if (!prefix || !trigger.classList.contains(prefix + "_seat")) return;
    const revision = ++turn;
    cleanup();
    doc.defaultView.setTimeout(async () => {
      if (revision !== turn || trigger.getAttribute("aria-expanded") !== "true")
        return;
      const menus = [...doc.querySelectorAll('[role="menu"]')].filter(
        (menu2) => menu2.getElementsByClassName(prefix + "_itemName").length
      );
      if (menus.length !== 1) return;
      const menu = menus[0];
      let rows;
      try {
        rows = (await listPresets())?.value?.presets;
      } catch {
        return;
      }
      if (!Array.isArray(rows) || revision !== turn || !menu.isConnected || trigger.getAttribute("aria-expanded") !== "true")
        return;
      const hidden = /* @__PURE__ */ new Set();
      function restore(button) {
        button.disabled = false;
        button.removeAttribute("data-purge-collapsed-alias");
        hidden.delete(button);
      }
      function reconcile() {
        const rendered = /* @__PURE__ */ new Map();
        for (const button of menu.querySelectorAll('button[role="menuitem"]')) {
          const name2 = button.getElementsByClassName(prefix + "_itemName")[0]?.textContent;
          const description = button.getElementsByClassName(
            prefix + "_itemDesc"
          )[0]?.textContent;
          const matches = rows.filter(
            (row) => row.name === name2 && row.description === description
          );
          if (matches.length === 1) rendered.set(button, matches[0]);
        }
        const collapse = /* @__PURE__ */ new Set();
        for (const [button, row] of rendered) {
          const suffix = /^unrestricted-child-([a-f0-9]{10})$/.exec(
            row.id
          )?.[1];
          const marker = " (legacy compat \xB7 " + suffix + ")";
          if (!suffix || !row.name?.endsWith(marker) || row.broken !== void 0 || row.isDefault || row.name === label.textContent || button.contains(doc.activeElement) || button.disabled && !hidden.has(button))
            continue;
          const canonical = row.name.slice(0, -marker.length);
          if (canonical.endsWith(" \xB7 Subtask") && [...rendered.values()].some(
            (other) => /^unrestricted-child-[a-f0-9]{10}$/.test(other.id) && other.name === canonical && other.description === row.description && other.broken === void 0
          ))
            collapse.add(button);
        }
        for (const button of hidden) if (!collapse.has(button)) restore(button);
        for (const button of collapse) {
          button.disabled = true;
          button.setAttribute("data-purge-collapsed-alias", "");
          hidden.add(button);
        }
      }
      reconcile();
      const observer = new doc.defaultView.MutationObserver(() => {
        if (!menu.isConnected || trigger.getAttribute("aria-expanded") !== "true")
          cleanup();
        else reconcile();
      });
      observer.observe(menu, {
        childList: true,
        subtree: true,
        characterData: true
      });
      observer.observe(trigger, {
        attributes: true,
        attributeFilter: ["aria-expanded"]
      });
      observer.observe(doc.body, { childList: true });
      cleanup = () => {
        observer.disconnect();
        for (const button of hidden) restore(button);
        cleanup = () => {
        };
      };
    });
  }
  doc.addEventListener("click", open, true);
  return () => {
    turn++;
    cleanup();
    doc.removeEventListener("click", open, true);
  };
}

// src/state/legacy-visibility.js
var ENTRY_CSS = ".dshp-launch,.dshp-hero-chip,.dshp-tab-chip,.dshp-dock{display:none!important}";
function installLegacyVisibility(doc = globalThis.document) {
  if (!doc?.head) return () => {
  };
  const style = doc.createElement("style");
  style.setAttribute("data-dsh-purge-panel-visibility", "1");
  style.textContent = ENTRY_CSS;
  doc.head.append(style);
  return () => style.remove();
}

// src/state/rewind-draft.js
var DRAFT_KEY = "dshp-rewind-draft:";
var ARM_KEY = "dshp-rewind-arm:";
var FILL_DELAYS = [0, 50, 180, 400, 800];
var ARM_TTL_MS = 45 * 1e3;
var seenAt = 0;
var host2 = null;
var workspace = null;
var conversation = null;
var pendingComposer = { sessionId: "", text: "", at: 0 };
var armedFill = { sessionId: "", text: "", at: 0 };
function storage() {
  try {
    return typeof window !== "undefined" ? window.sessionStorage : null;
  } catch {
    return null;
  }
}
function bindRewindHost(ctx) {
  host2 = ctx || null;
  workspace = ctx && ctx.uiWorkspace || null;
  conversation = ctx && ctx.conversation || null;
}
function hostSessions() {
  return host2 && host2.sessions || null;
}
function getRewindSeenAt() {
  return seenAt;
}
function noteRewindAt(at) {
  if (at) seenAt = at;
}
function currentSessionId2(sessions) {
  try {
    const selected = workspace?.selection?.getSnapshot?.()?.sessionId;
    if (typeof selected === "string" && selected) return selected;
  } catch {
  }
  try {
    const snap = (sessions?.list || host2?.sessions?.list)?.getSnapshot?.();
    if (typeof snap?.current === "string" && snap.current) return snap.current;
  } catch {
  }
  return "";
}
function sessionKnown(sessions, sessionId) {
  try {
    const snap = sessions?.list?.getSnapshot?.();
    if (!snap || !sessionId) return false;
    if (snap.byId && Object.prototype.hasOwnProperty.call(snap.byId, sessionId))
      return true;
    if (Array.isArray(snap.ids) && snap.ids.includes(sessionId)) return true;
  } catch {
  }
  return false;
}
function waitMs(ms) {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.setTimeout)
      window.setTimeout(resolve, ms);
    else setTimeout(resolve, ms);
  });
}
function isPluginDraft(text) {
  const value = String(text || "").trim();
  if (!value) return false;
  return /^\[MNEMON\]/i.test(value) || /MNEMON RUNTIME MEMORY SNAPSHOT/i.test(value) || /^MNEMON VIEW TOOLS/im.test(value);
}
function writeDraft(sessionId, text) {
  if (!sessionId) return;
  const value = isPluginDraft(text) ? "" : text || "";
  pendingComposer = { sessionId, text: value, at: Date.now() };
  try {
    storage()?.setItem(DRAFT_KEY + sessionId, value);
  } catch {
  }
}
function peekDraft(sessionId) {
  if (!sessionId) return "";
  if (pendingComposer.sessionId === sessionId && pendingComposer.text)
    return pendingComposer.text;
  try {
    return storage()?.getItem(DRAFT_KEY + sessionId) || "";
  } catch {
    return "";
  }
}
function clearStoredDraft(sessionId) {
  if (!sessionId) return;
  if (pendingComposer.sessionId === sessionId)
    pendingComposer = { sessionId: "", text: "", at: 0 };
  try {
    storage()?.removeItem(DRAFT_KEY + sessionId);
  } catch {
  }
  try {
    storage()?.removeItem(ARM_KEY + sessionId);
  } catch {
  }
}
function armComposerFill(sessionId, text) {
  if (!sessionId || !text || isPluginDraft(text)) return;
  const at = Date.now();
  armedFill = { sessionId, text, at };
  writeDraft(sessionId, text);
  try {
    storage()?.setItem(ARM_KEY + sessionId, String(at));
  } catch {
  }
}
function takeArmedFill(sessionId) {
  if (!sessionId) return "";
  let text = "";
  let at = 0;
  if (armedFill.sessionId === sessionId && armedFill.text) {
    text = armedFill.text;
    at = armedFill.at;
  } else {
    text = peekDraft(sessionId);
    try {
      at = Number(storage()?.getItem(ARM_KEY + sessionId) || 0);
    } catch {
      at = 0;
    }
  }
  if (!text || !at || Date.now() - at > ARM_TTL_MS) {
    if (text && (!at || Date.now() - at > ARM_TTL_MS))
      clearStoredDraft(sessionId);
    return "";
  }
  clearStoredDraft(sessionId);
  armedFill = { sessionId: "", text: "", at: 0 };
  return text;
}
function conversationFace() {
  if (conversation) return conversation;
  if (host2?.conversation) return host2.conversation;
  if (typeof host2?.get === "function") {
    try {
      return host2.get("conversation");
    } catch {
      return void 0;
    }
  }
  return void 0;
}
function conversationInput(sessionId) {
  try {
    const input = conversationFace()?.input;
    if (!input || !sessionId) return null;
    if (typeof input.shell === "function") {
      try {
        return input.shell(sessionId);
      } catch {
      }
    }
    const sessions = host2?.sessions;
    const actx = typeof sessions?.scope === "function" ? sessions.scope(sessionId) : void 0;
    if (typeof input.for === "function" && actx) return input.for(actx);
    return null;
  } catch {
    return null;
  }
}
function liveDraft(sessionId, inputActions) {
  try {
    const fromActions = inputActions?.state?.getSnapshot?.()?.draft;
    if (typeof fromActions === "string") return fromActions;
  } catch {
  }
  try {
    const draft = conversationInput(sessionId)?.state?.getSnapshot?.()?.draft;
    if (typeof draft === "string") return draft;
  } catch {
  }
  return "";
}
function hostSetDraft(sessionId, text) {
  if (!sessionId) return false;
  try {
    const input = conversationInput(sessionId);
    if (input && typeof input.setDraft === "function") {
      input.setDraft(text || "");
      return true;
    }
  } catch {
  }
  return false;
}
function fillComposer(inputActions, text) {
  if (inputActions && typeof inputActions.setDraft === "function") {
    try {
      inputActions.setDraft(text || "");
    } catch {
    }
  }
}
function scheduleComposerFill(sessionId, text, inputActions) {
  if (!sessionId || !text || isPluginDraft(text)) return () => {
  };
  let stopped = false;
  let filled = false;
  const timers = [];
  const setTimer = typeof window !== "undefined" && window.setTimeout ? (fn, ms) => window.setTimeout(fn, ms) : (fn, ms) => setTimeout(fn, ms);
  const clearTimer = typeof window !== "undefined" && window.clearTimeout ? (id) => window.clearTimeout(id) : (id) => clearTimeout(id);
  const tryFill = () => {
    if (stopped) return;
    const current = liveDraft(sessionId, inputActions);
    if (filled && current !== text) {
      stopped = true;
      return;
    }
    if (current && current !== text) {
      stopped = true;
      return;
    }
    fillComposer(inputActions, text);
    hostSetDraft(sessionId, text);
    filled = true;
  };
  for (const ms of FILL_DELAYS) timers.push(setTimer(tryFill, ms));
  return () => {
    stopped = true;
    for (const id of timers) {
      try {
        clearTimer(id);
      } catch {
      }
    }
  };
}
function scheduleEchoClear(sessionId, inputActions) {
  if (!sessionId) return () => {
  };
  let last = "";
  let stopped = false;
  const timers = [];
  const setTimer = typeof window !== "undefined" && window.setTimeout ? (fn, ms) => window.setTimeout(fn, ms) : (fn, ms) => setTimeout(fn, ms);
  const clearTimer = typeof window !== "undefined" && window.clearTimeout ? (id) => window.clearTimeout(id) : (id) => clearTimeout(id);
  const tryClear = () => {
    if (stopped || !last) return;
    const current = String(liveDraft(sessionId, inputActions) || "").trim();
    if (!current) {
      stopped = true;
      return;
    }
    if (current !== last) return;
    fillComposer(inputActions, "");
    hostSetDraft(sessionId, "");
    clearStoredDraft(sessionId);
    stopped = true;
  };
  apiJson("/dsh-purge/last-user?sessionId=" + encodeURIComponent(sessionId)).then((data) => {
    if (stopped) return;
    last = String(data?.text || "").trim();
    if (!last || isPluginDraft(last)) return;
    tryClear();
    for (const ms of [0, 50, 180, 400]) timers.push(setTimer(tryClear, ms));
  }).catch(() => {
  });
  return () => {
    stopped = true;
    for (const id of timers) {
      try {
        clearTimer(id);
      } catch {
      }
    }
  };
}
async function dropInheritedQueue(sessions, sessionId) {
  if (!sessions || !sessionId) return;
  const drop = async () => {
    try {
      const actx = typeof sessions.scope === "function" ? sessions.scope(sessionId) : void 0;
      const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : void 0;
      const queue = face?.getSnapshot?.()?.queue || [];
      for (const item of queue) {
        const id = item?.id || item?.itemId;
        if (!id) continue;
        try {
          await face.updateQueue?.(id, { kind: "remove" });
        } catch {
        }
      }
    } catch {
    }
  };
  await drop();
  if (typeof window !== "undefined" && window.setTimeout)
    window.setTimeout(() => {
      drop();
    }, 80);
}
async function openRewoundSession(sessions, sessionId) {
  if (!sessionId) return;
  let lastError = null;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    if (sessions && typeof sessions.refresh === "function" && !sessionKnown(sessions, sessionId)) {
      try {
        await sessions.refresh();
      } catch (error) {
        lastError = error;
      }
    }
    const known = sessionKnown(sessions, sessionId);
    if (known || typeof sessions?.open === "function") {
      try {
        if (workspace && typeof workspace.openSession === "function") {
          workspace.openSession(sessionId);
        } else if (typeof sessions?.open === "function") {
          sessions.open(sessionId);
        } else {
          throw new Error("Cannot reopen the session after the rewind");
        }
        const selected = workspace?.selection?.getSnapshot?.()?.sessionId;
        if (!workspace || selected === sessionId) {
          await dropInheritedQueue(sessions, sessionId);
          if (typeof window !== "undefined" && window.setTimeout)
            window.setTimeout(() => {
              dropInheritedQueue(sessions, sessionId);
            }, 250);
          return;
        }
      } catch (error) {
        lastError = error;
      }
    }
    await waitMs(120);
  }
  throw new Error(
    lastError && lastError.message || "The session did not open after the rewind"
  );
}

// src/components/rewind.js
function RewindDraftSync({ sessionId: slotSession, inputActions }) {
  const sessionId = slotSession || currentSessionId2(hostSessions());
  useEffect(() => {
    if (!sessionId) return;
    const armed = takeArmedFill(sessionId);
    if (armed) {
      scheduleComposerFill(sessionId, armed, inputActions);
      return;
    }
    scheduleEchoClear(sessionId, inputActions);
  }, [sessionId, inputActions]);
  return null;
}
function installRewindWatch(ctx) {
  const sessions = ctx && ctx.sessions || hostSessions();
  if (!sessions) return () => {
  };
  const tick = async () => {
    try {
      const data = await apiJson("/dsh-purge/rewind");
      if (!data || !data.sessionId || !data.at || data.at <= getRewindSeenAt())
        return;
      noteRewindAt(data.at);
      const current = currentSessionId2(sessions);
      if (current && current !== data.parentId) return;
      const text = isPluginDraft(data.text) ? "" : data.text || "";
      armComposerFill(data.sessionId, text);
      scheduleComposerFill(data.sessionId, text);
      await openRewoundSession(sessions, data.sessionId);
      scheduleComposerFill(data.sessionId, text);
    } catch {
    }
  };
  const timer = typeof window !== "undefined" && window.setInterval ? window.setInterval(tick, 1200) : null;
  return () => {
    if (timer && typeof window !== "undefined" && window.clearInterval)
      window.clearInterval(timer);
  };
}
function installRewindDraftSync(ctx) {
  bindRewindHost(ctx);
  ctx.slots.inject(
    "conversation.input.right",
    () => ctx.slots.register(
      {
        name: "conversation.input.right",
        id: "dsh-purge-draft-sync",
        order: 20,
        inject: (sessionId) => ({ sessionId })
      },
      RewindDraftSync
    )
  );
  ctx.effect(() => installRewindWatch(ctx), "dsh-purge: rewind watch");
}

// src/components/welcome.js
var rd3 = __toESM(require("react-dom"), 1);

// src/styles/welcome.css
var welcome_default = "/* The first-run dialog is rendered before any settings page. It must own its\n   styles and cannot depend on the optional drill vendor stylesheet. */\n.dshpp-welcome-mask {\n  position: fixed;\n  inset: 0;\n  z-index: 2147483000;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n  overflow: auto;\n  box-sizing: border-box;\n  background: rgb(0 0 0 / 35%);\n  color: var(--dsw-alias-label-primary, #171717);\n  font-family: inherit;\n  font-size: 14px;\n  line-height: 1.6;\n  text-align: left;\n}\n.dshpp-welcome-card {\n  width: min(600px, 100%);\n  max-height: calc(100dvh - 48px);\n  overflow: auto;\n  box-sizing: border-box;\n  padding: 24px;\n  border: 1px solid var(--dsw-alias-border-l1, #ddd);\n  border-radius: 16px;\n  background: var(--dsw-alias-bg-layer-1, #fff);\n  box-shadow: 0 16px 64px rgb(0 0 0 / 18%);\n}\n.dshpp-welcome-card h2 {\n  margin: 0 0 6px;\n  font: inherit;\n  font-size: 20px;\n  font-weight: 600;\n}\n.dshpp-welcome-card h3 {\n  margin: 16px 0 6px;\n  font: inherit;\n  font-weight: 600;\n}\n.dshpp-welcome-lead {\n  color: var(--dsw-alias-label-secondary, #666);\n}\n.dshpp-welcome-warn {\n  margin: 16px 0;\n  padding: 12px;\n  border-radius: 8px;\n  background: var(--dsw-alias-bg-layer-2, #f5f5f5);\n}\n.dshpp-welcome-legal p {\n  margin: 10px 0;\n}\n.dshpp-welcome-legal a {\n  color: var(--dsw-alias-label-brand, #436ee8);\n  overflow-wrap: anywhere;\n}\n.dshpp-welcome-check {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  margin-top: 20px;\n  cursor: pointer;\n}\n.dshpp-welcome-check input {\n  flex: 0 0 auto;\n  width: 16px;\n  height: 16px;\n  margin: 4px 0 0;\n  accent-color: var(--dsw-alias-label-brand, #436ee8);\n}\n.dshpp-welcome-ops {\n  display: flex;\n  justify-content: flex-end;\n  margin-top: 20px;\n}\n.dshpp-welcome-ops button {\n  min-height: 36px;\n  padding: 8px 16px;\n  border: 0;\n  border-radius: 8px;\n  background: var(--dsw-alias-label-primary, #171717);\n  color: var(\n    --dsw-alias-label-primary-inverted,\n    var(--dsw-alias-bg-layer-1, #fff)\n  );\n  font: inherit;\n  cursor: pointer;\n}\n.dshpp-welcome-ops button:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n.dshpp-welcome-ops button:focus-visible,\n.dshpp-welcome-check input:focus-visible {\n  outline: 2px solid var(--dsw-alias-label-brand, #436ee8);\n  outline-offset: 3px;\n}\n@media (max-height: 600px) {\n  .dshpp-welcome-mask {\n    padding: 12px;\n  }\n  .dshpp-welcome-card {\n    max-height: calc(100dvh - 24px);\n    padding: 18px;\n  }\n}\n\n/* Phone WebViews can put native navigation over the top-left of the page.\n   Reserve its row; keep a single scroll region for long notice text. */\n@media (max-width: 600px) and (min-height: 500px) {\n  .dshpp-welcome-mask {\n    padding: max(76px, env(safe-area-inset-top)) 12px\n      max(20px, env(safe-area-inset-bottom));\n    grid-template: minmax(0, 1fr) / minmax(0, 1fr);\n  }\n  .dshpp-welcome-card {\n    display: grid;\n    grid-template-rows: auto minmax(0, 1fr) auto auto;\n    max-height: 100%;\n    padding: 16px;\n  }\n  .dshpp-welcome-copy {\n    overflow: auto;\n    overscroll-behavior: contain;\n  }\n  .dshpp-welcome-check,\n  .dshpp-welcome-ops {\n    margin-top: 10px;\n  }\n}\n\n/* On touch and narrow screens the notice occupies the plugin page only. */\n.dshpp-welcome-mask.is-inline {\n  position: relative;\n  inset: auto;\n  z-index: auto;\n  padding: 12px;\n  background: transparent;\n}\n";

// src/components/welcome.js
var WELCOME_KEY = "dsh-purge-user-notice-v1";
function readWelcomeAck() {
  try {
    return window.localStorage.getItem(WELCOME_KEY) === "1";
  } catch {
    return false;
  }
}
function writeWelcomeAck() {
  try {
    window.localStorage.setItem(WELCOME_KEY, "1");
  } catch {
  }
}
function WelcomeNotice(props = {}) {
  const t = useT();
  const [open, setOpen] = useState(() => !readWelcomeAck());
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (!open) return;
    let mounted = true;
    apiJson("/dsh-purge/notice-v1").then((result) => {
      if (mounted && result?.accepted === true) setOpen(false);
    }).catch(() => {
    });
    return () => {
      mounted = false;
    };
  }, [open]);
  if (!open) return props.children || null;
  const repo = props.repo || t("welcome.repo");
  const node = h(
    "div",
    {
      className: props.inline ? "dshpp-welcome-mask is-inline" : "dshpp-welcome-mask",
      role: "dialog",
      "aria-modal": props.inline ? void 0 : "true",
      "aria-labelledby": "dshpp-welcome-title"
    },
    h("style", null, welcome_default),
    h(
      "div",
      { className: "dshpp-welcome-card" },
      h("h2", { id: "dshpp-welcome-title" }, t("welcome.title")),
      h(
        "div",
        { className: "dshpp-welcome-copy", tabIndex: 0 },
        h("div", { className: "dshpp-welcome-lead" }, t("welcome.lead")),
        h("div", { className: "dshpp-welcome-warn" }, t("welcome.warn")),
        h(
          "div",
          { className: "dshpp-welcome-legal" },
          h("p", null, t("welcome.body")),
          h(
            "p",
            null,
            h(
              "a",
              {
                href: repo,
                target: "_blank",
                rel: "noopener noreferrer"
              },
              repo
            )
          ),
          h("h3", null, t("welcome.bans")),
          h("p", null, t("welcome.ban1")),
          h("p", null, t("welcome.ban2")),
          h("p", null, t("welcome.ban3"))
        )
      ),
      h(
        "div",
        { className: "dshpp-welcome-checks" },
        h(
          "label",
          { className: "dshpp-welcome-check" },
          h("input", {
            type: "checkbox",
            checked,
            onChange: (e) => setChecked(!!(e && e.target && e.target.checked))
          }),
          h("span", null, t("welcome.check"))
        )
      ),
      h(
        "div",
        { className: "dshpp-welcome-ops" },
        h(
          "button",
          {
            type: "button",
            className: "primary",
            disabled: !checked,
            onClick: () => {
              if (!checked) return;
              writeWelcomeAck();
              void apiJson("/dsh-purge/notice-v1", {
                method: "POST",
                headers: { "x-purge-notice": "v1" }
              }).catch(() => {
              });
              setOpen(false);
            }
          },
          t("welcome.ok")
        )
      )
    )
  );
  if (!props.inline && rd3?.createPortal && typeof document !== "undefined" && document.body)
    return rd3.createPortal(node, document.body);
  return node;
}

// src/state/redteam-mode.js
function isRedteamPresetId(value) {
  const text = String(value || "").trim();
  if (!text) return false;
  if (text === "redteam") return true;
  if (/^red[\s_-]*team$/i.test(text)) return true;
  const label = text.replace(/\u4e0d\u662f\u7ea2\u961f/g, "").replace(/\u975e\u7ea2\u961f/g, "");
  if (/\u7ea2\u961f/.test(label)) return true;
  return false;
}
function readSessionAgentPreset(sess) {
  if (!sess || typeof sess !== "object") return "";
  try {
    const pv = sess.projectionValues;
    if (pv && typeof pv.agentPreset === "string") return pv.agentPreset;
  } catch {
  }
  try {
    if (typeof sess.agentPreset === "string") return sess.agentPreset;
  } catch {
  }
  try {
    const header = sess.header;
    if (header && typeof header.agentPreset === "string")
      return header.agentPreset;
  } catch {
  }
  return "";
}
function isRedteamModeActive() {
  try {
    const sessions = hostSessions();
    const sid = currentSessionId2(sessions);
    if (sid && sessions) {
      try {
        const snap = typeof sessions.list?.getSnapshot === "function" ? sessions.list.getSnapshot() : null;
        const sess = snap && snap.byId ? snap.byId[sid] : null;
        if (isRedteamPresetId(readSessionAgentPreset(sess))) return true;
      } catch {
      }
      try {
        const actx = typeof sessions.scope === "function" ? sessions.scope(sid) : void 0;
        const face = typeof sessions.sessionOf === "function" ? sessions.sessionOf(actx) : void 0;
        const faceSnap = face && typeof face.getSnapshot === "function" ? face.getSnapshot() : face;
        if (isRedteamPresetId(readSessionAgentPreset(faceSnap))) return true;
      } catch {
      }
    }
  } catch {
  }
  if (typeof document === "undefined" || !document.querySelector) return false;
  try {
    const semantic = document.querySelector(
      "[data-agent-preset='redteam'], [data-preset-id='redteam'], [data-mode='redteam']"
    );
    if (semantic) return true;
    const nodes = document.querySelectorAll(
      "[class*='seat' i][class*='label' i], [class*='seatLabel' i], button[class*='seat' i], [role='button'][class*='seat' i]"
    );
    for (const el of nodes) {
      const text = String(el.textContent || "").replace(/\s+/g, " ").trim();
      if (/\u7ea2\u961f\u6a21\u5f0f/.test(text) || /^RedTeam\b/i.test(text))
        return true;
    }
  } catch {
  }
  try {
    const labels = document.querySelectorAll(
      "[class*='label' i][class*='preset' i], [class*='presetLabel' i], [title*='\u7EA2\u961F'], [title*='RedTeam']"
      // i18n: escaped host-language matcher (behavior unchanged)
    );
    for (const el of labels) {
      const text = String(el.textContent || "").trim();
      if (/\u7ea2\u961f\u6a21\u5f0f/.test(text) || /^RedTeam\b/i.test(text))
        return true;
      if (isRedteamPresetId(text)) return true;
    }
  } catch {
  }
  return false;
}
function looksLikeSendControl(el) {
  if (!el || el.nodeType !== 1) return false;
  const btn = el.closest("button, [role='button']");
  if (!btn) return false;
  if (btn.closest(".dshp-dock, .dshp-auth-mask, .rt-dock, .dshp-env-gate"))
    return false;
  const label = [
    btn.getAttribute("aria-label"),
    btn.getAttribute("title"),
    btn.getAttribute("data-testid"),
    btn.textContent
  ].filter(Boolean).join(" ");
  if (/\u505c\u6b62|Stop/i.test(label) && !/\u53d1\u9001|Send/i.test(label))
    return false;
  if (/\u53d1\u9001|Submit|Send(?!\s*feedback)/i.test(label)) return true;
  try {
    const card = btn.closest("[data-composer-card], [data-composer-seat]");
    if (card) {
      const cls = String(btn.className || "");
      if (/primary/i.test(cls) && btn.querySelector("svg")) return true;
    }
  } catch {
  }
  if (btn.type === "submit") {
    const form = btn.closest("form");
    if (form && form.querySelector("textarea, [contenteditable='true']"))
      return true;
  }
  return false;
}

// src/components/env-gate.js
function fetchEnvAdaptStatus() {
  return fetch(apiUrl("/redteam/api"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ op: "platformEnvAdaptStatus" })
  }).then((r) => r.json()).catch(() => null);
}
function EnvironmentDialog({ title, onDismiss, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return h(
    "dialog",
    {
      ref,
      className: "dshp-env-gate dshpp-env-dialog",
      "aria-label": title,
      onCancel: (event) => {
        event.preventDefault();
        onDismiss();
      }
    },
    h(
      "section",
      { className: "dshpp-auth-modal" },
      h("h2", null, title),
      children
    )
  );
}
function EnvAdaptSendGate() {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [confirmSkip, setConfirmSkip] = useState(false);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const cacheRef = useRef({ at: 0, ready: false });
  const refresh = useCallback(async () => {
    const r = await fetchEnvAdaptStatus();
    const ready = !!(r && r.ready);
    cacheRef.current = {
      at: Date.now(),
      ready,
      skipped: !!(r && r.skipped)
    };
    setStatus(r);
    return r;
  }, []);
  const blockAndOpen = useCallback(() => {
    setConfirmSkip(false);
    refresh();
    if (!readDrillAuth()) {
      setOpen(false);
      requestDrillEnv();
      return true;
    }
    setOpen(true);
    return true;
  }, [refresh]);
  const mustBlockSubmit = useCallback(() => {
    if (!isRedteamModeActive()) return false;
    const cached = cacheRef.current;
    if (!cached.at || Date.now() - cached.at > 2500) {
      refresh().catch(() => {
      });
    }
    if (cached.ready) return false;
    blockAndOpen();
    return true;
  }, [blockAndOpen, refresh]);
  useEffect(() => {
    const patched = /* @__PURE__ */ new WeakMap();
    const patchedShells = [];
    const patchShell = (shell) => {
      if (!shell || patched.has(shell)) return;
      if (typeof shell.submit !== "function") return;
      const origSubmit = shell.submit;
      const origActionsSubmit = shell.actions && typeof shell.actions.submit === "function" ? shell.actions.submit : null;
      patched.set(shell, { origSubmit, origActionsSubmit });
      patchedShells.push(shell);
      const bound2 = origSubmit.bind(shell);
      shell.submit = function gatedSubmit(mode) {
        try {
          if (mustBlockSubmit()) return;
        } catch {
        }
        return bound2(mode);
      };
      if (shell.actions && typeof shell.actions === "object") {
        shell.actions.submit = () => shell.submit("queue");
      }
    };
    const tick = () => {
      try {
        const sessions = hostSessions();
        const sid = currentSessionId2(sessions);
        if (!sid) return;
        patchShell(conversationInput(sid));
      } catch {
      }
    };
    tick();
    const iv = typeof window !== "undefined" && window.setInterval ? window.setInterval(tick, 400) : null;
    return () => {
      if (iv && typeof window !== "undefined" && window.clearInterval)
        window.clearInterval(iv);
      for (const shell of patchedShells) {
        const info = patched.get(shell);
        if (!info) continue;
        try {
          shell.submit = info.origSubmit;
        } catch {
        }
        if (info.origActionsSubmit && shell.actions) {
          try {
            shell.actions.submit = info.origActionsSubmit;
          } catch {
          }
        }
      }
      patchedShells.length = 0;
    };
  }, [mustBlockSubmit]);
  useEffect(() => {
    let alive = true;
    const tick = () => {
      if (!alive) return;
      try {
        if (!isRedteamModeActive()) return;
      } catch {
        return;
      }
      refresh();
    };
    tick();
    const iv = typeof window !== "undefined" && window.setInterval ? window.setInterval(tick, 5e3) : null;
    return () => {
      alive = false;
      if (iv && typeof window !== "undefined" && window.clearInterval)
        window.clearInterval(iv);
    };
  }, [refresh]);
  useEffect(() => {
    if (typeof document === "undefined" || !document.addEventListener)
      return void 0;
    const onPointer = (e) => {
      if (!looksLikeSendControl(e.target)) return;
      if (!mustBlockSubmit()) return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function")
        e.stopImmediatePropagation();
    };
    const onKey = (e) => {
      if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
      const target = e.target;
      const inComposer = target && target.closest && target.closest(
        "[data-composer-card], [data-composer-seat], [contenteditable='true'], textarea"
      );
      if (!inComposer) return;
      if (target.closest && target.closest(".dshp-dock, .dshp-auth-mask, .rt-dock, .dshp-env-gate"))
        return;
      if (!mustBlockSubmit()) return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function")
        e.stopImmediatePropagation();
    };
    document.addEventListener("pointerdown", onPointer, true);
    document.addEventListener("click", onPointer, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("click", onPointer, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [mustBlockSubmit]);
  if (!open) return null;
  const message = status && status.message || t("envGate.lead");
  return h(
    EnvironmentDialog,
    { title: t("envGate.title"), onDismiss: () => setOpen(false) },
    h("div", { style: { fontSize: 13, lineHeight: 1.55 } }, message),
    h(
      "div",
      {
        style: {
          fontSize: 12,
          color: "var(--dsw-alias-label-secondary,#999)",
          lineHeight: 1.5
        }
      },
      t("envGate.kaliHint")
    ),
    confirmSkip ? h("div", { className: "dshpp-auth-warn" }, t("envGate.skipConfirm")) : null,
    h(
      "div",
      { className: "dshpp-auth-ops" },
      confirmSkip ? [
        h(
          "button",
          {
            key: "no",
            type: "button",
            onClick: () => setConfirmSkip(false)
          },
          t("envGate.skipNo")
        ),
        h(
          "button",
          {
            key: "yes",
            type: "button",
            className: "primary",
            disabled: busy,
            onClick: () => {
              setBusy(true);
              fetch(apiUrl("/redteam/api"), {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  op: "platformEnvAdaptSkip",
                  skip: true
                })
              }).then((r) => r.json()).then((r) => {
                setBusy(false);
                cacheRef.current = {
                  at: Date.now(),
                  ready: true,
                  skipped: true
                };
                setStatus(r);
                setOpen(false);
                setConfirmSkip(false);
              }).catch(() => {
                setBusy(false);
                cacheRef.current = {
                  at: Date.now(),
                  ready: true,
                  skipped: true
                };
                setOpen(false);
              });
            }
          },
          t("envGate.skipYes")
        )
      ] : [
        h(
          "button",
          {
            key: "skip",
            type: "button",
            onClick: () => setConfirmSkip(true)
          },
          t("envGate.skip")
        ),
        h(
          "button",
          {
            key: "go",
            type: "button",
            className: "primary",
            onClick: () => {
              setOpen(false);
              requestDrillEnv();
            }
          },
          t("envGate.go")
        )
      ]
    )
  );
}

// src/entry.js
var name = false ? "dsh-purge-community" : "dsh-purge-panel";
var inject = ["slots", "locale"];
function PurgeIcon({ size = 20 } = {}) {
  return h(
    "svg",
    {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.6,
      "aria-hidden": true
    },
    h("path", { d: "M4 7h16M4 17h16" }),
    h("circle", { cx: 9, cy: 7, r: 3, fill: "none" }),
    h("circle", { cx: 15, cy: 17, r: 3, fill: "none" })
  );
}
function PurgeGlyphIcon({ size = 16 } = {}) {
  const paint = {
    width: size,
    height: size,
    display: "block",
    backgroundColor: "currentColor",
    maskImage: `url("${sidebar_glyph_default}")`,
    WebkitMaskImage: `url("${sidebar_glyph_default}")`,
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center"
  };
  return h("span", { "aria-hidden": true, style: paint });
}
function useCompactNotice() {
  const query = "(max-width: 720px), (pointer: coarse)";
  const [compact, setCompact] = import_react.default.useState(
    () => !!window.matchMedia?.(query).matches
  );
  import_react.default.useEffect(() => {
    const media = window.matchMedia?.(query);
    if (!media) return;
    const update = () => setCompact(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return compact;
}
function NoticePage() {
  if (!useCompactNotice()) return h(PurgePage);
  return h(
    WelcomeNotice,
    {
      inline: true,
      repo: false ? "https://github.com/boudywho/dsh-purge-en" : void 0
    },
    h(PurgePage)
  );
}
function DetailSettings({ view } = {}) {
  if (view === "summary")
    return h("span", null, "Purge \xB7 1.1.2");
  return h("div", { className: "dshpp-detail-settings" }, h(NoticePage));
}
function PanelOverlays() {
  const st = useDock();
  const compact = useCompactNotice();
  return h(
    import_react.default.Fragment,
    null,
    h("style", null, PURGE_CSS),
    compact ? null : h(WelcomeNotice, {
      repo: false ? "https://github.com/boudywho/dsh-purge-en" : void 0
    }),
    h(EnvAdaptSendGate),
    h(CompactionGuardNotice),
    st.authOpen ? h(AuthGate, { pending: st.pending }) : null
  );
}
function apply(ctx) {
  ctx.effect(() => installLegacyVisibility(), "panel legacy visibility");
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "panel locale");
  const t = ctx.locale.bind(NS);
  setTranslate(t);
  if (false) {
    ctx.effect(() => {
      let alive = true;
      apiJson("/dsh-purge/lifecycle").then((result) => {
        if (alive && result?.ok && !result.paused && !result.resume_restart_required)
          installRuntime(ctx);
      }).catch((error) => {
        if (alive && error.status === 404) installRuntime(ctx);
      });
      return () => {
        alive = false;
      };
    }, "panel lifecycle");
  } else installRuntime(ctx);
  ctx.slots.inject(
    "sidebar.panellist",
    () => ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: "dsh-purge",
        order: 30,
        label: "Purge",
        inject: () => ({ t })
      },
      PurgeGlyphIcon
    )
  );
  ctx.slots.inject(
    "main",
    () => ctx.slots.register(
      {
        name: "main",
        key: "dsh-purge",
        inject: () => ({ t })
      },
      NoticePage
    )
  );
  ctx.slots.inject(
    "plugins.bundle.config",
    () => ctx.slots.register(
      {
        name: "plugins.bundle.config",
        key: false ? "dsh-purge-community" : "dsh-purge-panel",
        inject: () => ({ t })
      },
      DetailSettings
    )
  );
  ctx.slots.inject(
    "plugins.row.config",
    () => ctx.slots.register(
      {
        name: "plugins.row.config",
        key: name + "#" + (false ? "dsh-purge" : "dsh-purge-panel"),
        inject: () => ({ t })
      },
      DetailSettings
    )
  );
}
function installRuntime(ctx) {
  ctx.inject(["sessions", "uiWorkspace"], (host3) => {
    host3.effect(() => bindSessionContext(host3), "panel session context");
  });
  ctx.inject(
    ["remote", "remote.agentPresets"],
    (host3) => host3.effect(
      () => bindPresetMenu(document, () => host3.remote.agentPresets.list()),
      "preset menu aliases"
    )
  );
  ctx.effect(startGrantSync, "panel grant sync");
  ctx.inject(
    ["sessions", "uiWorkspace", "conversation"],
    (host3) => installRewindDraftSync(host3)
  );
  ctx.slots.inject(
    "shell.overlay",
    () => ctx.slots.register(
      {
        name: "shell.overlay",
        id: "dsh-purge-panel-overlays",
        order: 60
      },
      PanelOverlays
    )
  );
}

return module.exports;
}});})();
