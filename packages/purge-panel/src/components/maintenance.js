import {
  h,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "../shared/react.js";
import { apiJson } from "../api/client.js";
import { useT, translate as t } from "../shared/locale.js";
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
        r.enabled ? t("maint.enabledRestart") : t("maint.disabledRestart"),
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
            ? t("maint.rescueOn")
            : t("maint.rescueOff"),
        );
      } else {
        setThinkingOff(r.thinkingEffort === "off");
        setNotice(
          r.thinkingEffort === "off"
            ? t("maint.defaultOff")
            : t("maint.defaultMax"),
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
          t("maint.loaded"),
          `${evidence.loaded?.version || t("maint.unknown")} · PID ${evidence.loaded?.pid || "?"}`,
        ],
        [
          t("maint.record"),
          evidence.applied
            ? `${evidence.applied.version || t("maint.unknown")} · ${evidence.applied.phase === "boot-verified" ? t("maint.verified") : evidence.applied.phase === "pending-reload" ? t("maint.awaitRestart") : t("maint.legacy")}`
            : t("maint.none"),
        ],
        [
          t("maint.evidence"),
          evidence.host_patches?.state === "loaded_observed"
            ? t("maint.checked")
            : evidence.host_patches?.state === "pending_reload"
              ? t("maint.written")
              : evidence.host_patches?.state === "stale_record"
                ? t("maint.previous")
                : evidence.host_patches?.state === "version_mismatch"
                  ? t("maint.different")
                  : evidence.host_patches?.state === "unconfirmed_after_reload"
                    ? t("maint.pending")
                    : evidence.host_patches?.state === "legacy_unverified"
                      ? t("maint.previousWrite")
                      : t("maint.notApplied"),
        ],
        [
          t("maint.probeResult"),
          evidence.probe?.state === "echoed"
            ? t("maint.echoed", { time: evidence.probe.echoed_at })
            : evidence.probe?.state === "waiting"
              ? t("maint.pendingProbe")
              : t("maint.noProbe"),
        ],
      ]
    : [];
  return h(
    "section",
    { className: "dshpp-card", "aria-label": t("maint.layerStatus") },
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
        t("maint.checkTitle"),
        h(
          "b",
          null,
          check
            ? failed.length
              ? t("maint.failedLayers", { n: failed.length })
              : pendingLayers.length
                ? t("maint.pendingCount", { n: pendingPatches })
                : uncertain.length
                  ? t("maint.uncertain", { n: uncertain.length })
                  : t("maint.all", { n: total })
            : t("maint.checking"),
        ),
      ),
      h(
        "details",
        { className: "dshpp-fold-inline" },
        h("summary", null, t("maint.details")),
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
                      ? t("maint.na")
                      : layer.state === "pending"
                        ? t("maint.pendingIds", {
                            ids: (layer.pending || []).join("/#"),
                          })
                        : layer.state === "inferred"
                          ? t("maint.inferred")
                          : layer.state === "unknown"
                            ? t("maint.unverified")
                            : `${layer.applied}/${layer.required ?? layer.total}`,
                  ),
                  layer.note
                    ? h(HelpTip, { title: layer.title }, layer.note)
                    : null,
                ),
              )
            : h("div", { className: "dshpp-muted" }, t("maint.checking")),
        ),
      ),
      h(
        Btn,
        { tiny: true, disabled: busy, onClick: rerun },
        busy ? "…" : t("maint.recheck"),
      ),
      h(
        Btn,
        {
          tiny: true,
          title: t("maint.probeHelp"),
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
        t("maint.probe"),
      ),
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        t("maint.reinforce"),
        h(HelpTip, { title: t("maint.reinforce") }, t("maint.reinforceHint")),
        h(
          "b",
          null,
          boost === null
            ? "…"
            : boost
              ? t("maint.enabled")
              : t("maint.disabled"),
        ),
      ),
      h(
        Btn,
        { tiny: true, disabled: boost === null, onClick: toggle },
        boost ? t("maint.off") : t("maint.on"),
      ),
      notice ? h("span", { className: "dshpp-muted" }, notice) : null,
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        t("maint.plain"),
        h(HelpTip, { title: t("maint.plain") }, t("maint.plainHint")),
        h(
          "b",
          null,
          rescue === null
            ? "…"
            : rescue
              ? t("maint.enabled")
              : t("maint.disabled"),
        ),
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: rescue === null,
          onClick: () => switchSetting("rescue"),
        },
        rescue ? t("maint.off") : t("maint.on"),
      ),
    ),
    h(
      "div",
      { className: "dshpp-line" },
      h(
        "span",
        { className: "dshpp-line-main" },
        t("maint.default"),
        h(HelpTip, { title: t("maint.default") }, t("maint.defaultHint")),
        h(
          "b",
          null,
          thinkingOff === null
            ? "…"
            : thinkingOff
              ? t("maint.newOff")
              : t("maint.newMax"),
        ),
      ),
      h(
        Btn,
        {
          tiny: true,
          disabled: thinkingOff === null,
          onClick: () => switchSetting("thinkingOff"),
        },
        thinkingOff ? t("maint.off") : t("maint.on"),
      ),
    ),
    evidence
      ? h(
          "div",
          { className: "dshpp-checks", "aria-label": t("maint.runtime") },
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
    throw new Error(t("maint.invalid"));
  if (result.ok === false) {
    const errors = Array.isArray(result.errors)
      ? result.errors.filter(Boolean).join(t("maint.partialList"))
      : "";
    const partial = result.applied ? t("maint.partial") : "";
    throw new Error((result.error || errors || t("maint.error")) + partial);
  }
}
export function maintenanceNotice(op, result) {
  if (op === "backup") {
    if (!result.id) throw new Error(t("maint.missingId"));
    return t("maint.created", { id: result.id });
  }
  if (op === "rollback")
    return (result.note || t("maint.rolledBack")) + t("maint.mustRestart");
  if (op === "update") {
    if (result.applied === false || result.skipped)
      return result.note || t("maint.noUpdate");
    if (result.applied || result.needRestart || result.restart_required) {
      const version =
        result.release?.version || result.localVersion || result.remoteVersion;
      const warnings = result.cleanup_warnings || [];
      const cleanup = warnings.length
        ? t("maint.cleanup", {
            details: warnings
              .map((w) => `${w.stage}:${w.code}`)
              .join(t("maint.cleanupSeparator")),
          })
        : "";
      return (
        cleanup +
        (version
          ? t("maint.installedVersion", { version })
          : t("maint.installed")) +
        t("maint.mustRestart")
      );
    }
    return result.note || t("maint.checkStatus");
  }
  return result.note || t("maint.done");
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
    { "aria-label": t("maint.preferences"), className: "dshpp-card" },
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
          "aria-label": t("maint.auto"),
        }),
        t("maint.auto"),
      ),
      h(HelpTip, {
        title: t("maint.auto"),
        children: t("maint.autoHint"),
      }),
      h(
        "select",
        {
          "aria-label": t("maint.interval"),
          value: value.intervalHours,
          disabled: saving || !value.autoCheck,
          onChange: (e) => save({ intervalHours: Number(e.target.value) }),
        },
        [...new Set([1, 6, 12, 24, value.intervalHours])]
          .sort((a, b) => a - b)
          .map((v) =>
            h("option", { key: v, value: v }, t("maint.every", { n: v })),
          ),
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
          "aria-label": t("maint.install"),
        }),
        t("maint.install"),
      ),
      h(HelpTip, {
        title: t("maint.install"),
        children: t("maint.installHint"),
      }),
    ),
    h(
      "p",
      { className: "dshpp-hint" },
      status.reconciliationError
        ? t("maint.paused")
        : status.restartRequired
          ? t("maint.pendingVersion", {
              disk: status.pendingVersion,
              running: status.runningVersion || t("maint.unknown"),
            })
          : !value.autoCheck
            ? t("maint.pausedCheck")
            : status.checkedAt
              ? t("maint.lastCheck", {
                  time: new Date(status.checkedAt).toLocaleString(),
                }) +
                (status.hasUpdate
                  ? t("maint.available", { version: status.availableVersion })
                  : "")
              : t("maint.start"),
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
        h("span", null, t("maint.mirror")),
        h("input", {
          type: "text",
          value: mirror,
          placeholder: t("maint.mirrorPlaceholder"),
          onChange: (e) => setMirror(e.target.value),
          disabled: saving,
        }),
        h("small", null, t("maint.mirrorHelp")),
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
      if (!Array.isArray(result.backups)) throw new Error(t("maint.badList"));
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
    if (op === "rollback" && !window.confirm(t("maint.confirmRollback")))
      return;
    if (op === "update" && !window.confirm(t("maint.confirmInstall"))) return;
    running.current = true;
    setBusy(true);
    setNotice(t("maint.busy"));
    try {
      const r = await apiJson("/dsh-purge/community", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ op, id: selected, ref: release }),
      });
      assertMaintenanceResult(r);
      if (!mounted.current) return;
      if (op === "check") {
        if (!Array.isArray(r.versions)) throw new Error(t("maint.badRelease"));
        setReleases(r.versions.filter((v) => v.asset));
        setRelease(r.versions.find((v) => v.asset)?.ref || "");
        setNotice(
          r.degraded
            ? `${r.degraded}${t("maint.partialList")}${r.stale ? t("maint.stale") : t("maint.fallback")}`
            : r.error
              ? t("maint.checkFailed", { error: r.error })
              : r.hasUpdate
                ? t("maint.found", { version: r.remoteVersion })
                : t("maint.latest"),
        );
      } else {
        setNotice(maintenanceNotice(op, r));
      }
    } catch (e) {
      if (mounted.current)
        setNotice(e.message === "timeout" ? t("maint.timeout") : e.message);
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
    { className: "dshpp-panel", "aria-label": t("maint.title") },
    h(
      "div",
      { className: "dshpp-maint-head" },
      h("h3", null, t("maint.heading")),
      localVersion
        ? h(
            "span",
            { className: "dshpp-maint-ver" },
            t("maint.local") + localVersion,
            h("b", null, t("maint.current")),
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
      h(Btn, { disabled: busy, onClick: () => run("check") }, t("maint.check")),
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
              setNotice(lines.length ? lines.join("\n") : t("maint.noHistory"));
            } catch (e) {
              setNotice(e.message);
            }
          },
        },
        t("maint.history"),
      ),
      h(
        "a",
        {
          href: "https://github.com/boudywho/dsh-purge-en/releases",
          target: "_blank",
          rel: "noreferrer",
        },
        t("maint.releases"),
      ),
    ),
    releases?.length
      ? h(
          "div",
          { className: "dshpp-row" },
          h(
            "select",
            {
              "aria-label": t("maint.chooseRelease"),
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
            t("maint.installSelected"),
          ),
        )
      : null,
    h("h3", { style: { marginTop: 20 } }, t("maint.backups")),
    h(
      Btn,
      { disabled: busy || listState === "loading", onClick: load },
      t("maint.refresh"),
    ),
    listState === "loading"
      ? h("p", { role: "status" }, t("maint.loading"))
      : null,
    listState === "error"
      ? h("p", { role: "alert" }, t("maint.listFailed", { error: listError }))
      : null,
    listState === "ready" && !value.backups.length
      ? h("p", { role: "status" }, t("maint.empty"))
      : null,
    h(
      "div",
      { className: "dshpp-row" },
      h(
        Btn,
        { disabled: busy, onClick: () => run("backup") },
        t("maint.backup"),
      ),
      h(
        "select",
        {
          "aria-label": t("maint.choose"),
          value: selected,
          onChange: (e) => setSelected(e.target.value),
          disabled: busy || listState !== "ready",
        },
        h("option", { value: "" }, t("maint.select")),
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
        t("maint.rollback"),
      ),
    ),
    h("p", { className: "dshpp-hint" }, t("maint.backupHelp")),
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
