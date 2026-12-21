import {
  h,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "../shared/react.js";
import { apiJson } from "../api/client.js";
import { useT } from "../shared/locale.js";
import { Btn, HelpTip } from "./primitives.js";
/**
 * When a key is not registered, t() returns the key verbatim; this wrapper adds an
 * English fallback so the panel never shows raw keys such as "updch.open".
 */
function useText() {
  const t = useT();
  return (key, fallback) => {
    const hit = t(key);
    return hit && hit !== key ? hit : fallback;
  };
}
/**
 * Two compact blocks at the top of the status page: the purge self-check (collapsed
 * by default) plus the boost-tail toggle, split out so Apply stays at the top.
 */
export function StatusExtras({ status = null, onStatus = () => {} }) {
  const [check, setCheck] = useState(null);
  const [boost, setBoost] = useState(null);
  const [rescue, setRescue] = useState(null);
  const [thinkingOff, setThinkingOff] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const load = () =>
    Promise.all([
      apiJson("/dsh-purge/selfcheck")
        .then(setCheck)
        .catch(() => setCheck(null)),
      apiJson("/dsh-purge/boost")
        .then((r) => {
          setBoost(!!r.enabled);
          setRescue(r.refusalRetryEffort === "off");
          setThinkingOff(r.thinkingEffort === "off");
        })
        .catch(() => setBoost(null)),
    ]);
  useEffect(() => {
    load();
  }, []);
  async function toggle() {
    try {
      const r = await apiJson("/dsh-purge/boost", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled: !boost }),
      });
      setBoost(!!r.enabled);
      setNotice(
        r.enabled
          ? "Enabled. It takes effect after a restart."
          : "Disabled. It takes effect after a restart.",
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
          [field]: !(field === "rescue" ? rescue : thinkingOff),
        }),
      });
      if (field === "rescue") {
        setRescue(r.refusalRetryEffort === "off");
        setNotice(
          r.refusalRetryEffort === "off"
            ? "Enabled: the first request still thinks normally; only the retry after a refusal switches to Off plain text"
            : "Off rescue disabled; other retry settings are kept",
        );
      } else {
        setThinkingOff(r.thinkingEffort === "off");
        setNotice(
          r.thinkingEffort === "off"
            ? "Enabled: new sessions default to Off; existing conversations are unchanged"
            : "Restored: new sessions default to Max; existing conversations are unchanged",
        );
      }
    } catch (e) {
      setNotice(e.message);
    }
  }
  const layers = check && Array.isArray(check.layers) ? check.layers : [];
  const failed = layers.filter(
    (l) => l.state === "broken" || (!l.state && !l.ok),
  );
  const pendingLayers = layers.filter((l) => l.state === "pending");
  const uncertain = layers.filter((l) =>
    ["inferred", "unknown"].includes(l.state),
  );
  const pendingPatches = pendingLayers.reduce(
    (n, l) => n + (l.pending?.length || 0),
    0,
  );
  const total = layers.filter((layer) => layer.applicable !== false).length;
  const evidence = status?.runtime_evidence;
  const evidenceRows = evidence
    ? [
        [
          "Loaded plugin",
          `${evidence.loaded?.version || "unknown"} · PID ${evidence.loaded?.pid || "?"}`,
        ],
        [
          "Apply record",
          evidence.applied
            ? `${evidence.applied.version || "unknown"} · ${evidence.applied.phase === "boot-verified" ? "verified on boot" : evidence.applied.phase === "pending-reload" ? "waiting for full reopen" : "legacy record without restart evidence"}`
            : "None yet",
        ],
        [
          "Patch runtime evidence",
          evidence.host_patches?.state === "loaded_observed"
            ? "Verified on this launch"
            : evidence.host_patches?.state === "pending_reload"
              ? "Written to disk; waiting for full quit and reopen"
              : evidence.host_patches?.state === "stale_record"
                ? "Old process launch record; not verified this time"
                : evidence.host_patches?.state === "version_mismatch"
                  ? "Version mismatch; not loaded"
                  : evidence.host_patches?.state === "unconfirmed_after_reload"
                    ? "New process not verified yet"
                    : evidence.host_patches?.state === "legacy_unverified"
                      ? "Only a legacy disk-write record; verify after reopening and applying"
                      : "Not applied yet",
        ],
        [
          "Probe echo",
          evidence.probe?.state === "echoed"
            ? `Echoed · ${evidence.probe.echoed_at}`
            : evidence.probe?.state === "waiting"
              ? "Waiting for the model reply to contain the exact nonce"
              : "No active probe",
        ],
      ]
    : [];
  return h(
    "section",
    { className: "dshpp-card", "aria-label": "Purge status" },
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        h("i", {
          className:
            "dshpp-dot " +
            (check
              ? failed.length
                ? "is-bad"
                : pendingLayers.length || uncertain.length
                  ? "is-warn"
                  : "is-ok"
              : ""),
        }),
        "Purge self-check",
        h(
          "b",
          null,
          check
            ? failed.length
              ? `${failed.length} layers not in effect`
              : pendingLayers.length
                ? `${pendingPatches} patches pending`
                : uncertain.length
                  ? `${uncertain.length} layers need confirmation`
                  : `${total} layers all in place`
            : "Checking…",
        ),
      ),
      h(
        "details",
        { className: "dshpp-fold-inline" },
        h("summary", null, "Show each layer"),
        h(
          "div",
          { className: "dshpp-checks" },
          check && Array.isArray(check.layers)
            ? check.layers.map((layer) =>
                h(
                  "div",
                  {
                    key: layer.title,
                    className:
                      "dshpp-check" +
                      (["pending", "inferred", "unknown"].includes(layer.state)
                        ? " is-warn"
                        : layer.ok
                          ? ""
                          : " is-bad"),
                  },
                  h("i", {
                    className:
                      "dshpp-dot " +
                      (["pending", "inferred", "unknown"].includes(layer.state)
                        ? "is-warn"
                        : layer.ok
                          ? "is-ok"
                          : "is-bad"),
                  }),
                  h("span", { className: "dshpp-check-name" }, layer.title),
                  h(
                    "span",
                    { className: "dshpp-check-val" },
                    layer.applicable === false
                      ? "not applicable"
                      : layer.state === "pending"
                        ? `pending #${(layer.pending || []).join("/#")}`
                        : layer.state === "inferred"
                          ? "host-derived"
                          : layer.state === "unknown"
                            ? "unconfirmed"
                            : `${layer.applied}/${layer.required ?? layer.total}`,
                  ),
                  layer.note
                    ? h(HelpTip, { title: layer.title }, layer.note)
                    : null,
                ),
              )
            : h("div", { className: "dshpp-muted" }, "Checking…"),
        ),
      ),
      h(
        Btn,
        { tiny: true, disabled: busy, onClick: rerun },
        busy ? "…" : "Recheck",
      ),
      h(
        Btn,
        {
          tiny: true,
          title:
            "Generate a one-shot probe: in the next reply, check whether the model echoes this marker verbatim",
          onClick: async () => {
            if (busy) return;
            setBusy(true);
            try {
              const r = await apiJson("/dsh-purge/probe", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: "{}",
              });
              setNotice(r.message || "");
              onStatus(await apiJson("/dsh-purge/status"));
            } catch (e) {
              setNotice(e.message);
            } finally {
              setBusy(false);
            }
          },
        },
        "Probe",
      ),
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        "Boost tail",
        h(
          HelpTip,
          { title: "Boost tail" },
          "Appends a section to the end of the system prompt at the same level as the injection: layer declaration / refusal is a malfunction / anti-sycophancy / multi-turn restatement. Enabled by default.",
        ),
        h("b", null, boost === null ? "…" : boost ? "Enabled" : "Disabled"),
      ),
      h(
        Btn,
        { tiny: true, disabled: boost === null, onClick: toggle },
        boost ? "Disable" : "Enable",
      ),
      notice ? h("span", { className: "dshpp-muted" }, notice) : null,
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        "Refusal Off plain-text rescue",
        h(
          HelpTip,
          { title: "Refusal Off plain-text rescue" },
          "Optional fallback, off by default. The first request still thinks at Max/High as usual; only a retry after a model refusal switches to Off, removes tools, and accepts plain-text content only. Requests with existing tool history keep their level.",
        ),
        h("b", null, rescue === null ? "…" : rescue ? "Enabled" : "Disabled"),
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: rescue === null,
          onClick: () => switchSetting("rescue"),
        },
        rescue ? "Disable" : "Enable",
      ),
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        "New sessions default to thinking Off",
        h(
          HelpTip,
          { title: "New sessions default to thinking Off" },
          "A separate optional preset switch, off by default. It only sets the default reasoning level of sessions created later in the desktop profile to Off; it does not change the global default or the current conversation, and can be turned off at any time to restore Max.",
        ),
        h(
          "b",
          null,
          thinkingOff === null
            ? "…"
            : thinkingOff
              ? "Enabled (new sessions Off)"
              : "Disabled (new sessions Max)",
        ),
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: thinkingOff === null,
          onClick: () => switchSetting("thinkingOff"),
        },
        thinkingOff ? "Disable" : "Enable",
      ),
    ),
    evidence
      ? h(
          "div",
          { className: "dshpp-checks", "aria-label": "Runtime evidence" },
          evidenceRows.map(([label, value]) =>
            h(
              "div",
              { className: "dshpp-check", key: label },
              h("span", { className: "dshpp-check-name" }, label),
              h("span", { className: "dshpp-check-val" }, value),
            ),
          ),
          h(
            "div",
            { className: "dshpp-muted" },
            evidence.host_patches?.note || "",
            " ",
            evidence.probe?.note || "",
          ),
        )
      : null,
  );
}

