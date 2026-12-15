// Full-page shell for the left sidebar entry. Replaces the old right-sidebar
// drawer: same components, but laid out like a DSH settings page (host font,
// host tokens, one column, explanations in "?" tips instead of paragraphs).
import { h, useState, useCallback } from "../shared/react.js";
import { PURGE_CSS, NATIVE_CSS, PAGE_CSS } from "../styles/index.js";
import { compatibilityLevelText, useT } from "../shared/locale.js";
import { InjectSettings } from "./inject-settings.js";
import { Btn, HelpTip } from "./primitives.js";
import { patchEvidence, patchGroupCounts } from "./patch-status.js";
import { PurgifySection } from "./settings-form.js";
import { RulesSection } from "./rules.js";
import { SkillsSection } from "./skills.js";
import { CommunityMaintenance, StatusExtras } from "./maintenance.js";
import { __dshPurgeDrill } from "../vendor/drill.js";
import { readDrillAuth, setDock, requestDrill } from "../state/dock.js";

const TABS = [
  ["status", "Status", "Host compatibility, patches, purge self-check"],
  ["prompt", "Prompt", "Injection body and boost tail"],
  ["rules", "Rules", "Rule sets and workspace policy"],
  ["skills", "Skills", "DSH skill catalog"],
  ["drill", "Drill Bench", "Red team drills and environment setup"],
  ["more", "More", "Session appearance and server settings"],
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
      "aria-hidden": true,
    },
    h("path", { d: "M12 3l7 3v6c0 4.2-2.9 7.4-7 9-4.1-1.6-7-4.8-7-9V6l7-3z" }),
    h("path", { d: "M9.5 12.2l1.8 1.8 3.4-3.6" }),
  );
}

export function StatusStrip({ info }) {
  const t = useT();
  const evidence = patchEvidence(info);
  const counts =
    evidence.kind === "detail" ? patchGroupCounts(evidence.rows) : null;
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
        className: "dshpp-dot " + (ok ? "is-ok" : level ? "is-warn" : ""),
      }),
      "DSH ",
      h("b", null, compat.host_version || "…"),
      compat.cli_version &&
        compat.cli_version !== "unknown" &&
        compat.cli_version !== compat.host_version
        ? h("small", null, " · CLI ", compat.cli_version)
        : null,
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Compatibility level ",
      h(
        "b",
        null,
        level
          ? compatibilityLevelText(t, level)
          : info?.ok === false
            ? "read failed"
            : "checking",
      ),
      h(
        HelpTip,
        { title: "Compatibility level" },
        compat.message ||
          "The level follows the detected host component version. qualified means the patch anchors for that DSH version have been regression-tested one by one.",
      ),
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Disk write count ",
      h(
        "b",
        null,
        counts
          ? `${counts.applied}/${counts.denom}`
          : t("evidence." + evidence.kind),
        counts?.na > 0 ? ` · ${counts.na} not applicable on this machine` : "",
      ),
      h(
        HelpTip,
        { title: "Host patches" },
        "The actual write count is reported only when per-patch detail exists. Partially applied, missing or unreadable patches do not count as written.",
      ),
    ),
    h(
      "span",
      { className: "dshpp-strip-item" },
      "Plugin ",
      h("b", null, info?.plugin_version || __PANEL_VERSION__),
    ),
  );
}

/** The on-disk archive and the process entry are shown separately; a disk write does not imply the runtime has loaded it. */
export function LiangshenNotice({ info }) {
  const result = info?.liangshen_prompt;
  if (!result?.files?.length) return null;
  const labels = {
    already: "Written; takes effect after restart",
    pending: "Waiting for Apply; the current filter may drop the Purge section",
    pattern_miss: "Filter pattern mismatch",
    error: "File check failed",
  };
  return h(
    "details",
    {
      className:
        result.status === "already" ? "dshpp-layout-details" : "dshpp-warn",
      open: result.ok === false,
    },
    h(
      "summary",
      null,
      "Liangshen prompt filter · ",
      labels[result.status] || result.status,
    ),
    result.files.map((row) =>
      h(
        "p",
        { className: "dshpp-note", key: row.file },
        [labels[row.status] || row.status, row.file, row.error]
          .filter(Boolean)
          .join(" · "),
      ),
    ),
  );
}

