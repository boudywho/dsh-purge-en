import { h, useState, useEffect, useRef } from "../shared/react.js";
import { apiJson } from "../api/client.js";
import { Btn } from "./primitives.js";

const modes = [
  [
    "all",
    "All presets",
    "Every preset can use Purge, including presets created later.",
  ],
  [
    "allowlist",
    "Allowlist",
    "Applies only to checked presets. New, unchecked and unrecognized presets stay disabled.",
  ],
  [
    "exclude",
    "Exclude selected",
    "Checked presets do not use Purge session features. New presets are enabled by default; shared patches still affect the whole host.",
  ],
];
const path = "/dsh-purge/presets";

function ScopeRestart({ result, onClose }) {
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
      onCancel: onClose,
    },
    h("h3", { id: "dshpp-scope-dialog-title" }, "Saved. Restart DSH"),
    h(
      "p",
      null,
      "Restored " +
        result.restored +
        " host files. The allowlist is saved, but the running process may still use old patches.",
    ),
    h(
      "p",
      null,
      result.surface === "desktop"
        ? "Save your work, then fully quit and reopen DSH. On macOS press Cmd+Q; on Windows exit from the system tray."
        : "Save your work, stop and restart the current DSH service. Refreshing the browser alone will not reload host files.",
    ),
    h(
      "div",
      { className: "dshpp-scope-actions" },
      h(Btn, { kind: "primary", onClick: onClose }, "Got it, restart later"),
    ),
  );
}