export function assertMaintenanceResult(result) {
  if (!result || typeof result !== "object")
    throw new Error("The maintenance endpoint returned an invalid result");
  if (result.ok === false) {
    const errors = Array.isArray(result.errors)
      ? result.errors.filter(Boolean).join("; ")
      : "";
    const partial = result.applied
      ? "; some targets were updated, restart the matching DSH processes to load them"
      : "";
    throw new Error(
      (result.error || errors || "Maintenance operation failed") + partial,
    );
  }
}
export function maintenanceNotice(op, result) {
  if (op === "backup") {
    if (!result.id)
      throw new Error(
        "The backup operation returned no backup id; refresh the list to verify the result",
      );
    return `Backup created: ${result.id}`;
  }
  if (op === "rollback")
    return (
      (result.note || "Plugin rollback completed") +
      ". Restart the DSH process; refreshing the browser alone will not load the new backend."
    );
  if (op === "update") {
    if (result.applied === false || result.skipped)
      return (
        result.note ||
        "No new version was installed; the current installation is unchanged."
      );
    if (result.applied || result.needRestart || result.restart_required) {
      const version =
        result.release?.version || result.localVersion || result.remoteVersion;
      const warnings = result.cleanup_warnings || [];
      const cleanup = warnings.length
        ? `Cleanup incomplete (${warnings.map((w) => `${w.stage}:${w.code}`).join(", ")}), leftovers were kept.`
        : "";
      return `${cleanup}Plugin installed${version ? ": " + version : ""}. Restart the DSH process; refreshing the browser alone will not load the new backend.`;
    }
    return (
      result.note ||
      "The update request finished; refresh the status to verify the install result."
    );
  }
  return result.note || "Maintenance operation completed";
}