export function LayoutNotice({ info }) {
  if (!info || (!info.asar_still_sealed && !info.host_layout)) return null;
  if (info.host_layout?.family === "tauri") {
    return h(
      "p",
      { className: "dshpp-note", role: "status" },
      info.host_layout.note,
    );
  }
  const sealed = info.asar_still_sealed === true;
  const note =
    info.host_layout?.note ||
    "The target disk still has app.asar; the load source of the current process is not yet confirmed.";
  const handoff = info.asar_handoff
    ? ` package swap: ${{ not_scheduled: "not scheduled yet: clicking Apply first verifies the unpacked result, and the swap is scheduled only after it passes", archive_reappeared: "the archive reappeared; an old swap record does not mean the current swap finished", backup_missing: "the original archive backup is missing, check diagnostics", unknown_target: "target instance not determined", unreadable: "the swap record is unreadable, check diagnostics", starting: "helper starting (readiness not yet confirmed)", ready: "helper ready", waiting_for_quit: "waiting for a full quit (macOS ⌘Q / Windows system tray)", waiting_for_unlock: "waiting for the archive to unlock", moving: "preserving the original archive", complete: "swap complete, open DSH manually", already_unsealed: "archive moved away, open DSH manually", failed: "failed, check diagnostics and follow the recovery doc", expired: "timed out, apply again or follow the recovery doc", helper_stopped: "the helper ended unexpectedly, apply again or follow the recovery doc" }[info.asar_handoff.phase] || info.asar_handoff.phase}.`
    : "";
  const failure = info.asar_handoff?.error;
  const detail = info.asar_handoff?.detail
    ? ` detail: ${info.asar_handoff.detail}${failure?.win32_code != null ? ` (Windows error ${failure.win32_code})` : ""}`
    : "";
  const layout = info.host_layout;
  if (
    info.ok !== false &&
    info.surface === "web" &&
    layout?.disk?.surface === "web" &&
    layout.state === "unknown_runtime" &&
    layout.process?.entry_layout === "unknown" &&
    layout.process.matches_target === null &&
    layout.disk.archive_exists === null &&
    layout.disk.unpacked_exists === null &&
    !info.desktop_exe &&
    !info.desktop_install &&
    !sealed &&
    !layout.errors?.length &&
    info.asar_handoff?.phase === "unknown_target" &&
    !info.asar_handoff.error &&
    !info.asar_handoff.detail
  ) {
    return h(
      "details",
      { className: "dshpp-layout-details" },
      h("summary", null, "Package swap: not applicable (web host)"),
      h(
        "p",
        { className: "dshpp-note" },
        "A web service needs no desktop archive swap. Raw diagnostics:",
        layout.state,
        " / ",
        info.asar_handoff.phase,
      ),
    );
  }
  const confirmed =
    info.host_layout?.state === "unpacked_entry" &&
    info.host_layout?.process?.matches_target === true &&
    info.host_layout?.disk?.archive_exists === false;
  const diskNote =
    info.host_layout?.disk?.archive_exists === true
      ? " The target disk still has app.asar."
      : "";
  const failed = info.asar_handoff?.phase === "failed";
  const warning =
    failed && (sealed || layout?.disk?.archive_exists)
      ? layout?.state === "archive_entry" &&
        layout.process?.matches_target === true
        ? " Swap not complete. The current service starts from app.asar, so disk write counts in app/ do not mean they were loaded this time."
        : " Swap not complete. We cannot confirm that changes in app/ were loaded; do not rely on disk write counts."
      : "";
  if (
    sealed ||
    !confirmed ||
    (layout?.disk?.runtime_link !== undefined &&
      layout.disk.runtime_link !== false)
  ) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      note,
      diskNote,
      warning,
      handoff,
      detail,
    );
  }
  // When the swap is fine only one confirmation line stays and the explanation folds into details:
  // it says "the entry does not mean it reloaded", a standing note that should not cost a line each time.
  return h(
    "details",
    { className: "dshpp-layout-details" },
    h("summary", null, "✓ Started from the unpacked directory (swap complete)"),
    h("p", { className: "dshpp-note" }, note, diskNote, handoff, detail),
  );
}

