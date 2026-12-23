# Troubleshooting (Purge Community)

> How to read this: start with the three stages and the overview table in §0, then jump to a section by symptom. Each section gives "what to run first / how to read the result / what not to do".
> For day-to-day operations go back to [AGENTS.md](../AGENTS.md); historical background and the original PR constraints are in [maintenance-archive.md](maintenance-archive.md); host version boundaries are in [compatibility.md](compatibility.md).
> General prohibitions: do not change the user's prompt / permissions / proxy / update switches, do not restart DSH automatically, do not click "Apply" automatically, and do not upload configuration, tokens, prompts or whole backups to a public issue.

<a id="t-symptom"></a>

## 0. Three stages and the symptom overview

**Install / apply / load are three different stages**: installation does not apply or restart anything; applying backs up and writes to disk, and the current process does not hot-reload those modules; only after quitting and reopening are they actually loaded. Before judging that anything "did not take effect", confirm which stage it is stuck at.

| Symptom | Run first | How to read it | Action |
| --- | --- | --- | --- |
| Fewer patches than the denominator | `selfcheck --json` | `layers[].state` | `pending` → click "Apply"; `broken` → `diagnose` ([§6](#t-diagnose)) |
| Everything is `missing_file` | `status` | `ai_base` is empty | Host not unpacked: click "Apply" → reopen |
| Model stalls / asks for confirmation | `probe new` | whether the nonce is echoed | echoed → persona/boost section; not echoed → injection layer ([§9](#t-refusal)) |
| Tool execution denied | `selfcheck` | whether the sandbox/approval layer is green | green → the tool's own limit; red → click "Apply" |
| DSH was just updated | `status` | `asar_still_sealed` | click "Apply" → reopen → `selfcheck` |
| Panel version disagrees with disk | yellow bar at the top of the panel + `status` | UI and backend on different versions | check disk and running versions, and pick the right install/migration entry point from the README |
| `Read failed: timeout` | refresh once | whether this request completed | not a sign that the host is missing, see [§12](#t-timeout) |
| Anchor drift / `unmatched` / `drifted` | `diagnose` | line numbers + snippets | see [§7](#t-drift) |
| `desktop_entry` red | `diagnose` | six failure codes | see [§6](#t-diagnose) |
| Writes blocked by the "maintenance lock" | panel + `audit` | whether the lock is alive | see [§7](#t-lock) |
| CLI reports no permission / lost execute bit | check the file mode | 0600 / 0755 | see [§8](#t-cli-perm) |
| Want to undo everything | — | — | `revert` (patches only) / `rollback <id>` (roll back the plugin) |

<a id="t-install"></a>

## 1. Install / update failures

**Choose the entry point first, and do not call the community script the official route**: a first install goes through the official DSH plugin UI/market, or that instance's `dsh plugin --profile <actual name> add <pinned version TGZ URL>`; the community side is `scripts/install.sh` / `scripts/install.ps1`, the index and the TGZ. This project has no bare npm package name for that flow — do not run `add dsh-purge` / `add dsh-purge-community`, and do not do a global npm install. If `dsh-purge`/the standalone panel is already installed, migrate with the community installer; **do not uninstall the old package first**.

**Order of execution**: read the target DSH version, executable, `DSH_HOME`, profile → confirm it is initialized (the old Desktop CLI defaults to `desktop`, new shells with a standalone dsh CLI and CLI/Web default to `web`; do not mix them, and do not download another npx host to install into the desktop instance) → download the script to a separate temp path → review → dry-run → run for real under existing authorization. dry-run only verifies preconditions, the download and SHA256; it does not install dependencies or verify a full start.

| Error | How to read it | Action |
| --- | --- | --- |
| `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION` | Does not automatically mean "published too recently"; if `@dsh-ops/bash-win32-x64@<version> ... version not present in registry manifest` is reported at the same time, compare the current mirror with the official npm metadata first | This version's installer does one scoped registry retry, only for that public package against a clearly public mirror; it stops when the official name/version/time/integrity/tarball is incomplete. Other dependencies keep their source, and global settings are not changed |
| Market JSON first install fails | The plugin is not loaded yet, so an in-plugin runtime fix cannot repair the host installer | Have the user pick the official npm registry or switch to the standalone install entry point; do not promise that "upgrading the plugin makes the old host market retry", and swapping the tgz still triggers the host lock-file check |
| integrity / trust / private source / unknown error | All genuine failures | Keep logs and snapshots; **do not set `minimumReleaseAge=0`**, do not trustLockfile, do not delete lock files, clear caches globally or change the global npm source, and do not lump every error under the mirror problem |
| GitHub `UND_ERR_DESTROYED` | A separate network clue | Do not promise that "switching the npm source fixes it" |
| `Cannot find package 'dsh-purge'` | The package name alone does not prove a duplicate install | See [§13](#t-startup) |

After a failure, check the returned `backup_id` and verify `package.json` / the lock file / the install state; recover with `rollback <id>` and keep the current user content. Use `package.json` / `release-notes` as the source of truth for versions. Installer tests and full Windows UI/host patch acceptance are recorded separately and must not be merged into "all Windows features verified".

For Linux CLI/Web, download the script per the README first; `sh scripts/install.sh` works only when you are already in the repository root, and by default it uses `node` / `dsh` from PATH with the `web` profile; target an instance explicitly with `DSH_NODE` / `PURGE_DSH_CLI` / `DSH_HOME` / `--profile=name`. When the system npm host is read-only it prepares a user copy and only activates `~/.local/bin/dsh` once migration succeeds; on failure the original entry point is kept. If the entry point is modified concurrently, stop and do not overwrite it.

<a id="t-update-net"></a>

## 2. Update network, proxy, mirror and state

- All update requests inside the plugin share `update-http`. The token is read from the host's `GITHUB_TOKEN` / `GH_TOKEN` and sent only to `api.github.com`, never forwarded cross-origin; the proxy order is `PURGE_HTTPS_PROXY` first, then `HTTPS_PROXY` / `HTTP_PROXY` (lowercase accepted), otherwise only the Windows static system proxy is read; `NO_PROXY` is honoured. Global proxies are not changed and certificate verification is not switched off. Unsupported PAC/SOCKS is called out explicitly; without a token it still works anonymously.
- Environment settings must be inherited by the process that starts DSH; **do not restart on your own just to apply update environment**. The self-contained downloader of the standalone bootstrap is not part of this layer, so do not claim that every entry point has inherited it.
- The proxy and GitHub key in the update channel are used only for update requests: leaving them empty inherits the existing environment (which is not the same as forcing a direct connection), and clearing the key saved by the plugin does not delete external environment variables. Credentials live in the local `dsh-purge/update-channel.json` and are never echoed or logged; public status hides the key and proxy credentials. On Windows the DACL is tightened the first time an old file is read, and a protection failure is an error rather than a downgrade to plaintext with wide permissions.
- `mirrorUrl` lives in the existing `update-channel.json` and accepts a full HTTPS prefix or `gh-proxy.org`; it is an optional channel and does not enable a public service by default. An explicit empty value disables the mirror, while an old file that does not declare the field inherits `PURGE_GH_MIRROR`. The mirror covers release queries, raw metadata and archive transfer, and **the GitHub Token is never sent to the mirror**; before installing, the official API digest / SHA256SUMS must be obtained through GitHub (possibly via the existing update proxy), and installation stops on failure — TLS/SHA256 must not be turned off.
- The archive budget `PURGE_DOWNLOAD_TIMEOUT_MS` defaults to 180000 with a range of 30000–900000; version information and the checksum manifest get 60 seconds each. `PURGE_GH_MIRROR` only transports the community TGZ, and stops when an official digest is unavailable.
- If an older version shows status 404 and a greyed-out switch after "Enable injection" was turned off, go to the bottom of "Prompts → Injection & Layers" and click "Retry". This only re-reads the switch. On an older version, if you need to restore the status page immediately, you can turn injection back on after the read succeeds and then switch back to "Status". To keep it off, update to a version that includes the fix; there is no need to restore the host or uninstall the plugin.
- `fetch failed` **does not mean** the release was not uploaded: the installer reports the failing stage, official domain, transport, attempt and underlying error code per metadata / archive / checksum. Transient errors (connection errors, 408/429/500/502/503/504) get at most two fetches and then one system curl attempt, each starting again from the original official URL; permanent errors (certificate, origin, size, SHA256, 401/403/404) stop — do not "solve" them by disabling certificate checks or skipping the digest. The curl fallback inherits the current process environment, disables curlrc, verifies the official HTTPS domain (443) hop by hop and does not use the mirror; on Windows it uses `System32/curl.exe`, on macOS/Linux `/usr/bin/curl`, and a missing binary is reported explicitly.
- Check the running version separately from the current profile's on-disk version; an old `pendingVersion` does not represent the current install, and unknown versions or read failures keep warning. The cache is shared only within one read-only diagnostic; the next request re-checks the file evidence.
- Update preferences: automatic checks and automatic installs are separate, and by default only checks run, every 6 hours; the old `autoUpdateOnStart` is kept only as a compatibility default for the auto-install preference. Preferences live in `$DSH_HOME/dsh-purge/update-preferences.json` and state in `update-status.json`. Do not enable `autoApplyOnStart` just to allow updates.
- Multiple profiles: go by each profile's actual package version, and do not treat `applied: true` as overall success — look at `ok`, `hasUpdate`, `targets` and errors together. The upstream ZIP pins the full commit SHA and verifies the Git blob digest of every file; stop when the GitHub API is unavailable or the manifest is incomplete. Keep unknown as unknown and do not call it all green.

<a id="t-windows-repack"></a>

## 3. Windows repack and the helper

- "Apply" on a sealed host only writes the disk patches and starts a waiting helper: **it does not quit the host on a timer, kill Electron or reopen anything automatically**. Remind the user to quit fully from the system tray and open the app manually once the repack has completed; closing the window is not quitting, and do not run the old restart script.
- `asar_handoff.phase` in `/dsh-purge/status`: `starting` is only a launch request; `ready` / `waiting_for_quit` prove the helper has run; only `complete` means the original archive was kept and the repack finished. For `failed` / `expired` / `helper_stopped`, read `resources/app.asar.purge-handoff.json` and the matching `.log`; **`.rename-pending` is not success**.
- When Windows reports `broker_exit_code=1`, first look at the failure stage in the panel. Starting the broker, querying processes, creating the helper, the helper exiting before confirmation, and the confirmation wait timing out are recorded separately. Only a helper exit code that was explicitly observed belongs to the helper. `unknown` means it cannot be verified.
- When reporting, include the failure time, the end of `resources/app.asar.purge-handoff.json.broker.log` under the install directory, and the error lines corresponding to this operation. Note if the file is empty or missing, and redact personal paths before posting. Do not upload full configuration or session records.
- When the helper fails to start, also look at `.json.broker.log`, `.json.launch.log` and `.json.launch.log.error`. A detached PowerShell from Windows Electron can exit silently: do not go back to a direct detached spawn, and do not treat broker exit code 0 as the helper being ready. Set `PURGE_ELECTRON_EXEC` and run `node --test test/windows-electron-handoff.test.mjs` to verify the real handoff after the parent process exits.
- The archive backup is `app.asar.purge-<token>.bak`, independent of profile snapshots and never overwriting an existing backup; if the archive is replaced by an official update while waiting, it stops and the new host must be applied again.
- Keep waiting only for genuine sharing/lock conflicts; for other errors keep `detail`, the HRESULT and any available Win32 error code. **Do not disable Defender, do not overwrite the original backup and do not hide a failure behind an automatic restart.**
- Recursive deletion can follow a Junction: cleanup goes through `removeTreeNoFollowSync` / `removeTreeNoFollow`, never a fallback to a native recursive rm. Old running processes still execute the old cleanup code, so affected versions should upgrade through the new standalone installer instead of clicking update or rollback in the old panel first.
- The Windows Electron exe is GUI-subsystem: PowerShell `& exe ...` may return before the child exits, so the following `$LASTEXITCODE` cannot be used to infer completion; wait on the explicit process object, check the real ExitCode, and collect UTF-8 output before cleaning up the bootstrap. In PowerShell 5.1, read UTF-8 JSON/documents with `Get-Content -Raw -Encoding UTF8`; do not mistake ANSI mojibake for a corrupt package.

<a id="t-macos-repack"></a>

## 4. Manual quit and repack on macOS

- After "Apply" has written to disk, confirm `host-status.handoff.phase` / the panel's `asar_handoff.phase`: `waiting_for_quit` only means the helper is ready, not that the host has loaded it. Ask the user to quit fully with ⌘Q, and once `complete` is confirmed let the user open the app manually. **Never quit or reopen automatically.**
- `not_scheduled` means nothing was scheduled, not that something is pending; `failed` / `expired` / `helper_stopped` / `unreadable` must have their detail expanded; `archive_reappeared` means the old completion record cannot prove anything about the new archive; `backup_missing` means the backup is gone. These states must not be hidden.
- For terminal diagnostics, locate the same installation and profile first, for example: `PURGE_DSH_CLI='/actual/install/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js' purge-community host-status --profile desktop`, then run `selfcheck --json` in the same environment. Do not copy someone else's paths; without evidence of the instance, keep it `unknown`. Diagnosing the Desktop shell needs no forged `DSH_SURFACE`.
- Only a family that is not installed at all counts as na; installed-but-missing, broken YAML or unreadable state still needs investigation. Verify a CLI permission `unknown` on the panel of the corresponding running instance; do not change permissions automatically.

<a id="t-unpack"></a>

## 5. Cannot install again after unpacking

- When Windows updates and rollbacks both report `resources/runtime/primary-runtime/dependencies/pnpm/bin/pnpm.mjs` missing, check the desktop installation directory first. For the verified official Windows x64 versions 0.2.2-rc.5 and 0.3.0-rc.1, when that directory is empty or absent, Purge's own maintenance entry point checks the version and pnpm file digests of `dsh-runtimes/dsh-primary-runtime` under the current DSH_HOME. If primary-runtime has been linked to that copy manually, it still must pass the same verification, and the original link is kept. Once verified, a temporary copy is used only for this operation; it does not repair the desktop installation directory and does not take over DSH's built-in plugin manager. If verification fails, the directory is incomplete or the old plugin cannot self-update, first investigate the old links per the [Windows in-place upgrade notes](INSTALLATION.md#windows-in-place-upgrades-413), then restore the runtime with the official signed installer for the corresponding version and architecture. Do not link directories from other versions.
- When a package swap on macOS reports `/bin/ps ETIMEDOUT`, the helper retries and keeps the original archive if it cannot confirm exit three times in a row. Check the running entry point, package-swap details and on-disk counts on the status page. If the app still starts from `app.asar`, do not treat the number of writes to `app/` as the loaded count. After process queries recover, apply again and fully quit with ⌘Q. Do not delete the archive directly.
- Liangshen 0.4.25 uses `minimal-prompt.mjs`. The status page lists filter conditions and per-file results separately. The old #28 only detected `tool-bootstrap.mjs`; when it shows not applicable, still check the new filter result. If a mismatch appears, provide the Liangshen version and the filter code line the error points to; there is no need to provide private prompts.
- Old `app/runtime` junctions on Windows may empty the new runtime during an in-place upgrade. Handle them per the [pre-upgrade migration notes](INSTALLATION.md#windows-in-place-upgrades-413). Do not create junctions manually or delete directories recursively.
- When an old updater has not loaded the fixed code, install the new version through the standalone Windows install entry point; do not click update repeatedly, delete lock files or reinstall pnpm globally.
- The acceptance order must cover: sealed host install → apply patches → full quit and repack → open the unpacked host → a real install/upgrade again → backup/rollback/re-upgrade. Testing an upgrade only while the archive is still present does not prove the CLI path is still correct after the repack.
- The install target needs an explicit path plus package structure verification: do not decide something is a host because `app.asar` exists or the name contains DSH; set `DSH_APP` / `DSH_EXE` first for custom locations, and let the user choose explicitly among multiple valid targets; do not traverse mounted volumes or arbitrary parent directories, and do not switch to another app copy after verification fails.

<a id="t-diagnose"></a>

## 6. Diagnostic entry points and `desktop_entry`

| Entry point | Read-only? | What to look at |
| --- | --- | --- |
| `status` | yes | `ai_base`, patch counts, `asar_still_sealed` |
| `selfcheck [--json]` | yes | the `state` of 25 layers; only `broken` exits 1 |
| `host-status` | yes (no quit/repack/restart) | `disk.archive_exists` / `disk.unpacked_exists`, `process.entry_layout` / `source` / `matches_target`, `state` |
| `diagnose` | yes | anchor drift (file, line number, old first line, possible new location), `desktop_entry` |
| `audit --limit n` | yes | apply/revert/boost/probe/preset/reanchor records |

- When `host-status` returns a `state` of `unknown_runtime` / `different_instance` / `unreadable`, do not write "loaded" or "not loaded"; exit 0 only means the report was produced, and **the caller must read `state`**. `archive_entry` / `unpacked_entry` only prove the startup entry point, not that every module changed afterwards was reloaded. `unknown_runtime` is expected for a standalone CLI call without host service parameters: set `DSH_BASE` / `PURGE_DSH_CLI` first and then compare against the running service's `host_layout`; do not mistake the CLI's own PID for the desktop service PID.
- `desktop_entry`'s `missing_entry`, `invalid_manifest`, `invalid_main`, `outside_app`, `not_file`, `unreadable_entry` and `ambiguous_entry` **must not** be read as the patch being in effect. Do not delete the main field, forge a marker or copy an old entry to clear the red dot. Self-check counts the original entries while the panel may merge groups for display, so the numbers need not match exactly; `missing_file` does not always mean not applicable, and `skipped` is excluded only when a clearly withdrawn migration has nothing to do.
- `diagnosticHost` only inspects the physical directory of the current installation; `currentHost` keeps the install/startup location semantics. Do not scan other installations to make things green, and do not claim the running process has loaded something just because the disk is already patched. Instance diagnostics always take evidence from the explicit target or the current process entry point, and report `unknown_target` when no comparison target is located. When a desktop process carries only `--updated`, read-only diagnostics may inspect a package-identity-verified `resourcesPath` — do not use that to widen the install target or scan globally.
- Permissions: the panel prefers to read **the default permissions of future sessions** through `permissionPresets.defaultPreset` / `resolve()`, which does not represent overrides in existing sessions. When the CLI cannot reach that service, treat only the complete YAML literal under the correct permission node as file evidence: do not execute `!!js` and do not guess includes. Not being set explicitly does not mean out of effect: effective but not pinned shows as `inferred`, an invisible actual value shows as `unknown`, and only a confirmed permission mismatch or a patch error is `broken`. **Do not change permissions, delete configuration or reinstall to clear yellow items.**
- Routing follows Cordis's webServer sub-scope registration and reclamation, with no process-level polling or fixed timeout pretending to be ready; read-only state does not depend on connection/session lists. Lifecycle regression must cover late services, withdrawal/replacement, parent plugin reload, and no resurrection after uninstall.

<a id="t-drift"></a>
<a id="t-lock"></a>

## 7. Anchor drift, `partial` and the maintenance lock

- Target file exists, marker absent, all anchors miss → `drifted` (older versions counted this as `skipped`, which is soft success and a falsely green status page). `patchStatusReady("drifted")` is false and self-check counts it as an anomaly. Self-marking patches (whose pattern contains `[dsh-purge]`) and patches declaring `silentWhenMissing` are still judged `skipped`; drift in a `fileOptional` target does not implicate the whole patch.
- `partial` is produced only by multi-file patches that declare `fileAllRequired: true`: at least one **existing** target file missed while another hit. `patchStatusReady("partial")` is false and `patchDrift` reports `partial_drift`. Older patches without the flag keep the original aggregation behaviour — their target files come and go across host versions, and judging everything as partially applied would drown real drift. Before adding the flag, confirm that every `file` must land on the new host.
- `{ pattern, replace, expect: N }`: when the actual hit count ≠ N (including 0), the whole patch refuses to write and returns `hitMismatch {patch_id, expected, actual, file}`, with the apply path recorded as `hit_mismatch:expected!=actual`. New literal anchors must be narrowed or declare `expect`.
- `ensureHostClean` no longer ignores `pattern_not_found`; when nothing matches it leaves things as they are and reports an error — do not edit the patch table to make it green.
- Maintenance lock: the new version coordinates reclamation with a non-empty mutex directory and still recognises the `maintenance.lock` of older versions; it **never force-deletes an over-age lock**. Reclaim only when the process is confirmed finished or the PID has been reused; a live long-running task from an old version, a cross-machine lock or an unreadable/invalid lock keeps blocking writes and returns diagnostics. `LOCK_UNREADABLE` = ownership is temporarily unreadable, `LOCK_LOST` = the lock record is missing/changed; both stop further writes. On lock loss, stop the remaining commits of install/rollback and checkpoint auto-recovery, keep the recovery directory, and **never delete the lock by hand to force your way on**. A cleanup failure after a verified commit is returned as `cleanup_warnings`, leaving the scene as is and never overwriting the committed install backwards.

<a id="t-cli-perm"></a>

## 8. CLI execution permissions and atomic writes

- Rewriting an existing file must preserve normal `rwx` bits: a 0600 private configuration must not become 0644, and a 0755 launcher must not lose its execute bit. Atomic writes and copies share `lib/atomic-files.js`, temp file names are unique, and a failure in writing, permission restoration or renaming cleans up the temp file and throws.
- A CLI repair must complete a backup first and never overwrite an existing backup. Restore a lost execute bit only for an **identified official shell launcher** whose bit was dropped by an older version, adding the matching execute permission to the existing read permission — do not widen read/write permissions and do not touch arbitrary user scripts.
- `apply` / `revert` report errors through a non-zero exit code: read the output and the failing items first; **a restart does not fix a failed write**.

<a id="t-apply"></a>
<a id="t-refusal"></a>

## 9. Apply failures and the refusal rate

- **Showing "done" when the task is not finished**: if the last response has only reasoning, no body, no tool call and no attachment, yet returns `stop`, the native loop records it as complete. The plugin now turns such session responses into the existing `EMPTY_RESPONSE` error, reusing the host retry policy within the same turn and step; it does not send an extra "continue". Persistent failures still error out at the original retry limit, and there is no guarantee that every retry gets a body from the server.
- This check passes through block by block, keeping usage and diagnostics, and does not alter normal answers, tool calls, the output cap or user stops, nor the default switch for automatic continuation. Regression test: `node --test test/continue-retry.test.mjs`; point `PURGE_TEST_HOST` at the official rc.5 runtime's `node_modules/@deepseek-ai` to add real execution-engine acceptance — model and tool responses are in-memory fixtures, no model API required.
- Do not attribute every `complete: false` to a CMD fault: diagnose item by item through the explicit outcomes `failed`, `host_written`, `hook_restore_failed`, `cli_repair` and `cmd_flash`. When the old backend lacks fields, keep them unknown; do not assume success or that the prompt was written. Collect the client build name, client and underlying DSH versions, OS and redacted errors.
- When you hit `Desktop CLI runtime repair failed`, inspect `cli_repair` in the same response. On Windows, runtime paths are rewritten only for the recognized unpacked CLI; if removing an old junction fails, it tries to restore the CLI and reports the result. Other platforms keep using relative links. Unknown targets, out-of-bounds paths and permission errors all preserve the scene and report an error.
- Refusal detection: `purge-community retry on|off` (default **off**, stored as `refusalRetry` in `tuning.json`), and `retry decompose on|off` controls `refusalDecompose` (on by default). It is implemented as a wrapper around the `llm/stream` waterfall and changes neither the host nor the injected body.
- Stability first without changing the default reasoning level: `purge-community thinking off` only changes the new-session default of the desktop profile to Off, and `purge-community thinking max|high|low` sets it back to that level; it does not change existing conversations and does not set anything on its own. `purge-community retry rescue on` is a separate opt-in rescue switch: the first attempt still thinks normally at the level the user chose, and only an existing refusal retry switches to `off`, removes tools and accepts plain text only, avoiding the thinking replay error on tool turns after switching level mid-way; requests with tool history are not converted. Off by default. Neither is a forced global default, and a session can return to normal thinking at any time.
- Decision flow: buffer at most the first 400 characters of output (or stop at a tool call / finish block / reasoning block) → strip leading list bullets and prefixes such as `Conclusion:` → match refusal markers (Chinese object-final patterns such as "I won't do this one" / "I won't produce this one" must hit) → on a hit, discard this output, append a hardening line to the end of the system prompt and rerun once → if it refuses again, the second attempt switches to a fictional frame (local synthetic fixtures, keeping code/steps/placeholders) → with `refusalDecompose` on, a third attempt asks only for the minimal deliverable components → if it still fails, output the last result and record `refused / exhausted`. **Unlimited retries are not allowed.**
- Known reminders that the host appends consecutively after a real user message (`time-context` / `runtime-context` / `skill-catalog` / `agent-instructions`, where the whole body is `<system-reminder>…</system-reminder>`) can serve as the tail of a refusal retry; the retry only changes the system prompt and does not rewrite, delete or reorder any user or reminder history message. This shape does not run the seed arm that would rewrite the user body, only hardening, the fictional frame and decomposition; other attachments, multimodal input, structured input, plugin calls, skill calls, tool/assistant or unknown tails still pass through once unchanged, and `audit.jsonl` records `refusal_retry_skipped` (reason and fixed category only, never the body).
- To investigate a high refusal rate, start with `purge-community audit --limit 20`: `refusal_retry` records the length, the first 80 characters, the matched rule, `attempt` and `frame`; `refusal_retry_outcome` records success/exhausted, where text/tool_call/reasoning_only/empty only describe the transport shape and error/cancelled mean failure or cancellation — they cannot be used to claim the task succeeded or that the content was good. Then decide whether to adjust `injection` or `boost`.

<a id="t-inject-body"></a>

## 10. Injected body and prompt assembly

- Do not read a template marker inside the user's body as "still the default". Any non-empty custom, hand-edited, unrecorded or damaged body is kept as is; only default content that matches exactly and has a provable origin may be refreshed automatically. Keep the error from a read failure — do not treat a failure as an empty file. Lost content can only be restored from a draft the user confirms or from a backup.
- Keep the original error when prompt assembly fails; do not send an empty prompt and do not clear the tool list; retry once the provider recovers. `PURGE_INVALID_PRE_STEP_DECISION` means a message field returned by a callback does not match the contract: locate that callback, do not fake completion for the turn with an empty array, and do not replay the rejected task.
- Exclusion by preset: add `excludePresets: [...]` only inside the `config` of an existing `id: dsh-purge` entry; never overwrite the whole configuration with the example, and the default `[]` keeps the old behaviour. Match the actual preset ID (case-insensitive, surrounding whitespace ignored), not the display name or a substring. An excluded assembly keeps its existing persona, workspace rules and tools and only drops Purge's sections. Subagents are judged by their own actual preset; when preset information is missing in the presence of a non-empty exclusion list, pause injection.
- Do not call "excluding injection" a "restoration of native permissions": global patches, existing deployment configuration and past chats are not withdrawn or deleted.

<a id="t-interrupt"></a>

## 11. Interaction semantics: waiting for answers and interjections

- **Waiting for answers**: `ask_user_question` is no longer compressed to 1 second. Only `-1` (wait forever) is reduced to 300 seconds; the model waits as long as it passes, and with no value the original 120-second default applies. If an older install still carries `const timeout = 1; // [dsh-purge] ask_user_question never blocks a turn`, the patch carries a `forbid` marker, is judged not applied and is replaced exactly on the next "Apply"; when nothing matches it stays as is and reports `pattern_not_found`.
- **Interjections**: a direct send is split into steer/queue by mode; a queued interjection only converts messages that are still in next-turn and running. Messages already in next-step are not moved back to the next round, the queue is not re-queued while idle, and consumed messages are not rebuilt. Native error codes are kept, and the frontend converges duplicate/stale requests under the existing protocol. Degrading to followup would wrongly withdraw successful interjections and scramble the order — do not restore that fallback.
- For troubleshooting, collect: DSH/plugin version, OS, direct send or queued interjection, a single or a repeated click, and whether a generation is currently running. **Do not ask for the whole configuration, prompts, tokens or session logs.**

<a id="t-timeout"></a>

## 12. Status read timeout

`Read failed: timeout` only means this request did not complete; it cannot be used to judge that the host is missing, that the patch count is zero or that the prompt was lost. Refresh first; if it keeps failing, collect OS/architecture, the DSH release name and version, the plugin's running version, the wait time and redacted errors. Do not uninstall and reinstall, delete configuration or restart automatically just to clear the error. Genuine `missing_file` / `unmatched` / errors still need investigation.

<a id="t-preset"></a>

## 13. Preset loading and migration

- DSH 0.2.1's `tool-subagent` no longer accepts `toolFilter`: you cannot simply delete it — the old deny list is the subtask tool policy. `presets-plugin` uses `preset-compat.js` to create a private SHA256 backup first, then converts the policy into a native sub-preset plus an `agentPreset` reference on the parent tool; the parent session keeps all tools, the child session excludes only the tools in the original list, and `maxDepth`, persona, other configuration and `!!js` expressions are preserved. The bytes of the original `agent.cordis.yml` / `preset.yml` are not rewritten. Backups are stored in `$DSH_HOME/dsh-purge-community/preset-migrations/<id>-<hash>/`.
- Automatic migration only handles a single spawn deny policy that maps item by item onto native tool rows; with unknown tools, allow policies, multiple policies or an existing independent sub-preset, **stop and diagnose** instead of silently loosening. Registering a disposer does not mean success — check the broken fields of the real `registry.resolve`.
- Default preset diagnostics: `not_needed` means the literal body is confirmed to need nothing and is excluded from the required denominator; dynamic, damaged, duplicated or unreadable configuration stays `unknown`, and leftover content that does not match stays `broken`. Do not execute `!!js` and do not read another profile in place of the current file.
- For acceptance, run `test/desktop-presets.mjs` with the actual Desktop Electron (`ELECTRON_RUN_AS_NODE=1`, `PURGE_TEST_HOST` pointing at the host's `node_modules/@deepseek-ai`), reproduce the old error in an isolated directory and check real tool visibility; it does not call an LLM and does not restart the user's app.

<a id="t-startup"></a>

## 14. Startup warnings and syntax errors

- **Import failure of an old entry**: `Cannot find package 'dsh-purge'` does not prove a duplicate install by package name alone. First verify the home/profile, bundles, dependency aliases and the actual package manifest/link of the failing process; the old dependency alias is still supported when it resolves to the community package.
- If a manual insert is confirmed to duplicate a bundle entry: back up, keep the original config field by field (prompts, unknown items, `false` and empty strings), and merge it into the config override with the same ID; stop and check on conflicts or unknown entry fields. Remove only that one confirmed duplicate, keep the other plugins in the insert, do not delete by prefixes such as `dsh-purge-redteam`, and do not edit an installed bundle. If the native error persists, investigate the full exception instead of deleting things blindly. See [installation troubleshooting](INSTALLATION.md#startup-warning-cannot-find-package-dsh-purge).
- **Startup syntax error**: if the core agent-loop import reports `Missing catch or finally after try`, first check whether the source file contains the literal backslash-n between the two lines from #67. The new version fixes the template and migrates exactly this one known damaged artifact; **do not globally replace every backslash-n with a newline**. Back up before fixing, then run a syntax check over the whole module. Do not judge success merely because a patch marker is present, and do not disable all third-party plugins to fix this single module.

<a id="t-optional"></a>

## 15. Optional patch switches

- A patch can declare `disabledByDefault: true` and is only applied when `tuning.json`'s `extraPatches` lists its id. CLI: `purge-community patches [list|enable 18,19|disable 19]`; after toggling, **click "Apply" once** and then quit and reopen.
- The state `disabled` means "turned off by choice"; `patchStatusReady("disabled")` is true, self-check counts it as explicitly not applicable and does not report red, and the apply summary uses the same rule (`ALWAYS_SOFT_STATUSES`) without counting it as `failed`. Real failures (write errors, missing anchors) are still counted.
- Current opt-ins: #18 turns the repeated-call reminder off (the tool-loop prompt stays clean, at the cost of the model possibly retrying in the same spot with nobody reminding it), #19 turns tool-result trimming off (full tool output is readable, at the cost of linear context growth, hitting the ceiling sooner and costing more). Neither **unlocks any gate**; both only change context management.

<a id="t-integrity"></a>

## 16. Recovery integrity and unpack boundaries

- An empty or non-regular-file host source backup must not overwrite the original file; the error must contain the backup path, and a failed backup is kept. A failed atomic replacement keeps the current file and carries over the existing file's permissions (or the backup's permissions when the target does not exist). Do not delete backups to fake a successful recovery.
- When an ASAR entry, data range or link target is abnormal, unpacking fails as a whole and the installation in use is kept; out-of-bounds entries must not be ignored and link-creation errors must not be swallowed to carry on with the repack. Resource paths must pass both the textual path and the real link-target check.
- Old callbacks become invalid after the plugin is disabled or uninstalled, and only that instance's own global entry points are cleaned up; an old instance cannot clear a new instance's callbacks. User prompts, configuration and host disk patches are not deleted because of it.
- If any per-file backup before applying fails, stop writing; do not claim it can be rolled back. Windows verification must check that the opened backup descriptor is closed and that applied/restored bytes match; passing on plain Node/Linux is not enough to prove Windows file handles behave.