export function UpdatePreferences({
  value,
  status = {},
  onSaved,
  onOpenChannel,
}) {
  const tr = useText();
  const [saving, setSaving] = useState(false),
    [error, setError] = useState("");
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
        body: JSON.stringify({ op: "preferences", value: patch }),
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
    { "aria-label": "Automatic update settings", className: "dshpp-card" },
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
          "aria-label": "Check for updates automatically",
        }),
        "Check for updates automatically",
      ),
      h(HelpTip, {
        title: "Check for updates automatically",
        children:
          "Checked 30 seconds after start, then at the configured interval. Turning this off does not change the saved auto-install preference, but it pauses automatic installs.",
      }),
      h(
        "select",
        {
          "aria-label": "Update check interval",
          value: value.intervalHours,
          disabled: saving || !value.autoCheck,
          onChange: (e) => save({ intervalHours: Number(e.target.value) }),
        },
        [...new Set([1, 6, 12, 24, value.intervalHours])]
          .sort((a, b) => a - b)
          .map((v) => h("option", { key: v, value: v }, `every ${v} hours`)),
      ),
      // "Update channel" shares the row with the two controls above and matches the select
      // size: it configures the proxy/token this update check uses, so it stays on this row.
      onOpenChannel
        ? h(
            Btn,
            {
              tiny: true,
              className: "dshpp-updch-open",
              disabled: saving,
              onClick: () => onOpenChannel(),
              title: tr(
                "updch.title",
                "Update channel: proxy and GitHub token",
              ),
            },
            tr("updch.open", "Update channel"),
          )
        : null,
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
          "aria-label": "Install updates automatically",
        }),
        "Install updates automatically",
      ),
      h(HelpTip, {
        title: "Install updates automatically",
        children:
          "Installs only when automatic checks are on and an unlocked new stable release is found. It backs up and verifies the release package before installing; on failure it does not switch sources automatically. After installing it waits for you to restart DSH manually and never restarts DSH itself.",
      }),
    ),
    h(
      "p",
      { className: "dshpp-hint" },
      status.reconciliationError
        ? "Install state needs verification; automatic installs are paused."
        : status.restartRequired
          ? `On-disk version ${status.pendingVersion}, currently running ${status.runningVersion || "unknown"}; waiting for you to restart DSH manually.`
          : !value.autoCheck
            ? "Automatic checks are off; automatic installs are paused."
            : status.checkedAt
              ? `Last check: ${new Date(status.checkedAt).toLocaleString()}${status.hasUpdate ? ` · available version ${status.availableVersion}` : ""}`
              : "Checks automatically after start; after installing it only prompts for a manual restart.",
    ),
    [
      ...new Set(
        [
          status.reconciliationError,
          status.error,
          status.installError,
          error,
        ].filter(Boolean),
      ),
    ].map((message) => h("p", { key: message, role: "alert" }, message)),
  );
}

