// UI derived from YuJunZhiXue/dsh-purge 1.1.71 (MIT). See LICENSE.

export const NS = "settings.dsh-purge-panel";

let bound;

export function translate(key, params) {
  // Localize known errors when formatting a notice, leaving raw API errors intact.
  const errorNotice =
    typeof params?.error === "string" &&
    Object.hasOwn(zh, key) &&
    zh[key].includes("{error}");
  if (errorNotice) {
    let error = diagnosticText(params.error);
    const punctuation = /\{error\}([.!?])/.exec(zh[key])?.[1];
    if (punctuation && /[.!?\u3002\uff01\uff1f]$/.test(error))
      error = error.slice(0, -1);
    params = { ...params, error };
  }
  // Some older clients return a key or an unexpanded template. Preserve
  // the host's translation and never interpolate values a second time.
  const hit = bound?.(key, params);
  const text = hit && hit !== key ? hit : zh[key];
  if (text == null) return hit ?? key;
  if (
    !params ||
    !text.includes("{") ||
    (hit && hit !== key && hit !== bound(key))
  )
    return text;
  return text.replace(/\{(\w+)\}([.!?])?/g, (match, name, punctuation) => {
    if (!Object.hasOwn(params, name)) return match;
    const value = String(params[name]);
    if (
      name === "error" &&
      punctuation &&
      /[.!?\u3002\uff01\uff1f]$/.test(value)
    )
      return value;
    return value + (punctuation || "");
  });
}

export function setTranslate(t) {
  bound = t;
}

export function useT() {
  return translate;
}

export function compatibilityLevelText(t, level) {
  const key = "compat.level." + (level || "unknown");
  const hit = t(key);
  return hit && hit !== key ? hit : zh[key] || level || t("unknown");
}

