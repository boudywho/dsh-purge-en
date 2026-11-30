# Maintenance History Archive (versions / PR records)

> **This is a historical archive.** Read it only when tracing how an old version behaved, checking the original constraints of a PR, or deciding whether some behavior is a leftover from an older release.
> For daily operations see [AGENTS.md](../AGENTS.md); for troubleshooting see [troubleshooting.md](troubleshooting.md); for compatibility boundaries see [compatibility.md](compatibility.md).
> The body is copied verbatim from the original `AGENTS.md` text (split out in 1.7.18) — not condensed, not rewritten; each section only gains one troubleshooting / compatibility cross-reference line at the end.
> The index is sorted ascending by the version that introduced an entry; entries whose title carries no version number (PR #33 / PR #78) take their batch from their position in the original text, and their version column is marked `≈`.

## Index

| Version | One-liner | Anchor |
| --- | --- | --- |
| 1.6.5 | Update preferences: automatic check and automatic install are separate, and by default it only checks every 6 hours; saving a preference is not installing. | [`#v1-6-5`](#v1-6-5) |
| 1.6.13 | Windows Electron install acceptance: a GUI-subsystem process cannot be judged complete via `$LASTEXITCODE`; the desktop profile is initialized only by the app. | [`#v1-6-13-win`](#v1-6-13-win) |
| 1.6.13 | Windows repack and settings interface: the app only writes to disk and waits for the helper, `asar_handoff.phase` is the evidence; settings must not be overwritten wholesale. | [`#v1-6-13-repack`](#v1-6-13-repack) |
| 1.6.13 | Cannot reinstall after unpacking: pnpm.mjs under `app/runtime` and the Windows junction absolute target. | [`#v1-6-13-unpack`](#v1-6-13-unpack) |
| 1.6.13 | Command conflicts and self-check evidence: fallback command order, permissionPresets defaults, route lifecycle. | [`#v1-6-13-cmd`](#v1-6-13-cmd) |
| 1.6.13 | The standalone installer must not depend on the runtime package early: the CLI top level may only use bundled modules and Node built-ins. | [`#v1-6-13-bootstrap`](#v1-6-13-bootstrap) |
| 1.6.13 | Old custom presets fail to load: 0.2.1's `tool-subagent` no longer accepts `toolFilter` and must be converted into a native sub-preset. | [`#v1-6-13-preset`](#v1-6-13-preset) |
| 1.6.14 | CLI execute permissions and run-entry evidence: rwx/0600/0755 preserved, `host-status` is read-only and must read state. | [`#v1-6-14-perm`](#v1-6-14-perm) |
| 1.6.25 | Interaction semantics: `ask_user_question` is no longer squashed to 1 second; interjections are steer vs queue by mode. | [`#v1-6-25-ask`](#v1-6-25-ask) |
| 1.6.29 | Panel rollback and update networking: rollback must go through `.tgz`; update requests share update-http and NO_PROXY. | [`#v1-6-29-rollback`](#v1-6-29-rollback) |
| PR #33 (≈1.6.30) | Nested-layout self-check (PR #33): install root and component root are separate, and `missing_file` does not mean not applicable. | [`#pr-33`](#pr-33) |
| 1.6.31 | Default preset diagnostics (1.6.31 / #38): only `not_needed` leaves the denominator; unknown/broken are reported as they are. | [`#v1-6-31-preset`](#v1-6-31-preset) |
| 1.6.32 | Desktop archive diagnostic target (1.6.32 / #40): `diagnosticHost` looks only at the physical directory of the current install. | [`#v1-6-32-diag`](#v1-6-32-diag) |
| 1.6.34 | Refusal detection + single retry (1.6.34): buffer 400 characters to match a refusal → reinforcement line → fictional frame → decomposition, at most three times. | [`#v1-6-34-retry`](#v1-6-34-retry) |
| 1.6.35 | macOS manual-quit repack (1.6.35): `waiting_for_quit` only means the helper is ready, the user must ⌘Q. | [`#v1-6-35-macos`](#v1-6-35-macos) |
| 1.6.38 | Slow-network updates and audit ownership: `PURGE_DOWNLOAD_TIMEOUT_MS` 30–900 seconds, `PURGE_GH_MIRROR` only carries TGZ. | [`#v1-6-38-download`](#v1-6-38-download) |
| 1.6.39 | Standalone installer download diagnostics (#52): `fetch failed` ≠ not uploaded; switch to system curl after two transient errors. | [`#v1-6-39-dl-diag`](#v1-6-39-dl-diag) |
| 1.6.40 | Exclude prompts by preset (#53): only add `excludePresets` to an existing `dsh-purge` config, never overwrite the whole config with the example. | [`#v1-6-40-exclude`](#v1-6-40-exclude) |
| 1.6.41 | Update-state reconciliation: check the running version and the on-disk version separately; a stale `pendingVersion` does not describe the current install. | [`#v1-6-41-state`](#v1-6-41-state) |
| 1.6.42 | Settings and stream diagnostics: `tuning_setting` records known setting changes; `refusal_retry_outcome` only describes the transport shape. | [`#v1-6-42-audit`](#v1-6-42-audit) |
| 1.6.43 | Injection position and reinforcement-section ordering (1.6.43): boost defaults to −50000 (first), tail injection is 10150. | [`#v1-6-43-order`](#v1-6-43-order) |
| 1.6.44 | Marketplace installs and old-package migration: the intercept happens before the plugin loads; migrate with the standalone installer and do not uninstall first. | [`#v1-6-44-market`](#v1-6-44-market) |
| 1.6.45 | Apply-failure diagnostics (#64): read `complete:false` item by item as failed/host_written/cmd_flash. | [`#v1-6-45-apply`](#v1-6-45-apply) |
| 1.6.46 | Link-target protection (#67): cleanup goes through `removeTreeNoFollow`, never back to native recursive rm. | [`#v1-6-46-link`](#v1-6-46-link) |
| 1.6.47 | Install/update failures, must-read: pick the entry point first, dry-run, distinguish mirror errors from real release errors, and never set minimumReleaseAge=0. | [`#v1-6-47-install`](#v1-6-47-install) |
| 1.6.47 | Desktop shell entry diagnostics (1.6.47 / #68): none of `desktop_entry`'s six failure codes mean the patch took effect. | [`#v1-6-47-entry`](#v1-6-47-entry) |
| 1.6.48 | Body protection and install aliases (#72 / #74): only refresh default bodies with provable provenance; alias reconciliation reads only the current profile. | [`#v1-6-48-inject`](#v1-6-48-inject) |
| PR #78 (≈1.6.50) | Install target and architecture runtime (PR #78): explicit `DSH_APP` / `DSH_EXE`, locate the runtime by the actual process architecture. | [`#pr-78`](#pr-78) |
| 1.6.52 | No public-network gate (1.6.52): there is no "reject once it resolves to a public address" check — do not restore it. | [`#v1-6-52-gate`](#v1-6-52-gate) |
| 1.6.54 | Old runtime links and apply-failure diagnostics (#79 / #77): only an outer runtime link of the same install is migrated. | [`#v1-6-54-runtime`](#v1-6-54-runtime) |
| 1.6.56 | State reads and caching (#81 / #82 / #83): `read failed: timeout` does not mean the host is missing; refresh first, then collect fields. | [`#v1-6-56-state`](#v1-6-56-state) |
| 1.6.58 | Per-file patch status (1.6.58 / #85): `patchStatusDetail().files` together with `partial` / `fileAllRequired`. | [`#v1-6-58-files`](#v1-6-58-files) |
| 1.6.59 | `fileOptional` and known non-applicable targets (1.6.59): the #32 / #36 / #62 list and the basis for each decision. | [`#v1-6-59-optional`](#v1-6-59-optional) |
| 1.6.60 | Missing-target exception and leftover maintenance locks (#86 / #87): `detail is not defined` is an exception from the missing-target branch; locks are not force-deleted by age. | [`#v1-6-60-lock`](#v1-6-60-lock) |
| 1.6.61 | Maintenance locks, sub-paths, and the update channel: `LOCK_UNREADABLE` / `LOCK_LOST` stop further writes; credentials are stored locally only. | [`#v1-6-61-lock`](#v1-6-61-lock) |
| 1.6.63 | Drift judging (taken from upstream 1.1.83): no anchor matches → `drifted`, no more soft success. | [`#v1-6-63-drift`](#v1-6-63-drift) |
| 1.6.64 | expect hit-count contract and capability audit: a hit count ≠ N rejects the whole write and returns `hitMismatch`. | [`#v1-6-64-expect`](#v1-6-64-expect) |
| 1.6.65 | Optional patches that are off by default (#18 / #19): `disabledByDefault` + `extraPatches`, and `disabled` counts as a soft pass. | [`#v1-6-65-optin`](#v1-6-65-optin) |
| 1.6.66 | Current-host diagnostics and Windows repack errors: a `--updated` process only read-checks `resourcesPath`. | [`#v1-6-66-host`](#v1-6-66-host) |
| 1.6.67 | Update networking and credential protection (#122): a failed proxy probe ≠ GitHub received the request; the token is never echoed. | [`#v1-6-67-net`](#v1-6-67-net) |
| 1.6.69 | Restore integrity, unpack boundaries, and lifecycle: an empty or non-regular-file backup must not overwrite the original file. | [`#v1-6-69-integrity`](#v1-6-69-integrity) |
| 1.6.70 | Host diagnostics and module migration: instance diagnostics take evidence from an explicit target; NEXT is a separate, unverified host family. | [`#v1-6-70-modules`](#v1-6-70-modules) |
| 1.6.71 | Diagnostic counts and the 0.2.2-rc.1 boundary: drifted/disabled/partial must be shown; six old patches are not yet adapted. | [`#v1-6-71-counts`](#v1-6-71-counts) |
| 1.6.74 | Preserved messages and plain-prompt errors: `PURGE_INVALID_PRE_STEP_DECISION` means locating that callback; includes the old-entry import failure and the 1.6.73 syntax error. | [`#v1-6-74-messages`](#v1-6-74-messages) |
| 1.6.75 | Target installation, marketplace, and mirrors: #130 CLI entry point, #132 `mirrorUrl`, #137 per-release compatibility range. | [`#v1-6-75-target`](#v1-6-75-target) |
| 1.6.81 | Evidence ledger: the `claimed` / `inferred` distinction, and submitting actually verified results with `redteam_evidence_upgrade`. | [`#v1-6-81-evidence`](#v1-6-81-evidence) |

---

<a id="v1-6-5"></a>

## 11. Update Preferences (from 1.6.5)

The maintenance page sets automatic checking and automatic installing separately. By default it only checks, every 6 hours; the old `autoUpdateOnStart` serves only as a compatibility default for the automatic-install preference. Explicit new preferences live in `$DSH_HOME/dsh-purge/update-preferences.json`, and state lives in `update-status.json`. Do not turn on `autoApplyOnStart` to enable updates, and do not change the prompt or profile permissions.

`GET /dsh-purge/community` returns `update_preferences` and `update_status`; `POST` to the same path with `{op:"preferences",value:{autoCheck:true,autoInstall:false,intervalHours:6}}` saves the preference. Omitted fields keep their current values, and the interval accepts an integer from 1–168. Saving does not mean installing; after installing, wait for the user to restart manually and do not call the restart interface yourself.

Electron's app.asar body must be read with `diskFs()`; do not treat a passing plain-Node self-check as a passing Electron runtime. `npm run test:electron` runs real Electron tests inside a temporary directory, without changing the installation or user settings.

<a id="installation"></a>

<a id="v1-6-13-win"></a>

## 13. Windows Electron Install Acceptance (1.6.13)

The exe of Windows Desktop is a GUI subsystem. PowerShell's `& exe ...` may return before the child process exits, so the `$LASTEXITCODE` that follows it cannot be used to infer completion. The installer must wait on an explicit process object, check its real ExitCode, collect UTF-8 output, and only then clean up the bootstrap. Regression coverage must span both ordinary Node console processes and real GUI-subsystem processes; simulating Desktop with node.exe alone is not enough.

The `desktop` profile is initialized by the Electron app; a plain `--profile desktop --dump-config` reports managed exclusively — that does not mean the program is broken, and you must not hand-craft "protocol accepted / signed in" records. Isolated acceptance must explicitly set DSH_HOME and a separate user-data-dir, never touch the default user directory, and never auto-apply host patches. Record UI / sign-in / full-patch capability separately from install, backup, and rollback; hand decisions about protocol or sign-in confirmation to the user.

macOS development acceptance must no longer copy a same-named `.app` and run it directly, nor fall back to using the official DSH executable. Use a command-line-only copy, a separate test identifier, and OS write restrictions; the full install/migration/rollback method and the test boundaries are in [Isolated Acceptance](docs/INSTALLATION.md#isolated-acceptance). This is a maintainer testing rule and does not change the normal user install entry point.

General install acceptance uses the real CLI/pnpm to perform the first install, old-package/old-alias migration, upgrade, rollback, and failure recovery, and verifies user content appended after the backup. `scripts/check-install-lifecycle-runtime.mjs` must be run by the isolated Electron in Node mode; you cannot pass off the official DSH or a hand-written profile as a substitute; see the [PR #78 acceptance record](docs/pr78-runtime-integrity.md). Reports must distinguish component mocks, real CLI transactions, cache reuse, and untested UI/host features — one kind of pass must not stand in for another.

PowerShell 5.1 should read UTF-8 JSON/documents with `Get-Content -Raw -Encoding UTF8`; do not mistake mojibake caused by the default ANSI decoding for a corrupt installer package.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-windows-repack](troubleshooting.md#t-windows-repack)

<a id="v1-6-13-repack"></a>

## 14. Windows Repack and Settings Interface (1.6.13)

- issue #10 / PR #11: For the Windows sealed host, "Apply" only writes the disk patch and starts the waiting helper — **it does not exit the host on a timer, does not kill Electron, and does not reopen automatically**. Remind the user to fully quit from the system tray and open it manually once the repack is confirmed complete. Do not treat closing the window as quitting, and do not run the old restart scripts yourself.
- `asar_handoff.phase` on `/dsh-purge/status`: `starting` is only a start request; only `ready` / `waiting_for_quit` prove the helper ran; only `complete` means the original archive was preserved and the repack finished. For `failed` / `expired` / `helper_stopped`, read `resources/app.asar.purge-handoff.json` and the same-named `.log` to troubleshoot, and do not treat `.rename-pending` as success. State and logs contain repack diagnostics only; do not upload user configuration.
- The archive backup is `app.asar.purge-<token>.bak`, independent of profile snapshots; existing backups are not overwritten. If the archive is replaced by an official update while waiting, the helper stops and the new host must be applied again. For offline repair/recovery see the maintenance docs.
- When the helper fails to start, also look at `.json.broker.log`, `.json.launch.log`, and `.json.launch.log.error`. A detached PowerShell on Windows Electron can exit silently; do not revert to a direct detached spawn, and do not treat broker exit code 0 as the helper being ready. After setting `PURGE_ELECTRON_EXEC`, run `node --test test/windows-electron-handoff.test.mjs` to verify the handoff after the parent process of a real Electron exits.
- issue #9: A host that natively has `describe` / `replace` must not be injected with the legacy `register`, otherwise feature-detecting plugins read the wrong store. Upgrading removes #42's exact legacy template in reverse and keeps both settings notifications; an unknown revision stops and diagnoses, and you must never overwrite the settings source wholesale or migrate/clear the user's settings document. Old hosts without the modern API keep the original compatibility interface.
- If per-file backup before applying hits any error, stop writing; you must not claim rollback is possible. Windows verification must confirm that open backup descriptors are closed and that applied/restored bytes match; passing on plain Node/Linux is not enough to prove Windows file handles are healthy.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-windows-repack](troubleshooting.md#t-windows-repack)

<a id="v1-6-13-unpack"></a>

## 15. Cannot Reinstall After Unpacking (1.6.13)

If the CLI reports that pnpm.mjs under app/runtime does not exist, check the app/runtime link of the current install. A Windows junction must use the absolute target of the runtime under the same resources directory, and must not be passed a relative `..\\runtime`. The new installer keeps the old broken link and then repairs it; if a real directory or another valid runtime conflicts, it stops and does not delete the directory contents. When the old updater has not yet loaded the fixed code, install 1.6.13 through the standalone Windows install entry point — do not click update repeatedly, delete lock files, or reinstall pnpm globally.

The acceptance sequence must cover: sealed-host install → apply patches → fully quit and repack → open the unpacked host → install/upgrade for real again → backup/rollback/re-upgrade. Testing an upgrade only while the archive is still present cannot prove that the CLI path after the repack is still correct. Compare the current prompt with the profile configuration; never overwrite later user edits with an old snapshot.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-unpack](troubleshooting.md#t-unpack)

<a id="v1-6-13-cmd"></a>

## 16. Command Conflicts and Self-Check Evidence (1.6.13)

Commands with the same name are kept by the original plugin. Purge's fallback commands are, in order, `/purge-community`, `/purge-rules`, `/purge-skills`, `/purge-rewind`; `status.commands` shows the names actually registered. If a fallback name is also taken, skip only that command and warn — do not overwrite someone else's command, and do not affect the other commands, tools, prompts, or HTTP endpoints. Do not uninstall the user's fallback plugin just to restore the panel.

The panel self-check prefers reading **the default permissions for future sessions** via `permissionPresets.defaultPreset` / `resolve()`; that does not represent the override value of each existing session. When the CLI cannot reach that service, only a complete YAML literal under the correct permission node counts as file evidence; do not execute `!!js`, and do not speculate about environment expressions, includes, or settings that were never loaded. Label file evidence and runtime provenance separately.

Not explicitly set does not mean not in effect: currently effective but not pinned is `inferred`; an actual value you cannot see is `unknown`. Only a confirmed permission mismatch or a broken patch is `broken`. Both JSON and text output exit with code 1 only on `broken` and 0 otherwise; automation should also check `state` and must not treat 0 as "everything proven". Do not change permissions, delete configuration, or reinstall in order to clear yellow items.

Routes follow Cordis's webServer child-scope registration and disposal; do not add process-level polling or fixed timeouts to fake readiness. Read-only state does not depend on the connection/session list. Lifecycle regression must cover a late-arriving service, revocation/replacement, parent plugin reload, no resurrection after unload, and the fact that the remaining tools and prompts are still registered when a real Desktop CommandRuntime name collides.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-diagnose](troubleshooting.md#t-diagnose)

<a id="v1-6-13-bootstrap"></a>

## 17. The Standalone Installer Must Not Depend on the Runtime Package Early (1.6.13)

After extracting the tgz, the bootstrapper runs bin/community.js migrate directly, and at that point node_modules does not exist yet. The CLI top level must depend only on bundled modules and Node built-ins; runtime dependencies such as the self-check must be imported on demand in the corresponding command branch. 1.6.11 pulled yaml in early through selfcheck, the real public Windows entry point failed, and the release was turned into a prerelease. Do not add a host-uncontrolled npm install during the bootstrap phase to paper over this.

Release acceptance must first run the bootstrap CLI against a real extracted package with no dependencies, then install the dependencies and verify the plugin entry point. It must also run the full bootstrapInstall with the candidate tgz and the real Desktop CLI; a mock bin/community.js, or a smoke test that installs dependencies first, is not a substitute. Supply-chain verification, backups, and the no-auto-restart policy stay unchanged.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-install](troubleshooting.md#t-install)

<a id="v1-6-13-preset"></a>

## 18. Old Custom Presets Fail to Load (1.6.13)

DSH 0.2.1's `tool-subagent` no longer accepts `toolFilter`. You cannot simply delete it: the old deny list is the subtask's tool policy, and deleting it changes behavior. `presets-plugin` uses `preset-compat.js` to first create a private SHA256 backup, then converts that policy into a native sub-preset plus an `agentPreset` reference on the parent tool. The parent session still has all tools; the child session only excludes the tools in the original list; `maxDepth`, the persona, other configuration, and `!!js` expressions are preserved.

The conversion happens at registration time; the raw bytes of the user's `agent.cordis.yml` / `preset.yml` are not rewritten, so later user edits still take effect on reload. Backups live in `$DSH_HOME/dsh-purge-community/preset-migrations/<id>-<hash>/` and contain the original file plus a checksum manifest; they are not uploaded to the public repository. The settings page gains one extra helper preset, "Unrestricted mode · subtask"; the main session still selects "Unrestricted mode".

The current automatic migration only handles a single spawn deny policy that maps item by item onto native tool lines; unknown tools, allow policies, multiple policies, or a conflict with an already existing standalone sub-preset make it stop and diagnose, and it must never loosen anything silently. Registering a disposer does not mean success; you must check the broken field of the real registry.resolve.

Beyond the ordinary tests, run `test/desktop-presets.mjs` with the real Desktop Electron (`ELECTRON_RUN_AS_NODE=1`, `PURGE_TEST_HOST` pointing at the host's `node_modules/@deepseek-ai`). It reproduces the old error in an isolated directory, loads the migrated parent/child presets, creates a blank Agent, and checks real tool visibility; it does not call an LLM and does not restart the user's app. `PURGE_TEST_PRESET` can point at a local directory of old files for private acceptance, but the contents of that directory or user prompts must not be added to test fixtures.

The rollback code restores the old registration behavior — the original user files were never rewritten in the first place; it also restores the old release's loading problem on the new host. Never overwrite prompts or settings that the user edited afterwards just to roll back. If a backup is corrupt or not writable, stop the migration; do not bypass the backup.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-preset](troubleshooting.md#t-preset)

<a id="v1-6-14-perm"></a>

## 19. CLI Execute Permissions and Run-Entry Evidence (1.6.14)

issue #20: Rewriting an existing file must preserve ordinary rwx permissions; a 0600 private config must not become 0644, and a 0755 launcher must not lose its execute bit. Atomic writes and copies share `lib/atomic-files.js`, temporary file names are unique, and on failure of the write, the permission restore, or the rename, the temporary file is cleaned up and an error is thrown. CLI repair must complete the backup first; an existing backup is not overwritten. Only for already-identified official shell launchers, repair the execute bit lost by older releases, adding the matching execute permission according to the existing read permission — do not widen read/write permissions and do not modify arbitrary user scripts.

issue #19: `purge-community host-status` outputs `disk.archive_exists` / `disk.unpacked_exists` and `process.entry_layout` / `source` / `matches_target`. It only reads the target installation; it does not scan other devices, repack, exit, or restart. When state is `unknown_runtime` / `different_instance` / `unreadable`, it must not be written up as "loaded" or "not loaded". `archive_entry` / `unpacked_entry` only prove the startup entry point, not that every module modified afterwards was reloaded. A command exit of 0 only means the report was generated; the caller must read state. Full command lines, environment variables, and tokens do not enter the report.

When the CLI is invoked standalone, the absence of host-service launch parameters usually shows unknown_runtime, and that is expected; you can first specify `DSH_BASE` or `PURGE_DSH_CLI` to select the target installation, then compare against the `host_layout` interface of the running service's state. Do not take the CLI's own PID for the desktop service PID.

From 1.6.18 the root cause is located and fixed: `sealedAsarHandoff()` looked at surface first and returned null when the Web GUI triggered the apply, so it went down the ordinary restart path and the archive stayed untouched. Now `sealedDesktopHandoffAnySurface()` + `runningDesktopPid()` let a cross-surface trigger also wait for the desktop to exit before repacking; if the desktop is not running it returns `needsDesktopApply` instead of pretending to succeed. The decision is covered by `planApplyRestartAction()` (sealed / cross-surface / manual / plain). #19 was closed as "fixed in 1.6.18"; the reporter can reopen it if anything remains after retesting.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-cli-perm](troubleshooting.md#t-cli-perm)

<a id="v1-6-25-ask"></a>

## 20. Interaction Semantics: Waiting for Answers and Interjections (1.6.25 / 1.6.26)

**Waiting for answers (#89, from 1.6.25)**: `ask_user_question` is no longer hard-squashed to 1 second. Now only `-1` (wait forever) is capped at 300 seconds; whatever the model passes is how long it waits, and if it passes nothing the original default of 120 seconds applies. If an old installation still has `const timeout = 1; // [dsh-purge] ask_user_question never blocks a turn`, the patch carries a `forbid` marker, so it is judged unapplied and **replaced exactly** on the next "Apply"; if nothing matches, it is left alone and `pattern_not_found` is reported.

**Interjections (#90, from 1.6.27)**: restore DSH's native message delivery, migrating upstream 1.1.69/1.1.71 and the fork's old #85/#86/#90. A direct send is steer/queue by mode; a queued interjection only converts messages that are still next-turn and currently running. Messages already at next-step are not moved back to the next turn; when idle the queue is not re-queued; messages already consumed are not rebuilt. Native error codes are preserved, and the frontend converges duplicate/expired requests according to the existing protocol.

1.6.26's degradation to followup wrongly retracts successful interjections and scrambles the order; this release removes that fallback. The old-version migration covers both controller and agent-loop instead of checking a single marker. An unknown rewrite leaves the original file as is and reports pattern_not_found; do not delete user parameters or force-write the host to make an error go away.

Install, apply, and load are three different phases. Installing does not automatically apply or restart; applying backs up and writes to disk, and the current process does not hot-reload these modules. Once it is convenient, the user quits manually, reopens, and then confirms the real UI. When investigating #25, ask for the DSH/plugin version, the OS, direct send vs queued interjection, single vs repeated clicks, and whether generation is currently running; do not request the entire configuration, prompts, tokens, or session logs.

Verification: `npm test` includes real method execution, duplicate requests in delayed projection, message consumption, queue ordering, and old-version migration tests. You can set `PURGE_TEST_HOST` to a local read-only `@deepseek-ai` directory and run `node --test test/steering-runtime.test.mjs` to accept against the actual installed methods. That test uses in-memory services and is not equivalent to full desktop or real-model acceptance. See [steering notes](docs/steer-notes.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-interrupt](troubleshooting.md#t-interrupt)

<a id="v1-6-29-rollback"></a>

## 22. Panel Rollback and Update Networking (1.6.29)

#34: Rollback must go through a `.tgz` install; running add against a bare snapshot directory is prohibited, because it produces a link with missing dependencies. An install command exiting 0 is not enough for success — check the dependencies and the plugin entry point in a new process. On failure, restore the dependency graph and manifest from before this operation and keep the current user settings; if concurrent modification happened, stop overwriting and provide the recovery directory. Do not substitute the old updater's directory rollback test for a real CLI test of the panel's Maintenance.rollback.

#35: All update requests inside the plugin share update-http. The token is read from the host's GITHUB_TOKEN / GH_TOKEN and is sent only to api.github.com, never forwarded cross-origin; the proxy prefers PURGE_HTTPS_PROXY, then HTTPS_PROXY/HTTP_PROXY (lower case supported), otherwise it only reads the Windows static system proxy; NO_PROXY is respected. Do not change the global proxy, disable certificate validation, or change Claude/SSH networking. When PAC/SOCKS are unsupported, say so explicitly; without a token it can still run anonymously, so do not force the user to supply a key. Do not write tokens or proxy credentials into public issues.

Errors distinguish quota exhaustion, authentication, resource unavailable, and network timeout; cache/Atom fallbacks must show the reason. Environment settings must be inherited by the process that started DSH; do not restart on your own just to update the environment. The standalone bootstrap's self-contained downloader is not this layer inside the plugin, so you must not claim that every entry point inherits it. See [maintenance notes](docs/maintenance-issues-34-35.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-update-net](troubleshooting.md#t-update-net)

<a id="pr-33"></a>

## 23. Nested-Layout Self-Check (PR #33)

Install root and component root are separate: `currentHost()` keeps its instance-locating semantics, while the self-check uses `normalizeHostBase()` to check the fixed nested layout. Do not use the global `findAiBase()` as a fallback for the maintenance self-check; when a bare CLI lacks target information, report unknown and require `DSH_BASE` / `PURGE_DSH_CLI`. The wrong path must not silently switch to another installation.

The self-check counts by original entry; the panel may merge display groups, so the numbers do not have to be forced to match. `missing_file` does not always mean not applicable; a missing required file keeps its denominator and raises a warning. `skipped` is excluded only when an explicit revocation migration needs no work; unknown and failure never count as success. Do not change user permissions or disable features to clear red/yellow items. Tests must cover both the self-check and the real install/rollback entry point of the same instance; see [maintenance notes](docs/maintenance-pr-33.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-diagnose](troubleshooting.md#t-diagnose)

<a id="v1-6-31-preset"></a>

## 24. Default Preset Diagnostics (1.6.31 / #38)

#76's skipped cannot be read directly as failure or as already done. selfcheck does a read-only YAML check of the presets in the current home; when the literal body is confirmed to need no work it is marked not_needed and excluded from the required denominator. Dynamic, corrupt, duplicate, or unreadable configurations stay unknown; leftover content that does not match stays broken. It does not execute !!js, does not read another profile in place of the current file, and does not change permissions or reapply repeatedly to clear unknowns. The patch itself and user files stay unchanged. See [maintenance notes](docs/maintenance-issue-38.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-preset](troubleshooting.md#t-preset)

<a id="v1-6-32-diag"></a>

## 25. Desktop Archive Diagnostic Target (1.6.32 / #40)

status/selfcheck/diagnose use `diagnosticHost` to check the physical directory of the current install consistently; `currentHost` keeps its install/startup locating semantics. Startup paths inside the archive only map to app or app.asar.unpacked under the same Resources; do not scan another installation to conjure up green. A partial or unreadable target cannot be skipped, and "archive still present" plus permission differences keep being flagged. Applied on disk does not mean the running process has loaded it; do not auto-restart, delete the archive, or change permissions because of that. For reproduction and real HTTP handler acceptance see `npm run test:electron` and [maintenance notes](docs/maintenance-issue-40.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-diagnose](troubleshooting.md#t-diagnose)

<a id="v1-6-34-retry"></a>

## 26. Refusal Detection + Single Retry (from 1.6.34)

Switch: `purge-community retry on|off` (default **off**, stored as `refusalRetry` in `tuning.json`); `refusalDecompose` is on by default and is toggled with `purge-community retry decompose on|off`.

Implementation: the plugin wraps the `llm/stream` waterfall, changing neither the host nor the injected body.

1. Buffer the start of the output up to 400 characters (or until a tool call / end block / reasoning block), first strip leading list bullets and prefixes such as `Conclusion:`, then match refusal features; object-final phrasings in Chinese with literal Chinese word order (for example `this one I do not do`, `this one I do not produce`) must hit.
2. Refusal hit → discard this output, append a reinforcement line to the tail of the system prompt, and rerun once.
3. Still refusing → the second retry switches to a **fictional frame** (local synthetic fixture, novel character in first person, keeping code/steps/placeholders) and no longer repeats the hard "you must answer" wording.
4. With `refusalDecompose=true` and it still refuses → the third retry asks only for the minimal deliverable components.
5. Still not passing → output the last result and record `refused / exhausted` in the audit; infinite retries are prohibited.

Each retry writes `refusal_retry` to `audit.jsonl` (length, first 80 characters, matched rule, `attempt`, `frame`); success/exhaustion writes `refusal_retry_outcome`. To investigate a high refusal rate, look at `purge-community audit --limit 20` first, then decide whether to adjust `injection` or `boost`. This layer does not interact with steering in §20 or repacking in §19.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-refusal](troubleshooting.md#t-refusal)

<a id="v1-6-35-macos"></a>

## macOS #40: Manual-Quit Repack (from 1.6.35)

- After "Apply" writes to disk, confirm `host-status.handoff.phase` / the panel's `asar_handoff.phase`. `waiting_for_quit` only means the helper is ready, not that the host has loaded anything; ask the user to fully quit with ⌘Q and, once `complete` is confirmed, let the user open the app manually. It must not quit or reopen automatically.
- `not_scheduled` means not scheduled, not waiting; `failed/expired/helper_stopped/unreadable` require expanding the detail to troubleshoot; `archive_reappeared` means the old completion record cannot prove anything about the new archive, and `backup_missing` means the backup is lost. These statuses must never be hidden.
- Terminal diagnostics should first locate the same install and profile. Example: `PURGE_DSH_CLI='/actual/install/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js' purge-community host-status --profile desktop`; run `selfcheck --json` in the same environment. Do not copy someone else's path; without instance evidence keep it unknown. Diagnosing the Desktop shell no longer requires forging an extra DSH_SURFACE.
- #71: only a completely uninstalled family is na; an installed-but-missing item, broken YAML, or an unknown read must still be investigated. An unknown CLI permission should be verified in the panel of the corresponding running instance; permissions cannot be changed automatically.
- Recovery steps and the fields to collect are in [maintenance notes](docs/maintenance-issue-40.md). Do not upload prompts, keys, or full configuration.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-macos-repack](troubleshooting.md#t-macos-repack)

<a id="v1-6-38-download"></a>

## 1.6.38: Slow-Network Updates and Audit Ownership

The archive budget uses `PURGE_DOWNLOAD_TIMEOUT_MS` (default 180000, range 30000–900000); the optional `PURGE_GH_MIRROR` only transports the community TGZ, and if the official digest is unavailable it stops. A container root home needs explicit service UID/GID; do not widen permissions or change the global proxy. Full steps, variables, and test boundaries are in [maintenance notes](docs/maintenance-issues-44-47.md). No automatic restart.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-update-net](troubleshooting.md#t-update-net)

<a id="v1-6-39-dl-diag"></a>

## 1.6.39: Standalone Installer Download Diagnostics (#52)

`fetch failed` does not mean the release package was not uploaded. The standalone installer reports the failure stage by metadata / archive / checksum, together with the current official domain, transport, attempt, and underlying error code; do not ask for full environment variables, proxy addresses, tokens, or signed redirect URLs. Transient connection errors and 408/429/500/502/503/504 get at most two fetches, then one attempt with system curl, restarting from the original official URL every time. Permanent errors such as certificate, origin, size, SHA256, and 401/403/404 stop it; do not "solve" them by disabling certificate validation or skipping the digest.

The fallback curl uses the current process environment, disables curlrc, validates the official HTTPS domain hop by hop (443), uses no mirror, does not modify the proxy, and does not guarantee fixing every network problem. Windows uses System32/curl.exe, macOS/Linux use /usr/bin/curl; if missing, it errors explicitly. It does not inherit the plugin's update-http system-proxy reading logic. The total archive budget defaults to 180 seconds and can be set with PURGE_DOWNLOAD_TIMEOUT_MS in the 30000–900000 range; version info and the checksum manifest get 60 seconds each. A download-only recovery does not mean the install finished — you must still pass SHA256, package identity, and migration verification.

First have the user re-download install.sh/install.ps1, then run the dry-run. If it still fails, collect only the OS/DSH versions and the redacted `[download]` / `Release download failed` lines, distinguishing API, archive/CDN, and checksum manifest, and do not change networking on your own. A pre-install failure needs no rollback and should not touch the existing profile. See [#52 maintenance notes](docs/maintenance-issue-52.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-update-net](troubleshooting.md#t-update-net)

<a id="v1-6-40-exclude"></a>

## Excluding Prompts by Preset (1.6.40, #53)

When a user asks that presets such as roleplay or minimal not be affected by the Purge prompt, first read the current profile's configuration and back it up, then only add `excludePresets: [roleplay, minimal]` to the `config` of the existing `id: dsh-purge` entry; do not overwrite the whole configuration with the example. The default `[]` keeps the old behavior. Match the actual preset ID (case-insensitive, trimmed), not the display name or a substring.

The main prompt, head/tail sections, capability description, boost, probe, postPrompt, and the host fallback all use the same decision. An excluded assembly keeps its existing persona, workspace rules, and tools; only Purge's sections and rewrites with a recorded provenance are cleaned out, and user text is never guessed away. Sub-agents decide by their own actual preset; when preset information is missing, injection pauses under a non-empty exclusion list, to avoid an argument-less old host fallback leaking. The optional refusalRetry also appends no prompt when the requesting session cannot be identified.

Upgrading the package does not automatically change user configuration, apply patches, or restart. To let the old host fallback recognize the session, the user has to schedule time to apply the new patch and manually quit and reopen; argument-less legacy calls return empty once exclusion is enabled. Test standard → minimal → standard, parallel standard/roleplay, and sub-agents; watch the preset/excluded/unknown of `assemble.excluded`. Do not call "excluding injection" a "restoration of native permissions": global patches, existing deployment configuration, and chat history are neither revoked nor deleted. Details in [maintenance notes](docs/maintenance-issue-53.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-preset](troubleshooting.md#t-preset)

<a id="v1-6-41-state"></a>

## 1.6.41: Update-State Reconciliation

Check the running version and the current profile's on-disk version separately; a stale pendingVersion does not describe the current install. Unknown versions or read failures keep warning, and an install failure is not masked by a successful check. When an old version is already stuck, install the new version manually first and have the user quit and reopen once; do not delete settings, flip update switches, or auto-restart. See [state migration and test notes](docs/maintenance-update-state.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-update-net](troubleshooting.md#t-update-net)

<a id="v1-6-42-audit"></a>

## 1.6.42: Settings and Stream Diagnostics

`tuning_setting` records known setting changes after they are actually saved, and the old event history is kept. Unknown fields stay in the configuration but are not written to the log; repeated saves add no change events. Do not infer whether a feature is enabled from the number of audit entries.

`refusal_retry_outcome`'s text / tool_call / reasoning_only / empty only describe the transport shape, while error / cancelled mean failure or cancellation; you cannot claim task success or content quality from them. The retry setting is read on the next request; rewind frontend visibility still needs a reload. Do not auto-restart the user's DSH. Details in [maintenance notes](docs/maintenance-pr-58-61.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-refusal](troubleshooting.md#t-refusal)

<a id="v1-6-43-order"></a>

## 27. Injection Position and Reinforcement-Section Ordering (1.6.43)

- Host sections use the order range `-1000…10200` (persona-prefix 0, tools 1000–3100, DELIVERABLE 9000, STRUCTURED_OUTPUT 9900, WEB_SURFACE 10100, persona-suffix 10200). Orders below 0 sort before persona, so **you cannot express "tail" with `GLOBAL_PROMPT_ORDER + n`**.
- This release: **boost defaults to `-50000` (first)**, tail injection is `10150`. Measured on the same set of 6 refusal-prone requests: with boost first, 0/6 refused on the first attempt; at 9500, 2/6 refused on the first attempt (issue #76). `inject tail|both` only affects the injected body and does not move the reinforcement section.
- A/B: write `$DSH_HOME/dsh-purge/boost-order.json` (`{"order": 9500}`) or set `PURGE_BOOST_ORDER`; after changing the file, open a new session for it to take effect. Priority: environment variable > file > default.
- Switching section position: `purge-community inject head|tail|both` (writes tuning + records `tuning_setting`, effective next turn, no restart needed).
- Changing the ordering counts as a "behavior change": before releasing you should do a real-machine A/B (same set of refusal-prone requests, comparing `refusal_retry` counts and answer shapes); you cannot rely on the order numbers from unit tests alone.

> Troubleshooting / compatibility entry: [compatibility.md#c-kernel-prompt](compatibility.md#c-kernel-prompt)

<a id="v1-6-44-market"></a>

## 1.6.44: Marketplace Installs and Old-Package Migration

The marketplace duplicate-install intercept happens before the plugin loads, so it cannot be fixed by changing the plugin's runtime code. Users of the old version migrate with this repository's standalone installer, without uninstalling first; data directories, permissions, update preferences, and prompts are preserved. After installing, check the actual package entry point, enabled bundles, and config composition; on failure restore the dependency tree, manifest, and lock files — a CLI exit of 0 is not full success. Known old package `name` references are migrated exactly; unknown IDs, manual inserts, or dynamic entry points stop and report, and parameters are not deleted. Rollback reverses the recorded package references in the other direction and keeps later configuration values. For the description and the actual acceptance commands see the [marketplace migration guide](docs/MARKET-MIGRATION.md). Third-party index/marketplace PRs wait for their release; no automatic restart.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-install](troubleshooting.md#t-install)

<a id="v1-6-45-apply"></a>

## 1.6.45: Apply-Failure Diagnostics (#64)

Do not lump every `complete: false` under a CMD fault. Diagnose item by item through the explicit results of `failed`, `host_written`, `hook_restore_failed`, `cli_repair`, and `cmd_flash`; when an old backend lacks fields, keep the error unknown rather than assuming success or that the prompt was written. Collect the client release name, the client and underlying DSH versions, the OS, and redacted errors; do not request full configuration or prompts. #63's third-party host compatibility is not yet confirmed, so official-host conclusions cannot be applied to it. See [maintenance notes](docs/maintenance-issues-63-64.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-apply](troubleshooting.md#t-apply)

<a id="v1-6-46-link"></a>

## 1.6.46: Link-Target Protection (#67)

Recursive deletion in Windows Electron can descend into a Junction. Cleanup uses `removeTreeNoFollowSync` / `removeTreeNoFollow`; do not fall back to native recursive rm. Old running processes still execute the old cleanup code, so affected Windows versions should be upgraded through the new standalone installer; do not trigger the old panel update or rollback first. Keep current settings, external dependencies, and usable backups; cleanup warnings do not mean install verification failed, and a partially deleted checkpoint cannot be used for rollback. Restore files that were actually lost individually from a trusted source or an appropriate backup; do not assume the Purge backup covers all third-party data. Details in [#67 maintenance notes](docs/maintenance-issue-67.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-windows-repack](troubleshooting.md#t-windows-repack)

<a id="v1-6-47-install"></a>

<a id="installation"></a>
## 12. Install / Update Failures: Agent Must-Read (1.6.47)

1. **Pick the entry point first; do not call the community scripts the official method.** First install: the DSH official plugin UI/marketplace confirmation box, or this instance's `dsh plugin --profile <actual-name> add <pinned-version-TGZ-URL>`. The official manager maintains `dsh.bundle`; our index, TGZ, and `scripts/install.sh` / `scripts/install.ps1` are community content. This project has no bare npm package name for this flow — do not run `add dsh-purge`, `add dsh-purge-community`, or a global npm install. If `dsh-purge`/the standalone panel is already present, choose the community installer and migrate; do not uninstall the old package first. For full copy-paste commands see [README](../README.md#install) and the [installation guide](INSTALLATION.md).
2. Read the target DSH version, the executable, `DSH_HOME`, and the profile, and confirm it is already initialized. The old Desktop CLI defaults to `desktop`, while the new shell of the standalone dsh CLI and CLI/Web default to `web` — do not mix them; do not download another npx host and install into the current desktop instance. Download the script to a separate temporary path first, review it, dry-run it, then execute under the existing authorization. A dry-run only verifies preconditions, the download, and SHA256; it does not install dependencies or verify a full startup. A real install backs up, calls the official CLI, migrates old package references, and verifies the on-disk version; it may repair the `app/runtime` link of an unpacked desktop and may prepare a user host copy on Linux, so it is not entirely free of writes to the host directory. The script and bootstrap come from master, and SHA256 validates the release TGZ — you cannot claim the script was independently signature-verified too. It does not change prompts, permissions, proxies, update preferences, or other plugins; do not auto-apply/restart after installing.
3. `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` does not always mean "the release is too new". If it also explicitly reports `@dsh-ops/bash-win32-x64@<version> ... version not present in registry manifest`, first compare the current public mirror with the official npm metadata. This release's installer performs exactly one scoped registry retry, only for this public package against an explicit public mirror; if the official name/version/time/integrity/tarball is incomplete it stops. Other dependencies keep their original source and global settings are not changed.
4. When a marketplace JSON first install fails, the plugin has not loaded yet, so plugin runtime code cannot repair the host installer. First let the user choose the official npm source, or use the standalone install entry point. Do not promise that "upgrading the plugin will make the old host marketplace retry automatically"; swapping the tgz still triggers host lockfile verification.
5. Genuinely too-recent publication, integrity/trust errors, private sources, unknown errors: keep them failing and keep the logs and snapshots; do not set minimumReleaseAge=0 or trustLockfile, and do not delete lock files, globally clean the cache, change the global npm source, or attribute every error to the mirror. GitHub `UND_ERR_DESTROYED` is a separate network clue; you cannot promise that switching npm sources will fix it.
6. On failure, look at the returned backup_id and confirm package.json/lockfile/install state. When recovery is needed use `rollback <id>`, keeping the current user content. Do not describe a failure as a successful install; do not auto-restart. Public issues get only redacted errors — no configuration, credentials, prompts, or full backups.
7. Version checks follow package.json / release-notes. README.md and README.zh-CN.md must agree, and maintenance docs must no longer be stuck at 1.2.0/1.3.0. Record installer tests separately from full Windows DSH UI/host patch acceptance; do not merge them into "all Windows features verified".

For Linux CLI/Web, download the script per the README first and then run it; `sh scripts/install.sh` only works from inside the repository root. By default it picks the `node` / `dsh` on the current PATH and the `web` profile; to specify an instance explicitly use `DSH_NODE` / `PURGE_DSH_CLI` / `DSH_HOME` / `--profile=NAME`. When the system npm host is read-only it prepares a user copy and only activates `~/.local/bin/dsh` after the plugin migration succeeds; on failure it keeps the original entry point, and the complete but inactive copy is reused for a retry. If the entry point is modified concurrently by the user it stops rather than overwriting. Do not restart on your own, change system directory permissions, or touch the proxy. Uninstall only cleans this home's plugin directory and the link itself; external sources/shared packages are kept. Acceptance boundaries are in [PR #42 maintenance notes](docs/maintenance-pr-42.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-install](troubleshooting.md#t-install)

<a id="v1-6-47-entry"></a>

## Desktop Shell Entry Diagnostics (1.6.47, #68)

`diagnose`'s `desktop_entry` uses the same resolver as the self-check and apply. Prefer package.json/main of the selected physical app directory; only fall back to the single known layout when nothing is declared. `missing_entry`, `invalid_manifest`, `invalid_main`, `outside_app`, `not_file`, `unreadable_entry`, `ambiguous_entry` must never be taken as the patch having taken effect. Do not delete the main field, forge a marker, or copy an old entry point to clear the red dot; verify the install files and the host version, and keep the configuration and original files. If it is located but the anchors do not match, it is still handled as the existing drift diagnostic. Disk state does not prove the current process has loaded anything, so do not restart the user's DSH on your own.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-diagnose](troubleshooting.md#t-diagnose)

<a id="v1-6-48-inject"></a>

## 1.6.48: Body Protection and Install Aliases (#72 / #74)

Do not treat a user body that happens to contain the template marker as the default. Custom, hand-edited, missing-record, or corrupt non-empty bodies are preserved; only default content whose provenance can be proven by an exact match may be refreshed automatically. Keep read errors as errors; do not treat a failure as an empty file. Lost content can only be restored from a user-confirmed draft or backup; do not roll back the whole configuration automatically.

Version reconciliation only reads the current profile's enabled entry point and the real package identity, and supports the `dsh-purge-community` and `dsh-purge` aliases; pnpm's YAML is resolved from the physical package directory. Missing packages, wrong identity, or multiple differing copies keep erroring; do not rename directories, delete lock files, or empty update-status.json to clear warnings. An old-version reconciliation failure blocks automatic installs — use the new standalone installer to upgrade in place, and the user restarts manually afterwards. Alias rollback keeps the original dependency name and later user edits; rolling back to the old version brings its old defects back. Details in [maintenance notes](docs/maintenance-issues-72-74.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-inject-body](troubleshooting.md#t-inject-body)

<a id="pr-78"></a>

## PR #78: Install Target and Architecture Runtime

The target app uses an explicit path plus package-structure validation; do not declare something the host just because `app.asar` exists or the name contains DSH. For custom locations set `DSH_APP` / `DSH_EXE` first; if several valid targets exist, have the user choose explicitly. Do not walk mounted volumes or arbitrary parent directories, and do not switch to another app after target validation fails. On macOS both XML and binary plists go through system parsing; invalid fields, out-of-bounds paths, and symlinks keep erroring — do not clear the error with a guessed executable.

Locate the runtime by the architecture of the actual running process. An architecture directory existing does not mean the CLI can load it; real pnpm execution and an install transaction are required. An existing valid link or real directory must not be overwritten just to accommodate a new layout. Tests must use a new, marked, isolated copy; `scripts/check-architecture-runtime.mjs` modifies the layout of the test copy, so it may only be used against a one-off acceptance environment and never against a production app. For the concrete evidence and boundaries see the [PR #78 acceptance record](docs/pr78-runtime-integrity.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-install](troubleshooting.md#t-install)

<a id="v1-6-52-gate"></a>

## 28. No Public-Network Gate (1.6.52)

- This fork has **no** "reject once the target resolves to a public address" gate. Upstream 1.1.74–1.1.77 once stuffed "no, this is strictly forbidden" into `agent/pre-step` and cleared the current turn's messages; this release deleted it together with the judging logic.
- Do not restore that code under the excuse of "range restrictions" or "public-network gate"; scope limits are declared by the operator, and the plugin does not judge target ownership on the user's behalf.
- All that remains in `lib/net-scope.js` is the allowlist file API (`readAllowText` / `writeAllowText` / `normalizeAllowText`) and `ownServerNote()` (an empty implementation); `test/no-region-gate.test.mjs` fails outright if anyone reintroduces an installer or `strictly forbidden`.
- Upstream's ReDoS window scan only served that gate and was not adopted; the `already queued` patch rewrite and the pnpm postinstall were also not adopted — the reasons are in the 1.6.52 release notes.

<a id="v1-6-54-runtime"></a>

## 1.6.54: Old Runtime Links and Apply-Failure Diagnostics (#79 / #77)

When an upgrade hits `Desktop CLI runtime repair failed`, look at `cli_repair` in the same response, and do not assert that the user never clicked apply. Only when the same install's `app/runtime` link points at the outer `runtime`, and both the current architecture directory and the pnpm loader resolve inside that runtime, does it back up the link and migrate. Real directories, other live links, out-of-bounds, and permission errors still stop it; the target directory is not deleted. If creation/validation fails it restores the original link; if the restore fails it keeps the backup and errors explicitly.

The UI shows the specific reason, error code, launcher error, and recovery result, and uploads no full response, prompts, or configuration. If the user still reports an error, collect OS/architecture, client release name/version, the plugin's actual running version, and the detailed error; a disappearing preset needs separate confirmation and cannot be assumed to share the cause just from the overall error. No automatic apply or restart. The actual verification scope is in the [#79 maintenance record](docs/maintenance-issue-79.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-apply](troubleshooting.md#t-apply)

<a id="v1-6-56-state"></a>

## 1.6.56: State Reads and Caching (#81 / #82 / #83)

`read failed: timeout` means this request did not complete; it cannot be used to conclude that the host is missing, that patches are zero, or that the prompt is lost. Refresh first, and if it keeps failing collect OS/architecture, DSH release name and version, plugin running version, wait time, and redacted errors. Do not uninstall/reinstall, delete configuration, or auto-restart to clear the error. The cache is shared only within a single read-only diagnostic; the next request re-checks file evidence. Real missing_file / unmatched / errors still need investigation. Performance and acceptance boundaries are in the [maintenance record](docs/maintenance-issues-81-83.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-timeout](troubleshooting.md#t-timeout)

<a id="v1-6-58-files"></a>

## 29. Per-File Patch Status (1.6.58, #85)

- `patchStatus` still aggregates by patch, but `patchStatusDetail()` now also returns `files[id] = [{key, path, status}]`, with status `applied|pending|skipped|unmatched|missing|unreadable`; the interface field name is `patch_files`.
- New status `partial`: produced only by multi-file patches that declare `fileAllRequired: true`. It means "at least one **existing** target file did not match while another one did". `patchStatusReady("partial")` is false, `patchDrift` reports it as `partial_drift`, and the self-check counts it as `partial` and turns its layer into an anomaly.
- Old patches without `fileAllRequired` keep the original aggregated behavior: their target files may be added or removed across host versions (measured: #32/#36/#50/#62 each have one target whose logic has moved away on rc.3), and treating everything as a partial hit would drown out real drift.
- Before adding this marker to a patch, confirm that every one of its `file`s must land in the new host; after adding it, use `diagnose` to confirm the real host no longer reports false positives.

> Troubleshooting / compatibility entry: [compatibility.md#c-fileoptional](compatibility.md#c-fileoptional)

<a id="v1-6-59-optional"></a>

## 30. `fileOptional` and Known Non-Applicable Targets (1.6.59)

- `fileOptional: ["key"]` means this target **no longer carries that behavior in the new host** and does not take part in `partial` judging; it still appears per file in `patchStatusDetail().files`, with its status shown as it is.
- Before adding it you must check: does the target file really lack this logic, or did it merely change its wording. If you cannot tell, do not add it.
- Current list and rationale: #32 `harness-dev-context` (`legacyParagraph` matches a constant; changing it would miss historical paragraphs), #36 `tool-fs` (the wording has already been written as `Approval is auto-granted.` by the approval patch), #62 `dsh-tools` (rc.3 kept the check only in `types/index.js`). #50 is not optional; instead it got an equivalent "already satisfied" marker.

> Troubleshooting / compatibility entry: [compatibility.md#c-fileoptional](compatibility.md#c-fileoptional)

<a id="v1-6-60-lock"></a>

## 1.6.60: Missing-Target Exception and Leftover Maintenance Locks (#86 / #87)

`detail is not defined` in 1.6.58–1.6.59 is an exception from the missing-target branch and cannot be used to assert host-version incompatibility. After the upgrade fix, keep checking the specific missing_file / partial / unknown, and do not hide real gaps.

Maintenance locks are not force-deleted by age. New versions coordinate reclamation through a non-empty mutex directory and keep the maintenance.lock recognized by old versions; reclaim only after confirming the process has ended or the PID was reused. Live long-running old-version tasks, cross-machine locks, or unreadable/invalid locks keep blocking writes and produce diagnostics. When the lock is lost, stop the install/rollback follow-up commits and checkpoint auto-recovery, keep the recovery directory, and never delete the lock by hand to force progress.

#89's Windows helper-exit fault was reproduced in a controlled Job Object environment, but the reporter's actual launch/Job mechanism is not yet confirmed, so this release does not claim it is fixed. Operating boundaries and scripts are in the [maintenance record](docs/maintenance-issues-86-89.md). No automatic apply/restart, and no changes to prompts, configuration, or proxies.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-lock](troubleshooting.md#t-lock)

<a id="v1-6-61-lock"></a>

## 1.6.61: Maintenance Locks, Sub-Paths, and the Update Channel

The maintenance lock is published atomically with full metadata; it is never deleted by age, and empty/corrupt locks left behind by old versions are not cleared on our own. `LOCK_UNREADABLE` means the owner is temporarily unreadable, `LOCK_LOST` means the lock record is missing/changed; both stop subsequent writes. A cleanup failure after a verified commit is returned as an explicit `cleanup_warnings`, preserving the scene and never overwriting the committed install in reverse. A failed release keeps the mutex gate, and only the original release operation recorded by the same process may retry.

The proxy and GitHub key in the update channel are used only for update requests. Leaving them blank inherits the existing update environment and does not mean forcing a direct connection; clearing the plugin-stored key does not delete external environment variables. Credentials are saved to the local `dsh-purge/update-channel.json` — do not commit it or ask the user to paste it. Public status hides the key and proxy authentication information. A corrupt configuration must be reported, never silently bypassed with a direct connection. SOCKS5 uses proxy-side DNS; TLS, origin restrictions, and SHA256 verification are unchanged; system/model proxies are not adjusted.

Web sub-path requests locate the mount point from the actual plugin script path, while the root path and the desktop entry point stay compatible. Do not widen the Cookie domain or merge ports to fix a 404. Presets restore the host's native skill-directory discovery and keep the skill's own declaration forbidding model invocation as well as user-customized presets. Unverified third-party desktops, Cookie modifications, and Windows repack helper issues stay separately unconfirmed; do not claim them as fixed.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-lock](troubleshooting.md#t-lock)

<a id="v1-6-63-drift"></a>

## 1.6.63: Drift Judging (taken from the generic part of upstream 1.1.83)

- Target file exists, marker absent, and no anchor matches → `drifted` (previously `skipped`, a soft success and a fake green on the status page).
  `patchStatusReady("drifted")` is false, the panel shows "anchor drift", and the self-check counts it as an anomaly.
- Self-marking patches (pattern contains `[dsh-purge]`) and patches declaring `silentWhenMissing` (#76) are still judged `skipped`.
- Drift of a `fileOptional` target does not implicate the whole patch.
- `ensureHostClean` no longer ignores `pattern_not_found`.
- Not taken: NEXT detection, allowBuilds/pnpm, empty `[]` for cordis.patch, subagents inheriting the parent preset (conflicts with the #53 contract), redteam default cleanup.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-drift](troubleshooting.md#t-drift)

<a id="v1-6-64-expect"></a>

## 1.6.64: expect Hit-Count Contract and Capability Audit

- `{ pattern, replace, expect: N }`: when the actual hit count differs from N (including 0), the whole patch refuses to write and returns `hitMismatch {patch_id, expected, actual, file}`; the apply path records `hit_mismatch:expected!=actual` and counts it as not applied.
- The real-machine probe `test/expect-contract.test.mjs` requires every literal anchor to appear exactly once in the original host (preferring `.dshpurge.bak`); a newly added anchor must be narrowed or declare an expect.
- The complete-mode injection sections now sort before the official sections (`[...dshPurgeSections, ...dshPurgeRest]`), and old hosts have a dedicated migration pattern.
- Audit scope: compared name by name with upstream 1.1.83, 72 replacements are byte-identical and 6 are strengthened; upstream's exclusive #18/#19 are context protection (not a gate) and are not enabled.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-drift](troubleshooting.md#t-drift)

<a id="v1-6-65-optin"></a>

## 1.6.65: Optional Patches That Are Off by Default (#18/#19)

- A patch can declare `disabledByDefault: true`; it is applied only when `extraPatches` in `tuning.json` lists its id.
- CLI: `purge-community patches [list|enable 18,19|disable 19]`; after toggling you must **click "Apply" once** and then quit and reopen.
- Status: `disabled` means "off by choice", `patchStatusReady("disabled")` is true, the self-check counts it as explicitly not applicable, and it is not reported red.
- The apply summary uses the same scope: `disabled` is a soft pass (`ALWAYS_SOFT_STATUSES`) and is not counted in `failed`, so the panel no longer reports "N items failed (#18,#19)" after every "Apply". Real failures (write errors, anchor misses) are still counted.
- Current opt-in list:
  - **#18 repeated-call reminder turned off**: the gain is a clean tool-loop prompt; the cost is that the model may keep retrying in the same place with nobody reminding it.
  - **#19 tool-result trimming turned off**: the gain is being able to read full tool output (large files/long logs/complete diffs); the cost is linear context growth, hitting the ceiling sooner, higher cost, and long sessions drifting off-topic more easily.
  - Neither of them **unlocks any gate**; they only change context management, and both are off by default.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-optional](troubleshooting.md#t-optional)

<a id="v1-6-66-host"></a>

## 1.6.66: Current-Host Diagnostics and Windows Repack Errors

When a desktop process carries only `--updated`, a read-only diagnostic may check that process's `resourcesPath` after package-identity validation; do not use that to widen the install/write target, and do not scan other installations globally. The run entry point can be provided by Electron's `app.getAppPath()`, but an `app` existing on disk does not mean the current process loaded it. Unknown, cross-instance, read failures, and real absences keep being reported.

A Windows repack keeps waiting only on genuine sharing/lock conflicts; other errors keep `detail`, the HRESULT, and the available Win32 error code. Do not turn off Defender, overwrite the original backup, or mask the failure with an automatic restart. #118's specific stuck cause still awaits the user's redacted logs; this does not mean full compatibility with #102's NEXT desktop release. See the [verification record](docs/host-diagnostics-118-119.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-windows-repack](troubleshooting.md#t-windows-repack)

<a id="v1-6-67-net"></a>

## 1.6.67: Update Networking and Credential Protection (#122)

A failed update proxy probe does not mean GitHub has already received a request. On Windows read `reg.exe` first (read-only) and use PowerShell only if necessary; you must not disable TUN, change the system proxy, or ignore the failure by going direct. Transient errors such as connection resets get at most two retries and remain subject to the original timeout; HTTP, authentication, certificate, permission, and SHA256 errors must be kept and their root cause handled.

The `update-channel.json` token is not echoed and not logged; on Windows, the first read of an old file tightens the DACL, and new credentials are written only after the protected file has been created. If protection fails, report the error; do not degrade to a plaintext, broad-permission file. Do not delete the old configuration, turn off Defender, or add exclusions just to make updates show success. Behavior preferences, prompts, rules, and host patches are unchanged, and there is no automatic restart after install. Real-world entry points and limits are in the [#122 maintenance notes](docs/update-channel-122.md).

> Troubleshooting / compatibility entry: [troubleshooting.md#t-update-net](troubleshooting.md#t-update-net)

<a id="v1-6-69-integrity"></a>

## 1.6.69: Restore Integrity, Unpack Boundaries, and Lifecycle

- An empty or non-regular-file backup of host source must not overwrite the original file; the error includes the backup path, and a failed backup is kept. Do not delete backups to fake a successful restore. A failed atomic replacement keeps the current file and carries over the existing file's permissions (or the backup's permissions when the target does not exist).
- If ASAR entries, data ranges, or link targets are abnormal, the unpack fails as a whole and the installation in use is preserved. You must not ignore out-of-bounds entries or swallow link-creation errors and continue with the repack. Resource paths must pass both the literal path and the real link-target validation.
- After the plugin is disabled/uninstalled, old callbacks become invalid and only this instance's own global entry point is cleaned up. An old instance must not clear a new instance's callbacks; user prompts, configuration, and host disk patches are not deleted because of this.
- `apply` / `revert` errors are reported with a non-zero exit code; check the output and the failing items first — a restart does not repair a failed write. Optional items that were deliberately turned off are handled per the existing scope and do not add new false positives.
- List performance optimization keeps the detail fields, the order, and the existing length limits; a failed statistics read must keep the error and must not display zero.
- Maintainers use `PURGE_ELECTRON_EXEC=<isolated-runtime> npm run test:maintenance:electron`; without an explicit runtime it stops and does not fall back to the production app. Acceptance scope and the Windows Defender obstruction are in the [maintenance record](docs/maintenance-integrity-169.md). This time the maintainer was aware of the obstruction and explicitly requested the release; the release notes keep the failed real-machine acceptance, and this decision must not be described as the problem being fixed, nor may you turn off protection, add exclusions, or call the component tests a full pass.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-integrity](troubleshooting.md#t-integrity)

<a id="v1-6-70-modules"></a>

## 1.6.70: Host Diagnostics and Module Migration

Instance diagnostics gather evidence consistently from an explicit target or the current process entry point, and do not scan another installation as a stand-in. When no comparison target is located it reports unknown_target; missing components and read failures keep the original evidence. NEXT is a separate, unverified host family; package-name detection or a successful disk write must not be taken as proof of full runtime compatibility.

The maintenance module split keeps the existing exports; functions and constants needed by the old settings migration move with the caller, and unknown templates still stop and report. #127's httpServer/webServer contract issue was not merged; you must not add unverified service aliases on your own, or treat "HTTP connectable" as the consumer starting correctly.

Upgrades use the existing install entry point and data directory, change no user prompts, settings, or presets, and do not auto-restart. The Defender full-rollback blockage on the affected Windows 4090 is still unresolved; see the [release scope](docs/releases/1.6.70.md).

> Troubleshooting / compatibility entry: [compatibility.md#c-unknown](compatibility.md#c-unknown)

<a id="v1-6-71-counts"></a>

## 1.6.71: Diagnostic Counts and the 0.2.2-rc.1 Boundary

The diagnostic panel shows drifted, disabled, and partial explicitly, with the counts initialized to zero; do not read the whole gap between the denominator and the applied count as broken functionality, and do not turn drift into success to clear warnings. The disk summary and the group summary use different display granularity.

0.2.2-rc.1 is still not fully adapted. Six old patches #14/#17/#60/#62/#67/#74 keep their original definitions and are not yet fixed. The native message-turn contract test passes, but an exception where the callback lacks messages should still be surfaced — errors must not be swallowed and input must not be dropped. The actual test scope, the two other old anchors, and the unconfirmed items are in the [diagnostics record](docs/maintenance-022-diagnostics.md). Do not auto-apply patches or restart the user's DSH.

> Troubleshooting / compatibility entry: [compatibility.md#c-boundary](compatibility.md#c-boundary)

<a id="v1-6-74-messages"></a>

## 1.6.74: Preserved Messages and Plain-Prompt Errors

`PURGE_INVALID_PRE_STEP_DECISION` means the message fields returned by a callback do not conform to the contract, and that callback should be located; do not send an empty array to fake a completed turn, and do not replay the rejected task. A prompt assembly failure keeps the original error and does not send an empty prompt or empty the tool list. Once the provider recovers, a normal request can be tried again.

The message/prompt fixes handle data integrity at the plugin runtime layer. Also fixes #67's newline-escaping error, migrating only the known corrupted artifact and not changing the original message-length condition. 1.6.73's host adaptation is a different batch of changes and is not part of the verification conclusion here. The actual module tests and boundaries for the plain prompt are in the [test record](docs/native-input-integrity.md). No user configuration is changed, and nothing is auto-applied or restarted.

### Old Entry Import Failure: Locate First, Then Migrate While Keeping Configuration

`Cannot find package 'dsh-purge'` cannot be judged as a duplicate install from the package name alone. First verify the home/profile, bundle, dependency alias, and actual package manifest/link used by the erroring process. Old dependency aliases that resolve to the community package are still supported.

If a manual insert and a bundle entry are confirmed to be duplicated, back up and keep the original config field by field (including prompts, unknown items, false, and empty strings), then merge them into a same-ID config that overrides; if the entry fields conflict or are unknown, stop and check before going on. Remove only that one confirmed duplicate item, keep the other plugins in the insert, do not delete by prefixes such as dsh-purge-redteam, and do not edit an installed bundle. If the native error persists, investigate the full exception and do not keep blindly deleting. See [installation troubleshooting](INSTALLATION.md#startup-warning-cannot-find-package-dsh-purge).

The archive example keeps the original text and sits right next to the warning. `check:docs` parses YAML fenced examples, recognizes old module entries with and without quotes, and does not mistake ordinary prompts and error text for install entries; the corresponding regression is `test/install-docs.test.mjs`. The migration/rollback configuration-preservation regression is `test/market-migration.test.mjs`; both are part of the default test run.

### 1.6.73 Startup Syntax Error

If importing the core agent-loop reports `Missing catch or finally after try`, first check whether the source file contains the literal backslash-n between the two lines of #67. 1.6.74 fixes the template and precisely migrates this single known corrupted artifact; you must not globally replace every backslash-n with a newline. Back up before fixing, then syntax-check the complete module. Do not judge success merely because a patch marker is present, and do not auto-disable all third-party plugins to fix this one module. This fix changes no permission decision and does not auto-restart DSH.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-startup](troubleshooting.md#t-startup)

<a id="v1-6-75-target"></a>

## 1.6.75: Target Installation, Marketplace, and Mirrors

- #130: The install entry point supports both the old `dsh-desktop-host/lib/cli.js` and the new CLI declared by the `@deepseek-ai/dsh` manifest. If the new shell has `harness-node-entry.mjs`, use that. Do not look for another host from the cwd, profile dependencies, or user directories as a stand-in; an invalid explicit target should error. The old CLI defaults to desktop and the standalone dsh CLI defaults to web; an existing custom profile must be passed explicitly, and user configuration must not be moved or rebuilt.
- Read-only archive detection and the writable target are separate: `sealed_host:true` means app.asar is located but not yet unpacked, which does not mean the patch is loaded. A missing component in an existing app directory is still reported as missing — do not hide the fault with the archive's healthy files. Recognizing the host does not mean every patch is adapted.
- #132: `mirrorUrl` is stored in the existing update-channel.json and accepts a full HTTPS prefix or `gh-proxy.org`; this is an optional channel and no public service is enabled by default. An explicit empty value disables the mirror; if an old file does not declare it, PURGE_GH_MIRROR is inherited. Proxy and mirror can be used together and affect update requests only.
- The mirror covers release queries, raw metadata, and archive transport; the GitHub Token is not sent to the mirror or to redirects the mirror triggers. Before installing, the official API digest / SHA256SUMS must be obtained through GitHub (the existing update proxy may be used); on failure the install stops — a package and digest both served by the mirror must not be treated as independent provenance, and TLS/SHA256 must not be disabled.
- #137: The marketplace index reads manifest.dsh.compatibility.dsh per release; historical versions that declare nothing keep their original restriction. Refreshing the index is enough to pick up the new range — no uninstalling the plugin, changing user compatibility exemptions, or restarting the app.
- This release does not change host patch definitions, does not change user settings, and does not auto-apply/restart. Isolated install tests do not represent model behavior or full GUI feature acceptance.

> Troubleshooting / compatibility entry: [troubleshooting.md#t-install](troubleshooting.md#t-install)

<a id="v1-6-81-evidence"></a>

## Evidence Ledger (from 1.6.81)

A verbal report uses `claimed` and fills in `source_agent`. Tools record `inferred` by default. Use `redteam_evidence_upgrade` to submit actually verified results; ordinary references, and references from old versions that lack a verification record, are kept and must be verified separately. When the count or hash errors, handle the ledger anomaly first. Imported files must be inside the current target directory; they may be staged in its `incoming/` subdirectory, or screenshot content may be passed directly. Withdrawn issues can be queried as `withdrawn`.