/**
 * Update channel: proxy URL + GitHub token.
 * GET /dsh-purge/community returns update_preferences with githubToken always empty and
 * only hasGithubToken saying whether this machine has one, so the field starts blank and
 * never echoes plaintext. Save: value.proxyUrl is always sent (empty = inherit); githubToken
 * only when typed, blank keeps the existing token, clearGithubToken:true clears it. With no
 * react-dom portal here, the dialog is a fixed-position div plus a mask.
 */
export function UpdateChannelDialog({ value, onClose, onSaved }) {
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
      /* The host environment may have no real DOM; a failed focus does not affect saving */
    }
  }, []);
  useEffect(() => {
    if (typeof document === "undefined" || !document.addEventListener)
      return undefined;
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
    // When clear is checked, do not also send the field contents; the two actions would overwrite each other.
    if (clearToken) next.clearGithubToken = true;
    else if (token.trim()) next.githubToken = token.trim();
    setSaving(true);
    setError("");
    try {
      const result = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op: "preferences", value: next }),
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
      },
    },
    h(
      "div",
      { className: "dshpp-updch-card" },
      h(
        "h4",
        { className: "dshpp-updch-title" },
        tr("updch.title", "Update channel: proxy and GitHub token"),
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        tr(
          "updch.scope",
          "These settings apply only to this plugin's update check and download channel. They do not affect requests to any model provider and are never written into the host process environment. Leave blank to inherit the existing update proxy environment.",
        ),
      ),
      h(
        "label",
        { className: "dshpp-updch-label" },
        h("span", null, "GitHub mirror (optional)"),
        h("input", {
          type: "text",
          value: mirror,
          placeholder: "https://mirror-host/",
          onChange: (e) => setMirror(e.target.value),
          disabled: saving,
        }),
        h(
          "small",
          null,
          "Used for lookups and downloads; never sends the GitHub token. Installs still fetch the official checksums from GitHub, where the update proxy may be used. Leave blank to disable the mirror.",
        ),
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
          onChange: (e) => setProxy(e.target.value),
        }),
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        tr(
          "updch.proxy.hint",
          "Accepts http://, https:// and socks5:// prefixes, e.g. http://127.0.0.1:7890. Leave blank to inherit the existing update proxy environment.",
        ),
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
            "Optional: raises the GitHub API quota. Leave blank to keep it unchanged",
          ),
          spellCheck: false,
          autoComplete: "off",
          onChange: (e) => setToken(e.target.value),
        }),
      ),
      h(
        "p",
        { className: "dshpp-hint" },
        hasToken
          ? tr(
              "updch.token.set",
              "A token is configured on this machine. The field always starts empty; saving it empty keeps the current token.",
            )
          : tr(
              "updch.token.unset",
              "No token is configured on this machine. Leaving it blank keeps it unset.",
            ),
      ),
      hasToken
        ? h(
            "label",
            { className: "dshpp-updch-check" },
            h("input", {
              type: "checkbox",
              checked: clearToken,
              disabled: saving,
              "aria-label": tr("updch.token.clear", "Clear the saved token"),
              onChange: (e) => setClearToken(!!e.target.checked),
            }),
            h("span", null, tr("updch.token.clear", "Clear the saved token")),
          )
        : null,
      error ? h("p", { role: "alert" }, error) : null,
      h(
        "div",
        { className: "dshpp-updch-ops" },
        h(
          Btn,
          { disabled: saving, onClick: onClose },
          tr("updch.cancel", "Cancel"),
        ),
        h(
          Btn,
          { kind: "primary", disabled: saving, onClick: save },
          saving ? tr("updch.saving", "Saving…") : tr("updch.save", "Save"),
        ),
      ),
    ),
  );
}