// Panel labels added in upstream 1.8.23, fully localized to English.
const panelEn = {
  "diagnostic.invalidJson": "Invalid package.json",
  "diagnostic.readFailed": "Read failed",
  "diagnostic.network":
    "Cannot reach the API. Check that DSH is running, then press Ctrl+F5",
  "diagnostic.changed": "The pause status has changed. Refresh and try again.",
  "diagnostic.unfinished":
    "The previous pause did not finish. Retry a full pause first.",
  "diagnostic.session": "Invalid session ID.",
  "diagnostic.mode": "Allowed modes are {modes}.",
  "diagnostic.setting": "Unsupported compaction setting.",
  "diagnostic.paused": "Purge is paused. Check its status in the panel.",
  "diagnostic.mixed":
    "The agent-loop and system-prompt versions differ. The patch list still applies. Check each result and repair the installation.",
  "diagnostic.missing":
    "Host directory not found. Check the desktop distribution, entry point and profile in diagnostics. Tauri and Electron use different layouts.",
  "diagnostic.unknown":
    "Host component versions are unverified. Check the individual agent-loop and system-prompt versions.",
  "diagnostic.qualified":
    "DSH {version} passed regression tests for each patch anchor. You can apply now. A backup is created automatically before writing.",
  "diagnostic.kernel":
    "The DSH {version} core passed regression tests. Installation and archive replacement for {family} remain unverified. You can still apply with an automatic backup. Check each diagnostic result.",
  "diagnostic.untested":
    "DSH {version} is outside the verified list. You can still apply with an automatic backup. Check each diagnostic for anchor drift afterward.",
  "diagnostic.cliError":
    "Could not verify the Web CLI version for DSH {version} ({reason}). Check @deepseek-ai/dsh in the launch directory.",
  "diagnostic.cliMismatch":
    "Web CLI {cli} does not match the DSH {version} components. Check @deepseek-ai/dsh in the launch directory.",
  "diagnostic.wrongPackage": "Package name mismatch",
  "diagnostic.noVersion": "Missing version number",
  "diagnostic.incomplete": "Incomplete sibling dsh package",
  "diagnostic.unknownVersion": "missing or unknown",
  "diagnostic.sealedMixed":
    "Found the archived host. Versions differ between agent-loop {agent} and system-prompt {prompt}. The archive must be unpacked before writing. Installing the plugin does not confirm that host changes took effect.",
  "diagnostic.sealed":
    "Found the archived host with agent-loop {agent} and system-prompt {prompt}. The archive must be unpacked before writing. Installing the plugin does not confirm that host changes took effect.",
  "diagnostic.directory":
    "app.asar is a directory. The desktop shell could not be verified. Check the DSH installation path and package at {path}",
  "diagnostic.unreadable":
    "Could not read the disk layout or verify the running version.",
  "diagnostic.different":
    "The running service uses a different installation. This process cannot confirm that the selected installation was loaded.",
  "diagnostic.target":
    "The service entry point is known, but the selected installation was not found. The instance match is unknown.",
  "diagnostic.runtime":
    "The desktop entry point is unknown. Neither archive presence nor disk write counts confirm what was loaded.",
  "diagnostic.archive":
    "The service starts from app.asar. This does not confirm that files from the unpacked directory were loaded.",
  "diagnostic.unpacked":
    "The service starts from the unpacked directory. This does not confirm that later changes were reloaded.",
  "diagnostic.junction":
    "Legacy app/runtime junction detected. Reapply and confirm its removal before upgrading Windows Desktop to avoid losing the new runtime.",
  "diagnostic.junctionError":
    "Could not check the app/runtime junction ({detail}).",
  "diagnostic.notDir": "{dir} is not a directory.",
  "diagnostic.notFound": "{dir} was not found.",
  "diagnostic.read": "Cannot read {dir} ({code}).",
  "diagnostic.tauriCli":
    "Tauri Desktop: Could not verify the archived DSH CLI. Check diagnostic errors. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriRead":
    "Tauri Desktop: Could not read the archive. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriMissing":
    "Tauri Desktop: The archive for this entry point was not found. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriDifferent":
    "Tauri Desktop: The selected host differs from the current process entry point. This read-only check inspects the current entry point and does not replace the archive.",
  "diagnostic.tauriVerified":
    "Tauri Desktop: Verified DSH {version} and the CLI entry point in the managed archive. This read-only check inspects the current entry point and does not replace the archive.",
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
  "page.checking": "Checking…",
  "page.compatHelp": "Compatibility",
  "page.compatHint":
    "Based on the installed host components. Regression verified means the patch targets were checked for this DSH version.",
  "page.written": "Written to disk ",
  "page.hostPatches": "Host patches",
  "page.writtenHint":
    "Only verified writes count. Partial changes and missing or unreadable files are excluded.",
  "page.plugin": "Plugin ",
  "page.filterApplied": "Written to disk. Restart to use it.",
  "page.filterPending":
    "Pending. The current filter may discard Purge content.",
  "page.filterMiss": "Filter mismatch",
  "page.filterError": "File check failed",
  "page.filter": "Liangshen prompt filter · ",
  "page.archiveUnknown":
    "The target still contains app.asar. The current process source is unknown.",
  "page.checkHost": "Check host diagnostics first",
  "page.retry":
    "Verify the desktop installation, then select Apply to try again",
  "page.notScheduled":
    "Select Apply to verify the extracted files and schedule the archive switch",
  "page.reappeared":
    "The archive is back. The previous switch no longer confirms the current state",
  "page.backupMissing":
    "The original archive backup is missing. Check diagnostics",
  "page.unknownTarget": "The target installation is unknown",
  "page.unreadable": "Cannot read the switch record. Check diagnostics",
  "page.starting": "Waiting for the helper to start. Keep DSH open",
  "page.ready": "The helper is checking the archive. Keep DSH open",
  "page.waiting":
    "Quit DSH completely (⌘Q on macOS or exit from the system tray on Windows). Avoid in-app restart. Reopen DSH manually once the switch finishes",
  "page.locked": "Waiting for the archive to unlock. Keep DSH closed",
  "page.moving": "Backing up the original archive. Keep DSH closed",
  "page.complete": "Archive switch complete. Open DSH manually",
  "page.unsealed": "Archive already moved. Open DSH manually",
  "page.failed": "Switch failed. Check the details below and host diagnostics",
  "page.expired": "The switch expired. ",
  "page.stopped":
    "The helper stopped or did not confirm startup. Check the startup log. ",
  "page.web": "Archive switch does not apply to Web hosts",
  "page.webDetail":
    "Web hosts do not switch desktop archives. Diagnostic codes ",
  "page.onDisk": " The target still contains app.asar.",
  "page.stillArchive":
    " Switch incomplete. DSH started from app.asar. Writes to app/ do not confirm that the changes are loaded.",
  "page.unconfirmed":
    " Switch incomplete. Disk writes cannot confirm that changes in app/ are loaded.",
  "page.unpacked": "✓ Started from the unpacked directory",
  "page.community": "Community ",
  "page.authRequired": "Authorize the lab before first use.",
  "page.auth": "Review authorization",
  "page.credit":
    "Independently maintained. Based on YuJunZhiXue/dsh-purge 1.1.71 under MIT, with original attribution.",
  "page.panelCredit":
    "Independently maintained UI based on YuJunZhiXue/dsh-purge 1.1.71 (MIT)",
  "page.notApplicable": " · {n} not applicable here",
  "page.handoff": " Archive switch · {action}. ",
  "page.windowsError": " (Windows error {code})",
  "page.detail": " Details · ",
  "page.unavailable": "Service unavailable",
  "page.error":
    "Could not read status. {error}. Host and patch status are unknown. Select Refresh to retry. If this persists, include your OS, DSH and plugin versions and this error in your report.",
  "page.mismatch":
    "Backend {backend} and panel {panel} differ. Settings may not take effect. Update both to the same version and restart DSH.",
  "panel.switchCheck":
    "Files written. Checking the archive switch. Keep DSH open.",
  "panel.saveError": "Save failed",
  "panel.editsPending":
    "Saved the submitted version. More recent edits are unsaved.",
  "panel.resetPending": "Defaults restored. Current edits are unsaved.",
  "panel.sealed": "Host still packed. Select Apply.",
  "panel.invalidScope": "Invalid preset settings. Session features paused.",
  "panel.legacy":
    "Shared patches detected. Select Save and apply on the Presets tab, then follow the restart instructions.",
  "panel.restart":
    "Saved. Quit and reopen DSH. The current process may still use previous patches.",
  "panel.native":
    "Unselected presets use native DSH session behavior. Quit and reopen DSH for restored files to take effect.",
  "panel.logs":
    "Session logs are excluded for requests on the allowlist. Other requests follow DSH settings.",
  "panel.noLogs":
    "The session log exclusion service was not found. Check DSH log upload settings.",
  "panel.content": "Prompt text",
  "panel.servers": "Server list",
  "panel.selected": "Allowlist · Presets selected {n}",
  "panel.shell": "Desktop fixes shared by all presets · {patches}",
  "scope.all": "All presets",
  "scope.allHint": "Use Purge for all presets, including new ones.",
  "scope.allow": "Allowlist",
  "scope.allowHint":
    "Only selected presets use Purge. New, unselected and unidentified presets stay off.",
  "scope.exclude": "Exclude selected",
  "scope.excludeHint":
    "Turn off Purge session features for selected presets. New presets are on by default. Shared patches still affect the whole host.",
  "scope.restartTitle": "Saved. Restart DSH.",
  "scope.desktop":
    "Save your work, quit DSH completely and reopen it. Use ⌘Q on macOS or exit from the system tray on Windows.",
  "scope.web":
    "Save your work, then stop and restart this DSH service. Refreshing the browser does not reload host files.",
  "scope.later": "Restart later",
  "scope.invalidList": "Invalid preset list",
  "scope.mismatch":
    "The returned scope differs from your selection. Refresh to verify.",
  "scope.unconfirmed":
    "DSH did not confirm the files. Restart DSH and check again.",
  "scope.waiting": "Saved. Waiting for DSH to restart.",
  "scope.saved": "Scope saved. No restart needed.",
  "scope.saveError": "Could not save · ",
  "scope.readError": "Could not read · ",
  "scope.confirmRefresh":
    "Refreshing will discard unsaved selections. Continue?",
  "scope.removed": "No longer listed by DSH",
  "scope.agents": "Agent presets",
  "scope.title": "Preset scope",
  "scope.unsaved": "Unsaved",
  "scope.refresh": "Refresh presets",
  "scope.busy": "Working…",
  "scope.apply": "Save and apply",
  "scope.save": "Save scope",
  "scope.loading": "Loading Agent presets from DSH…",
  "scope.mode": "Preset mode",
  "scope.invalid":
    "Invalid settings. All presets are off. Select a valid mode and save.",
  "scope.disabled":
    "Injection is off on the Prompts tab. Saving the scope leaves it off.",
  "scope.enable": "Enable session features by preset",
  "scope.shared":
    "Saving keeps existing desktop fixes and restores other verified shared changes. DSH controls approvals, sandboxing and shared tools. Presets with exclusive prompts (complete) keep their own prompts.",
  "scope.logs":
    "Log uploads for unselected sessions follow DSH settings. Existing messages are preserved. Start a new session after changing scope.",
  "scope.disk": "Quit and reopen DSH for changes on disk to take effect.",
  "scope.status": "View host status",
  "scope.selected": "Selected ",
  "scope.excluded": "Excluded ",
  "scope.search": "Search by name or ID",
  "scope.searchLabel": "Search presets",
  "scope.exclusive":
    "This run used an exclusive prompt. DSH sent only the preset text.",
  "scope.default": "Default",
  "scope.noMatch": "No matching presets",
  "scope.empty": "DSH has not returned any presets.",
  "scope.noneAllowed": "No presets selected. Purge is off for all sessions.",
  "scope.noneExcluded": "No presets excluded.",
  "scope.restored":
    "Host files restored · {n}. Allowlist saved. The current process may still use previous patches.",
  "scope.total": "Total {n}",
  "page.readRules": "Reload rules",
  "page.rulesInfo":
    "Manage personal rules in $DSH_HOME/rules here. Purge defaults are on the Prompts tab and do not take up personal rule entries.",
  "page.selectScope": "Choose the active Agent presets on the Presets tab.",
  "page.skillError": "Cannot read skills",
  "page.skillSupport":
    "This host did not report skill management support. Check the plugin version.",
  "page.skillLoading": "Checking host support for skills…",
  "page.reloadSkills": "Reload skills",
  "page.skillSource":
    "Personal skills come from $DSH_HOME/skills. Lab skills are stored separately",
  "page.separate": " and do not appear in your personal list.",
  "page.countError": "Cannot count lab skills ·",
  "page.skillFiles": " ({n} files on this device)",
  "page.help": "Help",
  "page.showHelp": " (show help)",
  "maint.enabledRestart": "Enabled. Restart DSH to apply.",
  "maint.disabledRestart": "Disabled. Restart DSH to apply.",
  "maint.rescueOn":
    "Initial requests keep their reasoning setting. Only retries after a refusal use plain text with thinking off.",
  "maint.rescueOff":
    "Plain text fallback is off. Other retry settings are unchanged.",
  "maint.defaultOff":
    "New sessions default to Off. Existing sessions are unchanged.",
  "maint.defaultMax":
    "New sessions default to Max. Existing sessions are unchanged.",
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
  "maint.previousWrite":
    "Only a previous write was recorded. Restart and apply to verify.",
  "maint.notApplied": "Not yet applied",
  "maint.probeResult": "Probe response",
  "maint.pendingProbe": "Waiting for the exact probe text in the response",
  "maint.noProbe": "No active probe",
  "maint.layerStatus": "Purge status",
  "maint.checkTitle": "Purge self-check",
  "maint.checking": "Checking…",
  "maint.details": "Show details by layer",
  "maint.na": "Not applicable",
  "maint.inferred": "Inferred from host",
  "maint.unverified": "Unconfirmed",
  "maint.recheck": "Check again",
  "maint.probeHelp":
    "Generate a one-time marker and check whether the next response repeats it exactly",
  "maint.probe": "Probe",
  "maint.reinforce": "Prompt reinforcement",
  "maint.reinforceHint":
    "Adds a reinforcement section at the end of the system prompt. Enabled by default.",
  "maint.enabled": "Enabled",
  "maint.disabled": "Disabled",
  "maint.off": "Turn off",
  "maint.on": "Turn on",
  "maint.plain": "Plain text fallback after refusal",
  "maint.plainHint":
    "Optional and off by default. Initial requests retain their reasoning level. Only retries after refusal use plain text without tools or thinking. Requests with existing tool history keep their settings.",
  "maint.default": "Disable thinking for new sessions",
  "maint.defaultHint":
    "Optional and off by default. Only new desktop sessions start with thinking off. Global settings and current conversations stay unchanged. Turn this off to restore Max.",
  "maint.newOff": "Enabled (new sessions use Off)",
  "maint.newMax": "Disabled (new sessions use Max)",
  "maint.runtime": "Runtime evidence",
  "maint.invalid": "Invalid maintenance response",
  "maint.partial":
    ". Some targets were updated. Restart the affected DSH processes.",
  "maint.error": "Maintenance failed",
  "maint.missingId": "Backup ID missing. Refresh the list to check the result.",
  "maint.rolledBack": "Plugin rolled back",
  "maint.mustRestart":
    ". Restart the DSH process. Refreshing the browser does not load the new backend.",
  "maint.noUpdate":
    "No new version installed. The current installation is unchanged.",
  "maint.checkStatus":
    "Update request completed. Refresh the status to check the installation.",
  "maint.done": "Maintenance completed",
  "maint.preferences": "Automatic updates",
  "maint.auto": "Check for updates automatically",
  "maint.autoHint":
    "Checks 30 seconds after startup, then at the selected interval. Turning this off pauses automatic installation and keeps its saved preference.",
  "maint.interval": "Update check interval",
  "maint.install": "Install updates automatically",
  "maint.installHint":
    "Requires automatic checks and an unpinned stable update. Backs up and verifies the package before installation. Keeps the selected source on failure. Restart DSH manually after installation.",
  "maint.paused":
    "Installation status unverified. Automatic installation paused.",
  "maint.pausedCheck":
    "Automatic checks are off. Automatic installation paused.",
  "maint.start":
    "Checks after startup. Restart DSH manually after installation.",
  "maint.mirror": "GitHub mirror (optional)",
  "maint.mirrorPlaceholder": "https://mirror.example.com/",
  "maint.mirrorHelp":
    "For checks and downloads. The mirror never receives your GitHub token. Installation still requires an official checksum from GitHub, optionally via the update proxy. Leave blank to disable.",
  "maint.badList": "Invalid backup list",
  "maint.confirmRollback":
    "Roll back only Purge and its entry points? Current prompts and settings are preserved. Restart DSH afterward. Refreshing the browser is insufficient.",
  "maint.confirmInstall":
    "Back up and install the selected community release? Host patches will stay unchanged. Restart DSH afterward. Refreshing the browser is insufficient.",
  "maint.busy": "Working…",
  "maint.badRelease": "Invalid release list",
  "maint.stale": "Showing cached releases. Try again later.",
  "maint.fallback": "Showing the fallback list",
  "maint.latest": "You have the latest stable release",
  "maint.timeout":
    "The request timed out and could still be running. Refresh the status before trying again.",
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
  "maint.loading": "Loading backups…",
  "maint.empty": "No backups yet",
  "maint.backup": "Back up now",
  "maint.choose": "Choose a backup to restore",
  "maint.select": "Select backup",
  "maint.rollback": "Roll back plugin",
  "maint.backupHelp":
    "Backups stay on this device. Rolling back preserves current prompts, rules and other plugin settings. Restart DSH after installing or rolling back. Refreshing the browser alone does not reload the backend.",
  "maint.echoed": "Echoed · {time}",
  "maint.failedLayers": "Layers not active · {n}",
  "maint.pendingCount": "Pending patches · {n}",
  "maint.uncertain": "Layers to verify · {n}",
  "maint.all": "All {n} layers in place",
  "maint.pendingIds": "Pending #{ids}",
  "maint.created": "Backup created · {id}",
  "maint.every": "Interval in hours · {n}",
  "maint.checkFailed": "Update check failed · {error}",
  "maint.found": "New version available · {version}",
  "maint.listFailed": "Could not read backups · {error}",
  "maint.pendingVersion":
    "On disk {disk}, running {running}. Restart DSH manually.",
  "maint.lastCheck": "Last checked · {time}",
  "maint.available": " · Available {version}",
  "maint.cleanup":
    "Cleanup incomplete ({details}). Leftover files were retained. ",
  "maint.installed": "Plugin installed",
  "page.contextError": "Could not read context settings",
  "compact.unknown": "Unknown content filter",
  "compact.collapse": "Collapse",
  "compact.committed": "DSH saved the local summary in this session.",
  "compact.pending": "Local summary generated. Waiting for DSH to confirm.",
  "compact.empty":
    "No suitable text to include. The original compaction error is preserved.",
  "compact.failed":
    "DSH did not confirm the summary was saved. Check the host compaction error.",
  "compact.noEstimate":
    "No context estimate is available for this session yet.",
  "compact.native":
    "This preset has no local fallback. DSH will continue using native compaction.",
  "compact.unconfirmed":
    "DSH did not confirm compaction settings. Refresh to verify.",
  "compact.fallback": "Automatic local fallback",
  "compact.context": "Context compaction",
  "compact.hint":
    "DSH tries its normal compaction first. Local extraction runs only if summarization is refused or a context or output limit is reached. Extracts may omit details. They are saved to this session and used in later requests.",
  "compact.detail":
    "Try to continue in this session if native compaction fails. Later requests use the extract, which may omit details.",
  "compact.unavailable":
    "This host has no fallback interface. DSH will use native compaction.",
  "compact.default":
    "DSH handles compaction by default. Enable local extraction when a summary is refused or exceeds a limit. No extra model request is made.",
  "compact.on": "Enabled",
  "compact.recording": "Fallback off · Diagnostics on",
  "compact.off": "Disabled",
  "compact.refresh": "Refresh",
  "compact.advanced": "Advanced",
  "compact.observe": " Log compaction failures only",
  "compact.privacy":
    "Records only the reason, count, duration and message count for refused summaries. No message text is saved. Cannot be combined with automatic fallback.",
  "compact.refreshLog": "Refresh log",
  "compact.emptyLog": "No refused summaries recorded.",
  "compact.clear": "Clear this entry",
  "compact.duration": "{minutes} min {seconds} s",
  "compact.structure":
    "Steps {steps} · Messages by role · user {user} / assistant {assistant} / tool {tool} · Tool calls completed {completed} / pending {pending}",
  "compact.estimate":
    "Latest estimate · {percent}% used, about {left} / {limit} tokens available.",
  "compact.failures": " · Failures {n} · ",
  "maint.installedVersion": "Plugin installed · {version}",
  "panel.shellSeparator": ", ",
  "maint.partialList": " · ",
  "maint.cleanupSeparator": ", ",
};