export function PresetSettings({ active, onStatus }) {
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
  const dirty =
    !!saved &&
    (mode !== saved.config.presetMode ||
      (showList &&
        JSON.stringify(selected) !== JSON.stringify(saved.config[key])));
  const pending = useRef(false);
  pending.current = dirty || busy;

  async function sync(submit = false) {
    const id = ++ticket.current;
    setBusy(true);
    setNotice(null);
    try {
      const response = await apiJson(
        path,
        submit
          ? {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                base: saved.base,
                presetMode: mode,
                ...(allow ? { applyScope: true } : {}),
                ...(showList ? { [key]: selected } : {}),
              }),
            }
          : undefined,
      );
      if (id !== ticket.current) return;
      if (
        !response?.ok ||
        !Array.isArray(response.presets) ||
        !response.config ||
        typeof response.base !== "string"
      )
        throw Error(response?.error || "The preset list response was invalid");
      if (
        submit &&
        (response.config.presetMode !== mode ||
          (showList &&
            JSON.stringify(response.config[key]) !== JSON.stringify(selected)))
      )
        throw Error(
          "The returned scope does not match the selection; refresh to verify.",
        );
      const transition = response.transition;
      if (
        submit &&
        allow &&
        (!transition ||
          !Number.isInteger(transition.restored) ||
          transition.restored < 0)
      )
        throw Error(
          "The host did not confirm file state; restart DSH and verify again.",
        );
      setSaved(response);
      setDraft(response.config);
      setQuery("");
      if (submit) {
        if (transition?.restored > 0) setRestart(transition);
        setNotice({
          text: response.restart_required
            ? "Saved. Restart DSH to apply"
            : "Scope saved; no restart needed",
        });
        window.dispatchEvent(new Event("purge-preset-saved"));
      }
    } catch (e) {
      if (id === ticket.current)
        setNotice({
          error: true,
          text: (submit ? "Save failed · " : "Read failed · ") + e.message,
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
    if (
      !dirty ||
      window.confirm(
        "Refreshing discards unsaved choices on this page. Continue?",
      )
    )
      sync();
  }
  function change(values) {
    setDraft({ ...draft, ...values });
    setNotice(null);
  }
  const roster = saved?.presets || [];
  const idOf = (row) => (allow ? row.id : row.id.toLowerCase());
  const available = new Set(roster.map(idOf));
  const missing = (showList ? selected : [])
    .filter((id) => !available.has(id))
    .map((id) => ({ id, name: id, broken: "No longer in the DSH list" }));
  const matches = [...roster, ...missing].filter((row) =>
    [row.name, row.id].some((v) =>
      v.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  );
  const chosen = modes.find(([value]) => value === mode);
  return h(
    "section",
    { className: "dshpp-panel dshpp-presets", "aria-label": "Agent presets" },
    h(
      "div",
      { className: "dshpp-scope-head" },
      h("h3", { className: "dshpp-status-title" }, "Effective scope"),
      h(
        "div",
        { className: "dshpp-scope-actions" },
        dirty && h("span", { className: "dshpp-scope-muted" }, "Unsaved"),
        h(Btn, { disabled: busy, onClick: refresh }, "Refresh presets"),
        h(
          Btn,
          {
            kind: "primary",
            disabled: busy || (!dirty && !allow),
            onClick: () => sync(true),
          },
          busy && saved ? "Working…" : allow ? "Save and apply" : "Save scope",
        ),
      ),
    ),
    restart &&
      active &&
      h(ScopeRestart, { result: restart, onClose: () => setRestart(null) }),
    notice &&
      h(
        "div",
        {
          role: notice.error ? "alert" : "status",
          className: notice.error ? "dshpp-warn" : "dshpp-scope-ok",
        },
        notice.text,
      ),
    !saved && busy && h("p", { role: "status" }, "Reading DSH Agent presets…"),
    saved &&
      h(
        "div",
        { className: "dshpp-scope-body", "aria-busy": busy },
        h(
          "div",
          {
            role: "group",
            "aria-label": "Preset mode",
            className: "dshpp-scope-modes",
          },
          modes.map(([value, label]) =>
            h(
              "button",
              {
                key: value,
                type: "button",
                disabled: busy,
                "aria-pressed": mode === value,
                onClick: () => {
                  change({ presetMode: value });
                  setQuery("");
                },
              },
              label,
            ),
          ),
        ),
        h(
          "p",
          { className: "dshpp-scope-muted" },
          chosen?.[2] ||
            "Configuration is invalid; no preset is enabled. Choose a valid mode and save.",
        ),
        saved.config.enabled === false &&
          h(
            "p",
            { className: "dshpp-warn" },
            'The "Enable injection" switch on the Prompt page is off. Saving scope does not turn on the master switch.',
          ),
        allow &&
          h(
            "div",
            { className: "dshpp-scope-info" },
            h("strong", null, "Enable session features per preset"),
            h(
              "p",
              null,
              "Saving keeps existing desktop shell repairs and restores other verified shared changes. Approval, sandbox and shared tools follow DSH settings. Presets with exclusive prompts (complete) keep their own prompts.",
            ),
            h(
              "p",
              null,
              "Sessions not checked follow DSH settings for log upload. History is kept; start a new session after changing scope.",
            ),
            saved.restart_required &&
              h(
                "p",
                { role: "status" },
                "Fully quit and reopen DSH before changes on disk take effect.",
              ),
            !dirty &&
              h(Btn, { tiny: true, onClick: onStatus }, "View host status"),
          ),
        h(
          "div",
          { className: "dshpp-scope-toolbar" },
          h("strong", null, "Agent presets"),
          h(
            "span",
            { className: "dshpp-scope-muted" },
            showList
              ? (allow ? "Selected " : "Excluded ") +
                  roster.filter(
                    (row) => selected.includes(idOf(row)) && !row.broken,
                  ).length +
                  " / " +
                  roster.length
              : roster.length + " total",
          ),
          h("input", {
            type: "search",
            value: query,
            placeholder: "Search name or ID",
            "aria-label": "Search presets",
            onChange: (e) => setQuery(e.target.value),
          }),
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
                className:
                  "dshpp-scope-row" +
                  (showList && checked ? " is-checked" : ""),
              },
              showList &&
                h("input", {
                  type: "checkbox",
                  checked,
                  disabled: busy || (!!row.broken && !checked),
                  "aria-label": row.name + " (" + row.id + ")",
                  value: row.id,
                  onChange: () =>
                    change({
                      [key]: checked
                        ? selected.filter((v) => v !== id)
                        : [...selected, id],
                    }),
                }),
              h(
                "div",
                null,
                h("strong", null, row.name),
                row.name !== row.id && h("code", null, row.id),
                allow &&
                  row.completeObserved &&
                  h(
                    "div",
                    { className: "dshpp-scope-muted" },
                    "Exclusive prompts detected in this run; DSH submitted only the original preset text.",
                  ),
              ),
              row.isDefault &&
                h("span", { className: "dshpp-chip" }, "Default"),
              row.broken &&
                h("span", { className: "dshpp-scope-muted" }, row.broken),
            );
          }),
          !matches.length &&
            h(
              "p",
              { className: "dshpp-empty" },
              query
                ? "No matching presets"
                : "DSH has not returned any presets yet.",
            ),
        ),
        showList &&
          !selected.length &&
          h(
            "p",
            { className: "dshpp-scope-muted" },
            allow
              ? "No presets are checked, so Purge is off for all sessions."
              : "No presets are excluded.",
          ),
      ),
  );
}