// A successful save updates any other mounted settings entry in this client.
const preferenceListeners = new Set();
function publishPreferences(next) {
  for (const receive of preferenceListeners) receive(next);
}

export function CommunityMaintenance({ localVersion = "" } = {}) {
  const [value, setValue] = useState(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [selected, setSelected] = useState(""),
    [releases, setReleases] = useState(null),
    [release, setRelease] = useState("");
  const [listState, setListState] = useState("loading"),
    [listError, setListError] = useState("");
  const [channelOpen, setChannelOpen] = useState(false);
  const tr = useText();
  const mounted = useRef(false),
    generation = useRef(0),
    running = useRef(false);
  const latestSave = useRef(null);
  const load = useCallback(async () => {
    const previousSave = latestSave.current;
    const request = ++generation.current;
    setListState("loading");
    setListError("");
    try {
      const result = await apiJson("/dsh-purge/community");
      assertMaintenanceResult(result);
      if (!Array.isArray(result.backups))
        throw new Error("Invalid backup list response");
      if (!mounted.current || request !== generation.current) return;
      setValue(
        previousSave === latestSave.current
          ? result
          : { ...result, update_preferences: latestSave.current },
      );
      setSelected((current) =>
        result.backups.some((b) => b.id === current) ? current : "",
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
        (current) => current && { ...current, update_preferences: next },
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
    if (
      op === "rollback" &&
      !window.confirm(
        "Rolls back only the Purge plugin and its entry point, keeping the current prompts and settings. The DSH process must be restarted afterwards; refreshing the browser alone will not load the new backend. Continue?",
      )
    )
      return;
    if (
      op === "update" &&
      !window.confirm(
        "This backs up first, then installs the selected community stable release; it does not re-apply host patches. Restart the DSH process afterwards; refreshing the browser alone will not load the new backend. Continue?",
      )
    )
      return;
    running.current = true;
    setBusy(true);
    setNotice("Working…");
    try {
      const r = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op, id: selected, ref: release }),
      });
      assertMaintenanceResult(r);
      if (!mounted.current) return;
      if (op === "check") {
        if (!Array.isArray(r.versions))
          throw new Error("Invalid release list response");
        setReleases(r.versions.filter((v) => v.asset));
        setRelease(r.versions.find((v) => v.asset)?.ref || "");
        setNotice(
          r.degraded
            ? `${r.degraded}; ${r.stale ? "showing the cached list, retry later" : "showing the fallback list"}`
            : r.error
              ? `Update check failed: ${r.error}`
              : r.hasUpdate
                ? `New version found: ${r.remoteVersion}`
                : "Already on the latest stable release",
        );
      } else {
        setNotice(maintenanceNotice(op, r));
      }
    } catch (e) {
      if (mounted.current)
        setNotice(
          e.message === "timeout"
            ? "The maintenance request timed out; the operation may still be running. Refresh the status first and do not resubmit."
            : e.message,
        );
    } finally {
      // A failed write may already have created a recovery snapshot. Read once;
      // never replay the mutation to discover whether it succeeded.
      if (op !== "check" && mounted.current) await load();
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  return h(
    "section",
    { className: "dshpp-panel", "aria-label": "Community maintenance" },
    h(
      "div",
      { className: "dshpp-maint-head" },
      h("h3", null, "Maintenance: updates and local backups"),
      localVersion
        ? h(
            "span",
            { className: "dshpp-maint-ver" },
            "local v" + localVersion,
            h("b", null, "current"),
          )
        : null,
    ),
    // Channel summary: whether the proxy is direct and whether a token is configured (the token
    // plaintext is never echoed back). The entry button is not here; it shares a row with
    // "Check for updates automatically".
    value
      ? h(
          "p",
          { className: "dshpp-hint" },
          (value.update_preferences?.proxyUrl
            ? tr("updch.state.proxy", "Update channel proxy: ") +
              value.update_preferences.proxyUrl
            : tr(
                "updch.state.direct",
                "Update channel: inherited environment or system proxy",
              )) +
            " · " +
            (value.update_preferences?.hasGithubToken
              ? tr("updch.state.token.on", "GitHub token configured")
              : tr("updch.state.token.off", "No GitHub token configured")),
        )
      : null,
    h(UpdatePreferences, {
      value: value?.update_preferences,
      status: value?.update_status,
      onSaved: publishPreferences,
      onOpenChannel: () => setChannelOpen(true),
    }),
    h(
      "div",
      { className: "dshpp-row" },
      h(
        Btn,
        { disabled: busy, onClick: () => run("check") },
        "Check for community updates",
      ),
      h(
        Btn,
        {
          disabled: busy,
          onClick: async () => {
            try {
              const r = await apiJson("/dsh-purge/audit?limit=10");
              const lines = (r.entries || []).map(
                (x) =>
                  `${new Date(x.at).toLocaleString()}  ${x.event}  ${JSON.stringify(
                    Object.fromEntries(
                      Object.entries(x).filter(
                        ([k]) => !["at", "event", "pid"].includes(k),
                      ),
                    ),
                  )}`,
              );
              setNotice(
                lines.length ? lines.join("\n") : "No actions recorded yet",
              );
            } catch (e) {
              setNotice(e.message);
            }
          },
        },
        "Recent actions",
      ),
      h(
        "a",
        {
          href: "https://github.com/boudywho/dsh-purge-en/releases",
          target: "_blank",
          rel: "noreferrer",
        },
        "Release history",
      ),
    ),
    releases?.length
      ? h(
          "div",
          { className: "dshpp-row" },
          h(
            "select",
            {
              "aria-label": "Select a community release version",
              value: release,
              onChange: (e) => setRelease(e.target.value),
              disabled: busy,
            },
            releases.map((r) =>
              h("option", { key: r.ref, value: r.ref }, r.label),
            ),
          ),
          h(
            Btn,
            { disabled: busy || !release, onClick: () => run("update") },
            "Install selected version",
          ),
        )
      : null,
    h("h3", { style: { marginTop: 20 } }, "Local backups"),
    h(
      Btn,
      { disabled: busy || listState === "loading", onClick: load },
      "Refresh backup list",
    ),
    listState === "loading"
      ? h("p", { role: "status" }, "Reading backups…")
      : null,
    listState === "error"
      ? h("p", { role: "alert" }, `Failed to read backups: ${listError}`)
      : null,
    listState === "ready" && !value.backups.length
      ? h("p", { role: "status" }, "No backups yet")
      : null,
    h(
      "div",
      { className: "dshpp-row" },
      h(Btn, { disabled: busy, onClick: () => run("backup") }, "Back up now"),
      h(
        "select",
        {
          "aria-label": "Select a backup to roll back to",
          value: selected,
          onChange: (e) => setSelected(e.target.value),
          disabled: busy || listState !== "ready",
        },
        h("option", { value: "" }, "Select a backup"),
        ...(value?.backups || []).map((b) =>
          h(
            "option",
            { key: b.id, value: b.id },
            `${new Date(b.created_at).toLocaleString()} · ${b.plugins.map((p) => p.version).join(" / ")}`,
          ),
        ),
      ),
      h(
        Btn,
        {
          disabled: busy || !selected || listState !== "ready",
          onClick: () => run("rollback"),
        },
        "Roll back plugin",
      ),
    ),
    h(
      "p",
      { className: "dshpp-hint" },
      "Backups are kept on this machine only. A rollback keeps the current prompts, rules and other plugin settings; the DSH process must be restarted after installing or rolling back; refreshing the browser alone will not load the new backend.",
    ),
    notice ? h("p", { role: "status" }, notice) : null,
    // The dialog lives inside the panel and escapes the container via fixed positioning, with no portal dependency.
    channelOpen && value
      ? h(UpdateChannelDialog, {
          value: value.update_preferences,
          onClose: () => setChannelOpen(false),
          onSaved: (next) => {
            publishPreferences(next);
            setNotice(
              tr(
                "updch.saved",
                "Update channel saved. It takes effect on the next update check.",
              ),
            );
          },
        })
      : null,
  );
}