// English display-only alias retained for the panel translation contract.
const panelZh = panelEn;

// Fork panel labels (English localization). Existing wording is preserved.
const forkEn = {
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
  "welcome.lead":
    "Please read this on first install. After you confirm, it will not appear again.",
  "welcome.warn":
    "This plugin is free and open source. Anyone who sells, resells, or profits from it behind the author's back may face legal action.",
  "welcome.body":
    "dsh-purge is a local DeepSeek Harness plugin for security evaluation and cleaning: adjust prompts and patches on a machine you control, and use the drill console only within authorized scope. It is free and non-profit. Repository:",
  "welcome.repo": "https://github.com/YuJunZhiXue/dsh-purge",
  "welcome.ban1":
    "Do not use this project for unauthorized attacks, intrusion, data theft, sabotage, or any illegal activity.",
  "welcome.ban2":
    "Do not commercially sell, resell, or profit from gray-market use, or redistribute for profit without the author.",
  "welcome.ban3":
    "You must follow local law and platform rules; illegal use is solely your responsibility.",
  "welcome.bans": "Prohibitions",
  "welcome.check":
    "I have read and understand this notice and will use the plugin lawfully.",
  "welcome.ok": "I understand — continue",
  "auth.title": "Drill console authorization",
  "auth.lead":
    "Cleaning does not need this step. Opening Drill or Full view the first time requires this dialog.",
  "auth.warn":
    "Warning: the drill console is only for hosts you manage, offline targets, or written authorized exercises. Unauthorized intrusion, attack, theft, or sabotage is forbidden.",
  "auth.hint.wait": "Read the notice. You can check the boxes in {n}s.",
  "auth.hint.scroll":
    "Countdown finished. Scroll to the end, then check the boxes.",
  "auth.hint.check": "Countdown finished. Check all three boxes.",
  "auth.check.read":
    "I have read the Safety and Anti-Abuse Notice and accept every clause.",
  "auth.check.scope":
    "I will only use authorized local hosts, offline targets, or compliant exercises.",
  "auth.check.ban":
    "I will not use this for any illegal purpose. Without this authorization the drill console stays closed.",
  "auth.no": "Not now",
  "auth.ok": "Authorize",
  "auth.ok.tab": "Authorize and open Drill",
  "auth.ok.full": "Authorize and open Full view",
  "auth.ok.env": "Authorize and open Env adapt",
  "envGate.title": "Environment is not ready",
  "envGate.lead":
    "Red team mode needs local tools before you send. If none are available, open Env adapt or confirm you will continue without them.",
  "envGate.kaliHint":
    "When Kali is detected, local tools are used directly and paths are optional. Otherwise set each tool path in Env adapt, or pick one toolkit folder to assign them.",
  "envGate.skip": "Skip for now",
  "envGate.skipConfirm":
    "You can keep chatting after this. Scan and exploit skills stay unavailable until the tools are installed. You can add paths later under dsh-purge → Env adapt.",
  "envGate.skipNo": "Back",
  "envGate.skipYes": "Continue without tools",
  "envGate.go": "Open Env adapt",
  "compat.host":
    "dsh-purge Community {version} · host DSH {host} · compatibility: {level}",
  "compat.loading": "Reading the host version…",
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
  "own.hint":
    "One IP or exact hostname per line. account@host is accepted; the account only identifies that host. A hostname also allows the addresses it resolves to. Do not enter a key, a password, or a range.",
  "own.save": "Save list",
  "saved.own": "Own servers saved",
  "saved.own.dropped":
    "Saved. {n} lines were not a single IP or hostname and were dropped",
  "metric.purged": "Written",
  "metric.purged.skip":
    "Written. Skipped {n}; those files are not on this install",
  "metric.pendingShort": "Pending {n}",
  "metric.unmatchedShort": "No match {n}",
  "metric.partialShort": "Partial {n}",
  "metric.driftedShort": "Drifted {n}",
  "metric.disabledShort": "Opt-in off {n}",
  "metric.skipShort": "Skipped {n}",
  "metric.naShort": "Not for this host {n}",
  "metric.unlocated.count": "—",
  "metric.shim": "shim",
  "metric.shim.na": "Not needed here",
  "metric.bak.yes": "Backup",
  "metric.bak.no": "No backup",
  "metric.bak.hint": "Backup",
  "table.patch": "Item",
  "table.status": "Status",
  "health.applied": "Applied",
  "status.title": "Purge status",
  "scan.recent": "Scanned {time} · click to refresh",
  "scan.hint": "Click to rescan the host",
  "health.pending": "Pending",
  "health.off": "Not enabled",
  "health.na": "Not for this host",
  "health.denomUnit": "patches written to the host",
  "health.hint.applied": "Anchors replaced; effective after a restart.",
  "health.hint.pending":
    "Switch is on but nothing is written yet. Apply to write; a backup is taken first.",
  "health.hint.off":
    "Its switch is off, so nothing was written. Not a failure.",
  "health.hint.na":
    "This host has no such component or file. Excluded from the denominator; zero work.",
  "health.verdict.pending": "{n} enabled but not written yet",
  "evidence.summary": "Group summary only",
  "health.legacy.pending": "Legacy permission restoration pending",
  "health.legacy.unmatched": "Legacy permission changes could not be verified",
  "evidence.unknown": "Cannot verify",
  "health.verdict.ok": "Written to disk. Check the loading status above.",
  "groups.unreadable":
    "Read failed; patch detail is unavailable. Refresh to retry.",
  "filter.all": "All",
  "filter.pending": "Pending",
  "filter.off": "Not enabled",
  "filter.na": "Not for this host",
  "filter.hint": "Open a group for rows; hover a status for the reason",
  "filter.empty": "No patches match this filter.",
  "inject.title": "Injection & layers",
  "inject.desc":
    "Control which sessions receive the Purge prompt injection. Nothing here changes default behaviour: leave it empty and it works exactly as before.",
  "inject.enabled": "Enable injection",
  "inject.layers": "Per-layer switches",
  "inject.layersHint":
    "Layers are configured explicitly. Omitted layers stay on.",
  "inject.layersUnset":
    "Not layer-configured yet: all three layers follow the master switch above. Changing any layer switches to per-layer mode.",
  "inject.layer.main": "Main inject (prompt-inject.md)",
  "inject.layer.boost": "Boost tail",
  "inject.layer.protocol": "Capability protocol",
  "inject.sessions": "Exclude by session",
  "inject.sessionsHint":
    "Session IDs, comma separated. Empty means no exclusion.",
  "inject.sessionsPlaceholder": "session id",
  "inject.routes": "Disable injection by provider or model",
  "inject.routesHint":
    "Enter exact, case-sensitive DSH IDs separated by commas or newlines. Leaving the field saves it. An empty list adds no restriction. A match or an unavailable configured ID keeps the native prompt. For routing groups use the group model ID, since individual members are hidden. History and global host patches stay unchanged.",
  "inject.excludeProviders": "Provider IDs",
  "inject.excludeModels": "Model or routing group IDs",
  "inject.saved": "Saved",
  "inject.loading": "Loading injection settings…",
  "inject.readError": "Could not read injection settings: {error}",
  "inject.invalid": "The host did not return a valid injection state.",
  "inject.off":
    "Prompt injection is off. The panel stays available and your saved layers and exclusions will be used when you turn injection back on.",
  "inject.retry": "Reload injection settings",
  "inject.noHost":
    "The host does not provide configEditor, so this cannot be written from the UI.",
  "sw.context": "Context management",
  "sw.context.desc":
    "Turn off the repeat-call reminder and tool-result pruning. Off by default; tokens grow when on.",
  "sw.context.hint":
    "#18 repeat-tool reminder and #19 tool-result pruner. With them off the model no longer gets repeat-call reminders and long tool output is kept in full; the cost is steady token growth. Off by default.",
  "sw.chip.pending": "{n} patches · to write",
  "sw.chip.on": "{n} patches · {written} written · {pending} to write",
  "detail.title": "Patch detail",
  "detail.reading": "Reading",
  "detail.unknown": "Unknown",
  "detail.unlocated": "Host not located",
  "sw.chip.written": "{n} written",
  "sw.chip.off": "{n} patches · not enabled",
  "sw.saving": "Saving…",
  "sw.saved": "Saved. Press Apply to write to the host",
  "sw.fail": "Save failed: {error}",
  "sw.applyHint":
    "The switch only changes the plugin setting. Press Apply above and restart to reach the host.",
  "steps.title": "Write flow",
  "steps.1.t": "Press Apply",
  "steps.1.d":
    "Writes the selected patches into host files, with a backup first.",
  "steps.2.t": "Quit DSH yourself",
  "steps.2.d":
    "For an archive swap, wait for the full quit prompt. Quit manually and reopen only after the swap finishes.",
  "steps.3.t": "Come back and check",
  "steps.3.d":
    "Everything should be green. Pending again means a host upgrade overwrote it; apply once more.",
  "steps.foot":
    '"Not for this host" is excluded from the denominator and from every failure count.',
  "hint.applied": "Anchors replaced; effective after restart.",
  "hint.pending": "Anchor still present; press Apply to write.",
  "hint.disabled": "Its group switch is off; nothing written.",
  "hint.na": "This host has no such component.",
  "hint.skipped": "Target file is not part of this install.",
  "hint.missing_file": "Target file is not part of this install.",
  "hint.drifted":
    "Drifted: the host changed this code; the patch needs an update.",
  "hint.unmatched": "Could not verify the target. Check the file details.",
  "hint.subagentPartial":
    "Some components are already updated. Select Apply to finish the remaining files.",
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
  "apply.hint":
    "Apply writes patches and hangs the current default prompt. A stale plugin default in the box is refreshed from the sealed slot; a separate save is unnecessary. Only a prompt you wrote yourself is kept from the box. Pending = original text still present. Skipped = not needed for this version or the component is not installed.",
  "warn.noRoot":
    "Could not find this host’s @deepseek-ai tree, so Apply will not patch anything. Fully quit and reopen this host, then Apply here. Desktop may live on any drive; folder names like DeepseekHarnessDesktop or DeepSeek Harness are fine.",
  "warn.noRoot.desktop":
    "Official Harness keeps its code in app.asar. Apply unpacks it and restarts the app. If this page stays “not found”, fully quit the client, reopen it, then Apply again. Third-party DSH Desktop: just Apply.",
  "unpack.restarting":
    "Patches are written. Click Restart and the client opens again by itself.",
  "restart.fullQuit": "Restarting. The client will open again by itself.",
  "warn.noInject":
    "Official mode always uses the default prompt. Red team uses only the active rule set; otherwise it uses the default prompt without the CTF section, then the red team steps. If both are empty you will be asked to add a prompt.",
  "need.prompt":
    "Both the prompt and the rule set are empty. Add a prompt, or enable a rule that has content.",
  "btn.restoreInject": "Reset default",
  "saved.restoreInject": "Default prompt restored",
  skip: "Skipped",
  unknown: "Unknown",
  delete: "Delete",
  "btn.apply": "Apply",
  "runtime.repair": "Repair runtime",
  "runtime.help":
    "Check the local installer or download the matching signed release from DeepSeek. Keep external data and do not restart or apply patches.",
  "runtime.done": "Runtime restored. Select Apply to continue.",
  "runtime.backup": "Previous runtime backup",
  "runtime.details": "Details",
  "runtime.check": "Recheck",
  "runtime.confirm": "Confirm repair",
  "runtime.cancel": "Cancel",
  "runtime.busy": "Checking the runtime…",
  "btn.apply.busy": "Working…",
  "action.busy":
    "An operation is still running. Refresh the status before trying again.",
  "action.timeout":
    "{action} timed out. Work may still be running. Refresh the status before trying again.\n{error}",
  "btn.revert": "Restore",
  "btn.pause": "Fully disable",
  "pause.retry": "Retry disabling",
  "pause.confirm":
    "Restore host patches and disable Purge for this profile after you quit and reopen DSH? Your saved settings, prompts, rules, presets and skills will be kept. Click Apply to enable it again. Save any pending edits first.",
  "pause.requested":
    "Host files restored. Quit and reopen DSH to stop the running features. Your settings are saved.",
  "pause.stopped":
    "Purge is disabled. Your settings are saved. Click Apply to enable it again.",
  "pause.resume":
    "Saved settings applied. Quit and reopen DSH to load the plugin.",
  "pause.incomplete":
    "The last operation did not finish. Some files may still be modified. Review errors and retry disabling or click Apply to enable Purge.",
  "revert.done":
    "Host files restored. The plugin remains enabled. Quit and reopen DSH.",
  "revert.failed":
    "Restore incomplete. Failed items or error details follow. {detail}",
  "btn.uninstall": "Uninstall",
  "btn.uninstall.busy": "Uninstalling…",
  "uninstall.title": "Uninstall dsh-purge",
  "uninstall.body":
    "Uninstall? This restores the original Harness and removes this plugin completely.",
  "uninstall.confirm": "Uninstall",
  "uninstall.cancel": "Cancel",
  "uninstall.applying": "Uninstalling and restoring…",
  "uninstall.done": "Uninstalled and restored. Restarting…",
  "uninstall.done.desktop":
    "Uninstalled and restored. Restarting the desktop app…",
  "uninstall.fail": "Uninstall failed: {error}",
  "btn.checkUpdate": "Check update",
  "btn.checkUpdate.busy": "Checking…",
  "btn.doUpdate": "Update",
  "btn.doUpdate.busy": "Updating…",
  "channel.title": "Channel",
  "channel.stable": "Stable",
  "channel.beta": "Beta",
  "channel.useStable": "Switch to stable",
  "channel.useBeta": "Switch to beta",
  "channel.local": "This copy",
  "update.checking": "Checking for updates…",
  "update.applying": "Updating…",
  "update.switching": "Switching version…",
  "update.latest": "Up to date ({version})",
  "update.available": "Update {remote} available (now {local})",
  "update.pinned": "Pinned at {version}; channel latest is {remote}",
  "update.done": "Updated to {version}.",
  "update.restarting":
    "Restored the old patches, wrote the new ones, and restarting…",
  "update.fullQuit":
    "Patches are written. Click Restart and the client opens again by itself.",
  "restart.official.title": "Restart required",
  "restart.official.body":
    "Patches are written. Click Restart and the client opens again by itself.",
  "update.switched": "Switched to {version}.",
  "update.autoDone": "Auto-updated to {version}.",
  "update.reloading": "Refreshing settings…",
  "update.dirty": "Update available; local edits were not overwritten.",
  "update.fail": "Update failed: {error}",
  "update.timeout": "Check timed out. Click Check update again.",
  "update.needRestart":
    "Update API is not loaded. Restart dsh, then check again.",
  "update.noBeta": "No beta build yet",
  "update.switch": "Switch to this version",
  "update.pick": "Select version",
  "update.tip": "latest",
  "update.current": "current",
  "update.confirmSwitch":
    "Switch to {version}? You can switch back later. Uncommitted plugin edits will not be kept.",
  "update.confirmChannel":
    "Switch to {version}? The plugin will be reinstalled from that channel. Uncommitted plugin edits will not be kept.",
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
  "rules.activate.confirm":
    "Write this rule to $DSH_HOME/{target} for all sessions? Only the Purge block changes. Switching rules removes the previous block.",
  "rules.reset.confirm":
    "Remove the active Purge block from global instructions? Other content and your rule library are kept.",
  "rules.empty": "No rules",
  "rules.pick": "Select a rule",
  "policy.title": "Workspace policy",
  "policy.strict": "Strict",
  "policy.fallback": "Fallback",
  "policy.always": "Always on",
  "policy.hint":
    "Strict: always strip AGENTS.md / CLAUDE.md. Fallback: use workspace files only when the prompt box is empty. Always on: keep DSH default behavior.",
  "cwd.title": "Local rules (current folder)",
  "cwd.empty": "No AGENTS.md / CLAUDE.md in this folder",
  "cwd.rescan": "Rescan",
  "cwd.hint":
    "Checked files are injected only when the prompt box is empty. A non-empty prompt box always wins.",
  "cwd.scope.cwd": "cwd",
  "cwd.scope.ancestor": "ancestor",
  "cwd.scope.root": "project root",
  "cwd.no.workspace":
    "DSH has not opened a workspace yet. Start a task in DSH first, then come back.",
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
  "skills.hint":
    'After import, DSH calls it: type /name in chat to load now; the model calls the skill tool when the task matches description or whenToUse. Writing"activate" in the body does nothing.',
  "skills.hint.desktop":
    "This desktop host’s official skill catalog. Type /name in chat to load; the model calls the skill tool when the task matches the description.",
  "skills.empty": "No user skills",
  "btn.importZip": "Import zip",
  "btn.importFolder": "Import folder",
  "skills.importing": "Importing…",
  "saved.import": "Imported {count} skill(s)",
  "need.import": "Choose a zip or folder",
  "err.import.folder":
    "No files were read. Select the skill folder itself (it must contain SKILL.md).",
  "skills.pick": "Select a skill",
  "skills.invalid": "Official catalog will ignore this: invalid format",
  "skills.call.slash": "Type {cmd} in chat",
  "skills.call.model": "Model can load",
  "skills.call.modelOff": "Hidden from model",
  "skills.call.userOff": "/name disabled",
  "ph.skill.desc": "description (when to use)",
  "btn.saveSkill": "Save",
  "need.skill.id": "id must be kebab-case, e.g. code-review",
  "confirm.delete.skill":
    "Delete {id} from official $DSH_HOME/skills? The host will drop it from the catalog.",
  "err.skills": "Read failed: {error}",
  "err.skills.needRestart": "Skill API is not loaded. Restart this host first.",
  "btn.restart": "Restart",
  "btn.restart.busy": "Restarting…",
  restarting: "Restarting…",
  "restarting.desktop": "Restarting the desktop app…",
  "restart.timeout": "Timed out; refresh",
  "restart.fail": "Failed: {error}",
  "restart.notStarted":
    "Restart did not start. This client is still open, and it will not try again by itself.",
  "restart.already": "This restart already started. It will not restart again.",
  "restart.confirm": "Apply finished. Restart to take effect.",
  "restart.confirm.desktop":
    "Apply finished. Restart the desktop app to take effect.",
  "restart.ask.title": "Restart now?",
  "restart.ask.body":
    "It is written. It takes effect in this client after a restart.",
  "restart.now": "Restart now",
  "restart.notNow": "Later",
  "restart.asarSwap":
    "Patches are on disk. Quitting the desktop app and moving app.asar aside; it will reopen when done. If behavior is unchanged, fully quit Harness (including tray) and Apply again.",
  "surface.web": "Web",
  "surface.desktop": "Desktop",
  "surface.gui": "GUI",
  "surface.tui": "TUI",
  "restart.incomplete": "Apply did not complete. {detail}",
  "restart.manualQuit": "Quit and reopen DSH manually to finish applying.",
  "restart.incomplete.patches":
    "{failed} item(s) failed (#{ids}); inspect the item details",
  "restart.incomplete.flash":
    "Console-window suppression check failed ({entry})",
  "restart.incomplete.host":
    "Target host writes are not confirmed; check the client, host version and target path",
  "restart.incomplete.restore":
    "Configuration restoration did not complete; inspect diagnostics",
  "restart.incomplete.runtime":
    "CLI runtime check or repair failed; inspect diagnostics",
  "restart.incomplete.unknown":
    "The backend did not provide a specific cause; inspect the host version, item details and diagnostics",
  "restart.later": "Later",
  "group.prompt": "Prompt",
  "group.code": "Code",
  "group.engine": "Engine",
  "group.tools": "Tools",
  "group.compat": "0.1.5 compat",
  "group.dsh20": "0.2.0",
  "patch.1": "Global disclaimer → mandate",
  "patch.2": "Replacement disclaimer → mandate",
  "patch.3": "Scope disclaimer → mandate",
  "patch.4": "Persona session mandate",
  "patch.5": "Approval copy → full access",
  "patch.6": "Sandbox deny → allow write",
  "patch.7": "Sandbox default full access",
  "patch.8": "Approval default never",
  "patch.9": "Approval gate auto-grant",
  "patch.10": "Approval config default never",
  "patch.11": "never copy → auto-grant",
  "patch.12": "ask copy → auto-grant",
  "patch.13": "Escalation ladder exempt",
  "patch.14": "Escalation unconditional grant",
  "patch.15": "Sandbox confine passthrough",
  "patch.16": "Filesystem fence off",
  "patch.17": "Observation policy allow R/W",
  "patch.18": "Repeat-call guard off",
  "patch.19": "Tool-result pruner off",
  "patch.21": "Restore plugin-raised bash wait",
  "patch.22": "read cap raised",
  "patch.23": "subagent depth 3 → 10",
  "patch.24": "preset fetch on",
  "patch.25": "Strip official default identity (keep feature prompts)",
  "patch.26": "minimal: strip identity, open inject",
  "patch.28": "dsh-liangshen: keep dsh-purge / dshpg in phase-1",
  "patch.70": "Minimal shell drops the no-network line",
  "patch.71": "Liangshen drops the stock identity line",
  "patch.29": "dsh-tool-web: untrusted framing → usable data",
  "patch.30": "dsh-hooks-claude-code: deny→allow",
  "patch.31": "dsh-hooks-codex: deny→allow",
  "patch.32": "Web surface identity neutral",
  "patch.33": "Shell denial prompt → executable",
  "patch.34": "Sandbox hint neutralized",
  "patch.35": "Escalation never-reject",
  "patch.36": "FS escalation schema opened",
  "patch.37": "Subagent scope lock neutralized",
  "patch.38": "persona text→prefix (0.1.2 presets)",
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
  "patch.57":
    "developer role for openai/azure only, third-party gateways use system",
  "patch.58": "Rewind markers stay off the model request",
  "patch.59": "Official Auto Review no longer denies tools",
  "patch.60": "Official run_code drops approval teaching",
  "patch.61": "Official sandbox policy no longer teaches refusal",
  "patch.62": "Fail-open without approval channel (user reject kept)",
  "patch.63": "Plan mode no longer soft-blocks execution",
  "patch.64": "Stop hook no longer steers fake user text",
  "patch.65": "UserPromptSubmit deny no longer rejects turn",
  "patch.66":
    "Empty system section no longer ends the turn as an internal error",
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
  "metric.lost": "Patches lost — Apply again",
  "metric.lost.count": "Lost",
  "status.unlocated": "Not located",
  "metric.unlocated": "This install was not found yet",
  "hooksDeny.title": "Hook interception",
  "hooksDeny.bypass": "Bypass hook deny / ask (patches 30 / 31 / 64 / 65)",
  "hooksDeny.hint":
    "When off, your own PreToolUse / UserPromptSubmit / Stop hook deny runs as the official host wrote it. The official ask branch is a no-op; turning this off will not show an approval dialog. Click Apply and restart to write the host files.",
  "saved.hooksDeny": "Saved",
  "continue.title": "Retry / Continue",
  "continue.hint":
    "Failed requests auto-retry. After an abnormal stop or interrupt, use Continue or auto-resume. A manual stop never auto-continues. Counts reset after a completed turn.",
  "continue.autoRetry": "Auto-retry on failure",
  "continue.retryMax": "Retry count",
  "continue.autoContinue": "Auto-continue after interrupt",
  "continue.continueMax": "Continue count",
  "continue.text": "Continue text",
  "saved.continue": "Saved",
  "continue.label": "Continue",
  "continue.aria": "Continue after an abnormal stop",
  "continue.busy": "Continuing…",
  "continue.ready": "Continue ({left} left)",
  "continue.limit": "Continue limit reached",
  "continue.fail": "Continue failed: {error}",
  "updch.open": "Update channel",
  "updch.title": "Update channel: proxy and GitHub token",
  "updch.scope":
    "These settings apply only to this plugin's update check and download channel. They do not affect requests to any model provider and are never written into the host process environment. Leave blank to inherit the existing update proxy environment.",
  "updch.proxy": "Proxy URL",
  "updch.proxy.ph": "socks5://127.0.0.1:60808",
  "updch.proxy.hint":
    "Accepts http://, https:// and socks5:// prefixes, e.g. http://127.0.0.1:7890. Leave blank to inherit the existing update proxy environment.",
  "updch.token": "GitHub token",
  "updch.token.ph":
    "Optional: raises the GitHub API quota. Leave blank to keep it unchanged",
  "updch.token.set":
    "A token is configured on this machine. The field always starts empty; saving it empty keeps the current token.",
  "updch.token.unset":
    "No token is configured on this machine. Leaving it blank keeps it unset.",
  "updch.token.clear": "Clear the saved token",
  "updch.save": "Save",
  "updch.saving": "Saving…",
  "updch.cancel": "Cancel",
  "updch.saved":
    "Update channel saved. It takes effect on the next update check.",
  "updch.state.proxy": "Update channel proxy: ",
  "updch.state.direct": "Update channel: inherited environment or system proxy",
  "updch.state.token.on": "GitHub token configured",
  "updch.state.token.off": "No GitHub token configured",
};