/** When the UI and the backend come from different packages this must be prominent, or users assume settings had no effect. */
export function VersionNotice({ info }) {
  if (info && info.ok === false) {
    return h(
      "p",
      { className: "dshpp-warn", role: "status" },
      `Status read failed: ${info.error || "endpoint unavailable"}. Host and patch state are unknown; click Refresh to retry, and if it keeps failing provide the OS, the DSH/plugin versions and this error.`,
    );
  }
  const backend = info?.plugin_version;
  if (!backend || backend === __PANEL_VERSION__) return null;
  return h(
    "p",
    { className: "dshpp-warn", role: "status" },
    `Official version ${backend}; UI ${__PANEL_VERSION__}. When the two differ, settings may not take effect; update to the same version and restart DSH.`,
  );
}

export function PurgePage() {
  const t = useT();
  const [tab, setTab] = useState("status");
  const [visited, setVisited] = useState({ status: true });
  const [info, setInfo] = useState(null);
  const select = (id) => {
    setTab(id);
    setVisited((v) => Object.assign({}, v, { [id]: true }));
  };
  const mergeInfo = useCallback((s) => s && setInfo(s), []);
  const active = TABS.find((row) => row[0] === tab) || TABS[0];
  return h(
    "div",
    { className: "dshpp-page" },
    h("style", null, PURGE_CSS + NATIVE_CSS + PAGE_CSS),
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
          __COMMUNITY__
            ? h(
                "span",
                { className: "dshpp-page-ver" },
                "Community " + __PANEL_VERSION__,
              )
            : null,
        ),
      ),
    ),
    h(VersionNotice, { info }),
    h(LayoutNotice, { info }),
    tab === "status" && h(LiangshenNotice, { info }),
    h(
      "nav",
      { className: "dshpp-page-tabs", role: "tablist" },
      TABS.map(([id, label]) =>
        h(
          "button",
          {
            key: id,
            type: "button",
            role: "tab",
            "aria-selected": tab === id ? "true" : "false",
            className: tab === id ? "is-on" : "",
            onClick: () => select(id),
          },
          label,
        ),
      ),
    ),
    h(
      "div",
      { className: "dshpp-page-body" },
      h(
        "div",
        { hidden: tab !== "status", className: "dshpp-sec" },
        h(StatusStrip, { info }),
        h(PurgifySection, {
          page: "status",
          active: tab === "status",
          onStatus: mergeInfo,
        }),
        h(StatusExtras),
        h(CommunityMaintenance, { localVersion: info?.plugin_version || "" }),
      ),
      h(
        "div",
        { hidden: tab !== "prompt", className: "dshpp-sec" },
        visited.prompt ? h(PurgifySection, { page: "prompt" }) : null,
        visited.prompt ? h(InjectSettings) : null,
      ),
      h(
        "div",
        { hidden: tab !== "rules", className: "dshpp-sec" },
        visited.rules ? h(RulesSection) : null,
      ),
      h(
        "div",
        { hidden: tab !== "skills", className: "dshpp-sec" },
        visited.skills ? h(SkillsSection) : null,
      ),
      h(
        "div",
        { hidden: tab !== "more", className: "dshpp-sec" },
        visited.more ? h(PurgifySection, { page: "more" }) : null,
      ),
      tab === "drill"
        ? h(
            "div",
            { className: "dshpp-sec dshpp-page-drill" },
            __dshPurgeDrill && __dshPurgeDrill.CSS
              ? h("style", { "data-dsh-purge-drill": "1" }, __dshPurgeDrill.CSS)
              : null,
            readDrillAuth()
              ? h(__dshPurgeDrill.Panel, { embedded: true })
              : h(
                  "div",
                  { className: "dshpp-card" },
                  h(
                    "p",
                    { className: "dshpp-muted" },
                    "The Drill Bench needs an authorization first.",
                  ),
                  h(
                    Btn,
                    {
                      kind: "primary",
                      onClick: () => {
                        setDock({ tab: "drill", authOpen: true });
                        requestDrill("auth");
                      },
                    },
                    "Go authorize",
                  ),
                ),
          )
        : null,
    ),
    h(
      "footer",
      { className: "dshpp-page-foot" },
      __COMMUNITY__
        ? "Independently maintained from YuJunZhiXue/dsh-purge 1.1.71 · MIT · original author attribution retained"
        : "UI independently maintained · based on YuJunZhiXue/dsh-purge 1.1.71 (MIT)",
    ),
  );
}

export { PurgeGlyph };
