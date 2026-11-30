import { h, useEffect, useRef, useState } from "../shared/react.js";
import { useT } from "../shared/locale.js";
import { apiJson } from "../api/client.js";
import { noticeNode } from "./primitives.js";

const LAYERS = ["main", "boost", "protocol"];

// Comma- or newline-separated text -> string array
function parseList(text) {
  return String(text || "")
    .split(/[\n,\uFF0C]/)  // i18n: escaped host-language matcher (behavior unchanged)
    .map((s) => s.trim())
    .filter(Boolean);
}

function listText(list) {
  return Array.isArray(list) ? list.join(", ") : "";
}

// Write the config returned by the server into the form state
function applyConfig(cfg, setters) {
  const presets = listText(cfg.excludePresets);
  const sessions = listText(cfg.excludeSessions);
  setters.setEnabled(cfg.enabled !== false);
  setters.setPresetsText(presets);
  setters.setSessionsText(sessions);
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
  setters.lastSavedPresets.current = presets;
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
  const [enabled, setEnabled] = useState(true);
  const [presetsText, setPresetsText] = useState("");
  const [sessionsText, setSessionsText] = useState("");
  const [layers, setLayers] = useState({
    main: true,
    boost: true,
    protocol: true,
  });
  const [layered, setLayered] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // Remember the list values written last, so a blur with no change does not trigger Loader reconciliation.
  const lastSavedPresets = useRef("");
  const lastSavedSessions = useRef("");

  const setters = {
    setEnabled,
    setPresetsText,
    setSessionsText,
    setLayers,
    setLayered,
    lastSavedPresets,
    lastSavedSessions,
  };

  useEffect(() => {
    let active = true;
    setNotice({ kind: "idle", text: "" });
    apiJson("/dsh-purge/inject-config").then(
      (d) => {
        if (!active) return;
        applyConfig((d && d.config) || {}, setters);
        setReady(true);
      },
      (e) => {
        if (!active) return;
        setNotice({
          kind: "error",
          text: String(e && e.message ? e.message : e),
        });
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  async function save(patch) {
    setBusy(true);
    setNotice({ kind: "idle", text: "" });
    try {
      const d = await apiJson("/dsh-purge/inject-config", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (d && d.ok === false) throw new Error(d.error || "save failed");
      applyConfig((d && d.config) || {}, setters);
      setNotice({ kind: "ok", text: t("inject.saved") });
    } catch (e) {
      const msg = String(e && e.message ? e.message : e);
      // configEditor being unavailable is a missing host capability, not a user error, so it gets its own hint.
      const hint = /configEditor|unavailable|not found/i.test(msg)
        ? " " + t("inject.noHost")
        : "";
      setNotice({ kind: "error", text: msg + hint });
    } finally {
      setBusy(false);
    }
  }

  const disabled = !ready || busy;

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

    h("h4", { style: { margin: "14px 0 6px" } }, t("inject.presets")),
    h(
      "p",
      { style: { opacity: 0.75, margin: "0 0 6px", fontSize: "0.9em" } },
      t("inject.presetsHint"),
    ),
    h("textarea", {
      className: "dshpp-textarea",
      rows: 2,
      value: presetsText,
      disabled,
      placeholder: "roleplay, minimal",
      onChange: (e) => setPresetsText(e.target.value),
      onBlur: () => {
        const next = parseList(presetsText);
        if (listText(next) !== lastSavedPresets.current)
          save({ excludePresets: next });
      },
    }),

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

    notice.text ? noticeNode(notice) : null,
    !ready && notice.kind === "error"
      ? h(
          "button",
          {
            type: "button",
            onClick: () => {
              setNotice({ kind: "idle", text: "" });
              setAttempt(attempt + 1);
            },
          },
          t("inject.retry"),
        )
      : null,
  );
}