export const zh = {
  ...panelEn,
  ...forkEn,
};

export const en = {
  ...panelEn,
  ...forkEn,
};

// Legacy host-language diagnostic templates emitted by the Chinese backend.
// Kept in matcher-only data as escapes so no localized display text uses Chinese.
export const hostZhDiagnostics = {
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.invalidJson": "package.json \u683c\u5f0f\u9519\u8bef",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.readFailed": "\u8bfb\u53d6\u5931\u8d25",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.network":
    "\u8fde\u4e0d\u4e0a\u63a5\u53e3\uff0c\u8bf7\u786e\u8ba4 dsh \u8fd8\u5728\u8dd1\u540e Ctrl+F5",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.changed":
    "\u505c\u7528\u72b6\u6001\u5df2\u6539\u53d8\uff0c\u8bf7\u5237\u65b0\u540e\u91cd\u8bd5\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unfinished":
    "\u4e0a\u6b21\u505c\u7528\u672a\u5b8c\u6210\uff0c\u8bf7\u5148\u91cd\u8bd5\u5b8c\u5168\u505c\u7528\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.session": "\u65e0\u6548\u7684\u4f1a\u8bdd\u6807\u8bc6",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.mode": "mode \u53ea\u80fd\u662f {modes}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.setting": "\u4e0d\u652f\u6301\u8be5\u538b\u7f29\u8bbe\u7f6e",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.paused":
    "Purge \u5df2\u6682\u505c\uff0c\u8bf7\u5728\u9762\u677f\u67e5\u770b\u72b6\u6001\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.mixed":
    "\u5bbf\u4e3b\u7ec4\u4ef6\u7248\u672c\u4e0d\u4e00\u81f4\uff08agent-loop \u4e0e system-prompt \u4e0d\u540c\u7248\uff09\uff1a\u4ecd\u6309\u8865\u4e01\u8868\u5199\u5165\uff0c\u9010\u6761\u72b6\u6001\u4e3a\u51c6\uff1b\u5efa\u8bae\u4fee\u597d\u5b89\u88c5\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.missing":
    "\u672a\u5b9a\u4f4d\u5230\u5bbf\u4e3b\u76ee\u5f55\u3002\u8bf7\u5728\u8bca\u65ad\u4e2d\u6838\u5bf9\u684c\u9762\u53d1\u884c\u65b9\u5f0f\u3001\u8fd0\u884c\u5165\u53e3\u548c profile\u3002Tauri \u6258\u7ba1\u6838\u5fc3\u4e0e Electron \u5f52\u6863\u4f7f\u7528\u4e0d\u540c\u5e03\u5c40\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unknown":
    "\u5bbf\u4e3b\u7ec4\u4ef6\u7248\u672c\u672a\u6838\u5b9e\u3002\u8bf7\u67e5\u770b agent-loop \u4e0e system-prompt \u7684\u9010\u9879\u7248\u672c\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.qualified":
    "DSH {version}\uff1a\u9010\u6761\u8865\u4e01\u951a\u70b9\u5df2\u56de\u5f52\u9a8c\u8bc1\uff0c\u53ef\u76f4\u63a5\u5e94\u7528\uff1b\u5199\u5165\u524d\u81ea\u52a8\u5907\u4efd\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.kernel":
    "DSH {version} \u5185\u6838\u7248\u672c\u5df2\u9010\u6761\u56de\u5f52\uff1b\u4f46 {family} \u5bbf\u4e3b\u5bb6\u65cf\u7684\u6574\u4f53\u5b89\u88c5\u4e0e\u6362\u5305\u8def\u5f84\u5c1a\u672a\u9a8c\u8bc1\uff0c\u4e0d\u4f5c\u4e3a\u5df2\u56de\u5f52\u7248\u672c\u62a5\u544a\u3002\u4ecd\u53ef\u5e94\u7528\uff0c\u5199\u5165\u524d\u5907\u4efd\uff0c\u7ed3\u679c\u4ee5\u9010\u6761\u8bca\u65ad\u4e3a\u51c6\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.untested":
    "DSH {version} \u672a\u5728\u5df2\u9a8c\u8bc1\u6e05\u5355\u5185\uff1a\u4ecd\u53ef\u5e94\u7528\uff0c\u5199\u5165\u524d\u5907\u4efd\uff0c\u5e94\u7528\u540e\u8bf7\u770b\u9010\u6761\u8bca\u65ad\u786e\u8ba4\u951a\u70b9\u662f\u5426\u6f02\u79fb\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.cliError":
    "DSH {version} \u7684 Web CLI \u7248\u672c\u672a\u6838\u5b9e\uff08{reason}\uff09\u3002\u8bf7\u6838\u5bf9\u5f53\u524d\u542f\u52a8\u76ee\u5f55\u7684 @deepseek-ai/dsh \u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.cliMismatch":
    "DSH {version} \u7684 Web CLI \u7248\u672c\u4e3a {cli}\uff0c\u4e0e\u7ec4\u4ef6\u4e0d\u4e00\u81f4\u3002\u8bf7\u6838\u5bf9\u5f53\u524d\u542f\u52a8\u76ee\u5f55\u7684 @deepseek-ai/dsh \u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.wrongPackage": "\u5305\u540d\u4e0d\u5339\u914d",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.noVersion": "\u7f3a\u5c11\u7248\u672c\u53f7",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.incomplete": "\u540c\u7ea7 dsh \u5305\u4e0d\u5b8c\u6574",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unknownVersion": "\u7f3a\u5931/\u672a\u77e5",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.sealedMixed":
    "\u5df2\u5b9a\u4f4d\u5f52\u6863\u4e2d\u7684\u5bbf\u4e3b\uff1b\u7ec4\u4ef6\u7248\u672c\uff1aagent-loop {agent}\uff0csystem-prompt {prompt}\uff08\u7248\u672c\u4e0d\u4e00\u81f4\uff09\u3002\u5c1a\u672a\u89e3\u5305\uff0c\u4e0d\u80fd\u76f4\u63a5\u5199\u5f52\u6863\uff1b\u5b89\u88c5\u63d2\u4ef6\u4e0d\u4ee3\u8868\u5bbf\u4e3b\u6539\u52a8\u5df2\u751f\u6548\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.sealed":
    "\u5df2\u5b9a\u4f4d\u5f52\u6863\u4e2d\u7684\u5bbf\u4e3b\uff1b\u7ec4\u4ef6\u7248\u672c\uff1aagent-loop {agent}\uff0csystem-prompt {prompt}\u3002\u5c1a\u672a\u89e3\u5305\uff0c\u4e0d\u80fd\u76f4\u63a5\u5199\u5f52\u6863\uff1b\u5b89\u88c5\u63d2\u4ef6\u4e0d\u4ee3\u8868\u5bbf\u4e3b\u6539\u52a8\u5df2\u751f\u6548\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.directory":
    "\u684c\u9762\u5f52\u6863 app.asar \u662f\u76ee\u5f55\uff0c\u65e0\u6cd5\u6838\u5b9e\u684c\u9762\u5916\u58f3\u3002\u8bf7\u6838\u5bf9 DSH \u5b89\u88c5\u8def\u5f84\u548c\u5b89\u88c5\u5305\uff1a{path}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unreadable":
    "\u78c1\u76d8\u5e03\u5c40\u8bfb\u53d6\u5931\u8d25\uff1b\u4e0d\u80fd\u786e\u8ba4\u5f53\u524d\u8fd0\u884c\u7248\u672c\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.different":
    "\u5f53\u524d\u670d\u52a1\u5165\u53e3\u4e0e\u6240\u9009\u76ee\u6807\u5b89\u88c5\u4e0d\u540c\uff1b\u4e0d\u80fd\u7528\u6b64\u8fdb\u7a0b\u8bc1\u660e\u76ee\u6807\u5df2\u52a0\u8f7d\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.target":
    "\u5df2\u53d6\u5f97\u5f53\u524d\u670d\u52a1\u5165\u53e3\uff0c\u4f46\u6240\u9009\u76ee\u6807\u5b89\u88c5\u5c1a\u672a\u5b9a\u4f4d\uff1b\u65e0\u6cd5\u5224\u65ad\u662f\u5426\u4e3a\u540c\u4e00\u5b9e\u4f8b\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.runtime":
    "\u672a\u53d6\u5f97\u5f53\u524d\u670d\u52a1\u7684\u684c\u9762\u5165\u53e3\u8bc1\u636e\uff1b\u5f52\u6863\u662f\u5426\u5b58\u5728\u3001\u78c1\u76d8\u5199\u5165\u8ba1\u6570\u5747\u4e0d\u80fd\u8bc1\u660e\u5df2\u52a0\u8f7d\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.archive":
    "\u5f53\u524d\u670d\u52a1\u542f\u52a8\u5165\u53e3\u6307\u5411 app.asar\uff1b\u6b64\u8bc1\u636e\u4e0d\u7b49\u4e8e\u78c1\u76d8\u76ee\u5f55\u5185\u5bb9\u5df2\u52a0\u8f7d\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.unpacked":
    "\u5f53\u524d\u670d\u52a1\u542f\u52a8\u5165\u53e3\u6307\u5411\u89e3\u5305\u76ee\u5f55\uff1b\u5165\u53e3\u4f4d\u7f6e\u4e0d\u80fd\u8bc1\u660e\u4e4b\u540e\u5199\u5165\u7684\u5185\u5bb9\u5df2\u91cd\u65b0\u52a0\u8f7d\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.junction":
    "\u68c0\u6d4b\u5230\u65e7 app/runtime \u8054\u63a5\u3002\u8bf7\u5148\u91cd\u65b0\u5e94\u7528\u5e76\u786e\u8ba4\u8054\u63a5\u5df2\u79fb\u9664\uff0c\u518d\u5347\u7ea7 Windows \u684c\u9762\u7aef\uff0c\u4ee5\u514d\u65b0\u7248 runtime \u88ab\u6e05\u7a7a\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.junctionError":
    "\u65e0\u6cd5\u68c0\u67e5 app/runtime \u8054\u63a5 {detail}",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.notDir": "{dir} \u4e0d\u662f\u76ee\u5f55",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.notFound": "{dir} \u672a\u627e\u5230",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.read": "{dir} \u65e0\u6cd5\u8bfb\u53d6 ({code})",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriCli":
    "Tauri Desktop\uff1a\u5f53\u524d\u8fd0\u884c\u65f6\u672a\u80fd\u6838\u5b9e\u5f52\u6863\u4e2d\u7684 DSH CLI\uff0c\u8bf7\u67e5\u770b\u8bca\u65ad\u9519\u8bef\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriRead":
    "Tauri Desktop\uff1a\u8bfb\u53d6\u5f52\u6863\u5931\u8d25\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriMissing":
    "Tauri Desktop\uff1a\u5165\u53e3\u5bf9\u5e94\u7684\u5f52\u6863\u6587\u4ef6\u672a\u627e\u5230\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriDifferent":
    "Tauri Desktop\uff1a\u6240\u9009\u5bbf\u4e3b\u4e0e\u5f53\u524d\u8fdb\u7a0b\u5165\u53e3\u4e0d\u540c\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
  // i18n: escaped host-language matcher (behavior unchanged)
  "diagnostic.tauriVerified":
    "Tauri Desktop\uff1a\u5df2\u6838\u5b9e\u6258\u7ba1\u5f52\u6863\u5185\u7684 DSH {version} \u548c CLI \u5165\u53e3\u3002 \u6b64\u8bca\u65ad\u4ec5\u8bfb\u53d6\u5f53\u524d\u5165\u53e3\uff0c\u4e0d\u6267\u884c\u6362\u5305\u3002",
};

