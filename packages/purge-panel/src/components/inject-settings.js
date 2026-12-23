import { h, useEffect, useRef, useState } from "../shared/react.js";
import { useT } from "../shared/locale.js";
import { apiJson } from "../api/client.js";
import { noticeNode } from "./primitives.js";

const LAYERS = ["main", "boost", "protocol"];

// Comma- or newline-separated text -> string array
function parseList(text) {
  return String(text || "")
    .split(/[\n,\uFF0C]/) // i18n: escaped host-language matcher (behavior unchanged)
    .map((s) => s.trim())
    .filter(Boolean);
}

function listText(list) {
  return Array.isArray(list) ? list.join(", ") : "";
}

// Write the config returned by the server into the form state
function applyConfig(cfg, setters) {
  const sessions = listText(cfg.excludeSessions);
  setters.setEnabled(cfg.enabled !== false);
  setters.setSessionsText(sessions);
  setters.setRoutes({
    excludeProviders: listText(cfg.excludeProviders),
    excludeModels: listText(cfg.excludeModels),
  });
  setters.setLayered(!!cfg.layers);
  setters.setLayers(
    cfg.layers
      ? {
          main: cfg.layers.main !== false,
          boost: cfg.layers.boost !== false,
          protocol: cfg.layers.protocol !== false,
        }
      : { main: true, boost: true, protocol: true },
  );
  setters.lastSavedSessions.current = sessions;
}

/**
 * Injection layer settings.
 *
 * Writes go through the host configEditor (the official Loader path); there is no hand-edited-file fallback.
 * When the host does not provide that service this says so explicitly instead of failing silently.
 */
export function InjectSettings() {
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
    protocol: true,
  });
  const [layered, setLayered] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Remember the list values written last, so a blur with no change does not trigger Loader reconciliation.
  const lastSavedSessions = useRef("");
  const revision = useRef();

  const setters = {
    setEnabled,
    setSessionsText,
    setRoutes,
    setLayers,
    setLayered,
    lastSavedSessions,
  };

  useEffect(() => {
    let active = true;
    setNotice({ kind: "idle", text: "" });
    apiJson("/dsh-purge/inject-config")
      .then((d) => {
        if (!active) return;
        applyConfig(verifiedConfig(d), setters);
        setReady(true);
      })
      .catch((e) => {
        if (!active) return;
        setNotice({
          kind: "error",
          text: t("inject.readError", { error: e.message || String(e) }),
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
        body: JSON.stringify({ ...patch, expectedRevision: revision.current }),
      });
      const confirmed = verifiedConfig(d);
      for (const field of ["excludeProviders", "excludeModels"]) {
        if (
          patch[field] &&
          listText(confirmed[field]) !== listText([...new Set(patch[field])])
        )
          throw new Error(t("inject.invalid"));
      }
      applyConfig(confirmed, setters);
      setNotice({ kind: "ok", text: t("inject.saved") });
    } catch (e) {
      const msg = String(e && e.message ? e.message : e);
      // configEditor being unavailable is a missing host capability, not a user error, so it gets its own hint.
      const hint = /configEditor service unavailable/i.test(msg)
        ? " " + t("inject.noHost")
        : "";
      // Re-read after an ambiguous save. Never retry the POST or guess the value.
      setReady(false);
      setNotice({ kind: "error", text: msg + hint });
    } finally {
      setBusy(false);
    }
  }

  // A disabled checked switch used to imply that injection was on even
  // when the host rejected the very first read. Only show confirmed values.
  if (!ready)
    return h(
      "section",
      { className: "dshpp-composer-settings" },
      h("h3", null, t("inject.title")),
      notice.kind === "error"
        ? h(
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
                },
              },
              t("inject.retry"),
            ),
          )
        : h("p", { role: "status" }, t("inject.loading")),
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
        onChange: (e) => save({ enabled: e.target.checked }),
      }),
    ),

    notice.text ? noticeNode(notice) : null,
    !enabled ? h("p", { className: "dshpp-note" }, t("inject.off")) : null,
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.layers")),
    h(
      "p",
      { style: { opacity: 0.75, margin: "0 0 8px", fontSize: "0.9em" } },
      layered ? t("inject.layersHint") : t("inject.layersUnset"),
    ),
    ...LAYERS.map((layer) =>
      h(
        "label",
        { className: "dshpp-setting-row", key: layer },
        t("inject.layer." + layer),
        h("input", {
          type: "checkbox",
          role: "switch",
          checked: layers[layer],
          disabled,
          onChange: (e) => save({ layers: { [layer]: e.target.checked } }),
        }),
      ),
    ),

    h("p", { className: "dshpp-hint" }, t("page.selectScope")),
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.sessions")),
    h(
      "p",
      { style: { opacity: 0.75, margin: "0 0 6px", fontSize: "0.9em" } },
      t("inject.sessionsHint"),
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
      },
    }),
    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.routes")),
    h("p", { className: "dshpp-hint" }, t("inject.routesHint")),
    ...Object.entries(routes).map(([field, value]) =>
      h(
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
          },
        }),
      ),
    ),
  );
}