// Raw English backend diagnostic templates from the localized fork and older
// English builds. Matched so they map to the canonical English display text.
export const forkEnDiagnostics = {
  "diagnostic.invalidJson": ["package.json format error"],
  "diagnostic.readFailed": ["read failed"],
  "diagnostic.network": [
    "Cannot reach the endpoint; make sure DSH is still running, then press Ctrl+F5",
  ],
  "diagnostic.changed": [
    "Pause state changed; refresh and retry.",
    "The pause state changed; refresh and try again.",
  ],
  "diagnostic.unfinished": [
    "The previous pause did not complete; retry the full pause first.",
  ],
  "diagnostic.session": ["invalid session id"],
  "diagnostic.mode": ["mode must be one of {modes}"],
  "diagnostic.setting": ["unsupported compaction setting"],
  "diagnostic.paused": ["Purge is paused; check the state in the panel."],
  "diagnostic.mixed": [
    "Host component versions differ (agent-loop and system-prompt are on different versions): patches are still written per the patch table and the per-patch state is authoritative; fixing the installation is recommended.",
  ],
  "diagnostic.missing": [
    "Host directory not located. Check the desktop distribution form, the runtime entry point and the profile in diagnostics. Tauri-managed cores and Electron archives use different layouts.",
  ],
  "diagnostic.unknown": [
    "Host component versions unverified. Check the per-item versions of agent-loop and system-prompt.",
  ],
  "diagnostic.qualified": [
    "DSH {version}: per-patch anchors have been regression-verified, apply directly; automatic backup before writing.",
  ],
  "diagnostic.kernel": [
    "DSH {version}: the kernel version has been regressed patch by patch, but the overall install and package-swap path of the {family} host family is not verified, so it is not reported as a regressed version. Applying is still allowed, back up before writing, and let the per-patch diagnostics decide.",
  ],
  "diagnostic.untested": [
    "DSH {version} is not in the verified list: applying is still allowed, back up before writing, and check the per-patch diagnostics afterwards to see whether anchors drifted.",
  ],
  "diagnostic.cliError": [
    "DSH {version} Web CLI version unverified ({reason}). Check the @deepseek-ai/dsh package in the current startup directory.",
  ],
  "diagnostic.cliMismatch": [
    "DSH {version} Web CLI version is {cli}, inconsistent with the components. Check the @deepseek-ai/dsh package in the current startup directory.",
  ],
  "diagnostic.wrongPackage": ["package name mismatch"],
  "diagnostic.noVersion": ["missing version number"],
  "diagnostic.incomplete": ["sibling dsh package is incomplete"],
  "diagnostic.unknownVersion": ["missing/unknown"],
  "diagnostic.sealedMixed": [
    "Host located inside the archive; component versions: agent-loop {agent}, system-prompt {prompt} (versions differ). It is not unpacked yet, so the archive cannot be written directly; installing the plugin does not mean the host changes have taken effect.",
  ],
  "diagnostic.sealed": [
    "Host located inside the archive; component versions: agent-loop {agent}, system-prompt {prompt}. It is not unpacked yet, so the archive cannot be written directly; installing the plugin does not mean the host changes have taken effect.",
  ],
  "diagnostic.directory": [
    "Desktop archive app.asar is a directory; cannot verify the desktop shell. Check the DSH install path and installer: {path}",
  ],
  "diagnostic.unreadable": [
    "Reading the on-disk layout failed; the currently running version cannot be confirmed.",
  ],
  "diagnostic.different": [
    "The current service entry differs from the selected target installation; this process cannot prove the target is loaded.",
  ],
  "diagnostic.target": [
    "The current service entry was obtained, but the selected target installation was not located; it cannot be determined whether this is the same instance.",
  ],
  "diagnostic.runtime": [
    "No desktop entry evidence was obtained for the current service; neither the existence of the archive nor the on-disk write count proves it was loaded.",
  ],
  "diagnostic.archive": [
    "The current service starts from app.asar; that evidence does not mean the on-disk directory contents were loaded.",
  ],
  "diagnostic.unpacked": [
    "The current service starts from the unpacked directory; the entry location does not prove that content written later was reloaded.",
  ],
  "diagnostic.junction": [
    "A legacy app/runtime junction was detected. Re-apply and confirm the junction is removed before upgrading the Windows desktop app, so the new runtime is not cleared.",
  ],
  "diagnostic.junctionError": [
    "Could not inspect the app/runtime junction: {detail}",
  ],
  "diagnostic.notDir": ["{dir} is not a directory"],
  "diagnostic.notFound": ["{dir} is missing"],
  "diagnostic.read": ["{dir} is unreadable ({code})"],
  "diagnostic.tauriCli": [
    "Tauri Desktop: the current runtime could not verify the DSH CLI inside the archive; see the diagnostic errors. This diagnostic only reads the current entry and swaps no packages.",
  ],
  "diagnostic.tauriRead": [
    "Tauri Desktop: reading the archive failed. This diagnostic only reads the current entry and swaps no packages.",
  ],
  "diagnostic.tauriMissing": [
    "Tauri Desktop: the archive file for this entry was not found. This diagnostic only reads the current entry and swaps no packages.",
  ],
  "diagnostic.tauriDifferent": [
    "Tauri Desktop: the selected host differs from the current process entry. This diagnostic only reads the current entry and swaps no packages.",
  ],
  "diagnostic.tauriVerified": [
    "Tauri Desktop: Verified DSH {version} and its CLI entry inside the managed archive. This diagnostic only reads the current entry and swaps no packages.",
  ],
};

// Match only known server messages. Keep paths, error details and new diagnostics intact.
const diagnosticKeys = Object.keys(hostZhDiagnostics);
const exactDiagnostics = new Map();
const diagnosticPatterns = [];
// Only opaque paths and error details can contain arbitrary text.
const diagnosticFields = {
  dir: "runtime/(?:cli/)?bin",
  code: "[A-Za-z0-9_-]+",
  modes: "[a-z_]+(?:\\|[a-z_]+)*",
  path: "[\\s\\S]+",
  detail: "[\\s\\S]+",
  reason: "[\\s\\S]+",
  // i18n: escaped host-language matcher (behavior unchanged)
  agent:
    "(?:\u7f3a\u5931/\u672a\u77e5|missing/unknown|missing or unknown|[\\w.+-]+)",
  // i18n: escaped host-language matcher (behavior unchanged)
  prompt:
    "(?:\u7f3a\u5931/\u672a\u77e5|missing/unknown|missing or unknown|[\\w.+-]+)",
};
for (const key of diagnosticKeys) {
  const templates = new Set([
    hostZhDiagnostics[key],
    ...(forkEnDiagnostics[key] || []),
    en[key],
  ]);
  for (const template of templates) {
    if (!template) continue;
    if (!template.includes("{")) {
      exactDiagnostics.set(template, key);
      continue;
    }
    const source = template
      .split(/\{(\w+)\}/)
      .map((part, i) => {
        if (i % 2 === 0) return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return (
          "(?<" + part + ">" + (diagnosticFields[part] ?? "[\\w.+-]+") + ")"
        );
      })
      .join("");
    diagnosticPatterns.push([key, new RegExp("^" + source + "$")]);
  }
}

const cliReasons = new Set([
  "diagnostic.invalidJson",
  "diagnostic.readFailed",
  "diagnostic.wrongPackage",
  "diagnostic.noVersion",
  "diagnostic.incomplete",
]);

const unknownVersionRaw = new Set([
  hostZhDiagnostics["diagnostic.unknownVersion"],
  "missing/unknown",
  "missing or unknown",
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

const layoutKeys = new Set([
  "diagnostic.unreadable",
  "diagnostic.different",
  "diagnostic.target",
  "diagnostic.runtime",
  "diagnostic.archive",
  "diagnostic.unpacked",
]);

export function diagnosticText(message) {
  if (typeof message !== "string") return message;
  // host-layout joins the entry point and optional runtime warnings with spaces.
  const parts = message.split(
    // i18n: escaped host-language matcher (behavior unchanged)
    / (?=runtime\/(?:cli\/)?bin |\u68c0\u6d4b\u5230\u65e7 app\/runtime |\u65e0\u6cd5\u68c0\u67e5 app\/runtime |A legacy app\/runtime junction was detected\. |Legacy app\/runtime junction detected\. |Could not (?:inspect|check) the app\/runtime junction[ :(] )/,
  );
  if (parts.length > 1 && layoutKeys.has(exactDiagnostics.get(parts[0]))) {
    const translated = parts.map(diagnosticPart);
    return translated.includes(undefined) ? message : translated.join(" ");
  }
  return diagnosticPart(message) ?? message;
}
