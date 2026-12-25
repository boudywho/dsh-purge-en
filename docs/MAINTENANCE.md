# Maintenance, Migration, and Recovery

Current version **1.8.24**. Package name `dsh-purge-community`, sourced only from the official GitHub Releases of this repository; the internal Cordis ID `dsh-purge`, HTTP `/dsh-purge/*`, and the user data directory are retained. The main installation steps and the mirror-failure decision tree are documented together in the [Installation Guide](INSTALLATION.md); [AGENTS.md](../AGENTS.md) is the operating manual for agents.

## Release Version Numbers

New official releases use `major.minor.patch`, with no leading zeros on any of the three numbers. For example, `1.7.1` and `1.7.11` are both valid.

This project caps new patch numbers at 0–99. Once `.99` is reached, the next release opens a new minor line and the patch number resets to zero. This convention applies only to new releases; the already-published `1.6.100` and `1.6.101` keep their original version, tag, and historical identity.

## GitHub Release Body

The release process uses `docs/releases/<version>.md`. The first line is `# <version>`, followed by a few bullets describing the changes users can see, the actions required when upgrading, and the limitations that remain. Detailed diagnostics, test records, and past updates are referenced by link. The whole body is capped at 8 KiB, and `npm run check:docs` validates it on commit and on release. `release-notes.md` at the repository root is used to look up accumulated history.

## Compatibility and Operational Boundaries

The verified host targets follow the [compatibility matrix](compatibility.md), including the stable Desktop 0.3.0-rc.5 release and the 0.4.0-alpha.1 preview; a later 0.3 release only enters the layout probe after its component names, paired versions and actual implementation have all been checked, and writing stops when the evidence does not match. Other versions are marked unverified, and mismatched component versions are reported only. Compatibility status is not a guarantee that "all patches are in effect" — check item by item with selfcheck/diagnose. An installer that supports the Windows entry point does not mean the full Windows patch/UI has been accepted.

Install/update, applying host patches, and restarting are separate actions. Back up before installing, and back up before applying host patches as well; applying or restarting never follows automatically from a successful install. Update checking and automatic installation are configured separately — checking is on by default, installation is off, and existing preferences are kept.

## Snapshots

Path `$DSH_HOME/dsh-purge-community/backups/<id>/manifest.json`; the integrity manifest holds SHA256 plus the original profile and Purge bundles; large files are content-addressed and deduplicated under `objects/`. By default the most recent 5 are kept, plus 1 per day for 7 days, with a 200MB cap; the snapshot for the current operation is protected. A maintenance lock prevents concurrency; if an abnormal exit leaves a lock behind, first confirm no maintenance process is running — never blindly delete the lock.

Includes the installed Purge packages, the profile's package.json/cordis.patch.yml/pnpm-lock.yaml, Purge state, prompt-inject.md, and rules. Separate credentials, sessions, or Qwen galleries/models are not scanned additionally. The profile itself may contain private connection information — **do not publish the whole backup**.

## Failure Recovery

A download/verification failure has not entered migration; once migration starts, snapshot first and then install. Install packages are copied into the persistent pkgs directory so that file: dependencies do not point at a temporary download. A failure returns the backup ID; the original package.json is restored only when no other dependency changed concurrently, and there is no claim that the whole node_modules/lockfile was rolled back atomically. Verify the actual state before proceeding to rollback.

Rollback verifies the snapshot first and backs up the current state, installs the snapshot code with the current instance's DSH CLI, and restores only the Purge enablement entry, keeping the current prompts, rules, and other plugin configuration. If user content needs to be retrieved, select files manually from the snapshot; do not overwrite the whole profile. The installer's failed original lockfile is available for inspection and must not overwrite new changes from other plugins.

```sh
purge-community backup
purge-community rollback <backup-id>
# When an installed plugin cannot be loaded, use a separately verified release package CLI:
# Set PURGE_DSH_CLI / DSH_HOME / DSH_PROFILE and then run
node package/bin/community.js rollback <backup-id>
```

Stop when the profile does not exist / there are several and none was explicitly chosen. Web/Headless uses only the current service CLI; see [Instance Location](WEB-MAINTENANCE.md). Do not scan and accidentally operate on other desktop installations.

## Mirrors and Updates

The standalone migrator performs a scoped official-source retry exactly once, for the explicit public-package missing-version error of issue #7. Incomplete official metadata, private/unknown sources, and genuine publication-time/integrity/trust failures all stop. Install failure logs keep the original error, without clearing the lock, clearing the global cache, disabling verification, or switching sources globally. The DSH marketplace install runs before plugin loading, so an official source must be chosen or the standalone entry point used.

## Release Constraints

Keep the current version in sync across package.json, release-notes, README.md, README.zh-CN.md, the English guides, AGENTS.md, and the maintenance and installation docs. `README.zh-CN.md` is kept as a byte-identical copy of `README.md` (required by `npm run check:docs`), and `npm run check:docs` also verifies that the versions agree and that the key installation boundaries hold. CI runs functional/packaging regressions and installer tests on three operating systems, with the Windows entry point also running PowerShell 5.1/7; after passing, tagging publishes the tgz, the stable alias, and SHA256. The marketplace index follows official releases and is published from the `market-index` branch of `boudywho/dsh-purge-en` at <https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json>; stable packages are listed in the [fork's latest release](https://github.com/boudywho/dsh-purge-en/releases/latest). Real-host acceptance and simulated tests are reported separately; unknown platforms are not written up as verified.

## Windows Package Swap State and Offline Recovery (issue #10)

1.6.26 no longer swaps packages by exiting the background on a timer or killing the desktop shell. After the user clicks "Apply", the helper waits for all DSH processes on the same install path to exit, saves a single backup of the original archive, verifies the SHA256, and then stops; the user reopens it themselves. Other running installations are unaffected. An official replacement archive during the wait reports an error and keeps the new archive — apply again for the new version.

Diagnostics live in `resources/app.asar.purge-handoff.json` and `.json.log`. `starting` is not ready, `waiting_for_quit` is not complete, and the on-disk patch count is not what the current process has loaded. When the helper has not confirmed readiness, ends early, or times out, the host keeps running. Do not announce a fix by merely deleting the pending marker, and do not disable antivirus software, adjust permissions globally, or modify the host crash prompt to mask the error.

Startup errors are also in `.json.broker.log`, `.json.launch.log`, `.json.launch.log.error`. On real machines we found that Electron's detached PowerShell exits 0 without running the script, so a short broker is used to launch the standalone helper. A successful broker does not mean a successful handshake; the status file is authoritative. Maintenance regression must supply real Electron and verify that the helper is still alive after the launching process exits, until the archive swap completes.

When the helper never completes: keep the logs first, fully exit DSH from the system tray, and confirm in Task Manager that there are no processes for **that install path**. Only when this "Apply" already succeeded and `resources/app/package.json` plus the host files are intact, rename `resources/app.asar` in a standalone PowerShell **to preserve it** as a new timestamped `.bak`, then open DSH manually. This bypasses the dead handoff process, it does not rewrite patches. If the file is still in use / permissions are insufficient, keep the original and stop; do not delete app.asar or kill every Electron process. This step must not be applied to a new archive that an official update just replaced.

Returning to the original host: after a full exit, check the `backup` and `archive_sha256` recorded in the status file, verify that original archive backup with `Get-FileHash -Algorithm SHA256`, and confirm it does not cross official versions. Keep the current unpacked directory and the existing archive, then copy the original backup back to `resources/app.asar` and open manually. This process does not restore the profile and does not overwrite the current prompts, rules, or other plugin settings. Plugin version rollback still uses `rollback <id>` above; do not confuse the two kinds of rollback.

## Native Settings Interface and #42 Migration (issue #9)

On the native `describe` / `replace` host, the new version only adds settings update events and does not create a mixed API. An exact old-version legacy shim that was injected is removed on the next "Apply" and takes effect after the user manually quits and reopens. The user's entry Config and settings.yaml/imported/legacy documents are all preserved; this fix does not silently merge historical data written to the wrong store. If other plugins previously wrote data into the old document, back up first and let the user migrate selectively. For shims rewritten by an unknown third party, applying stops and the original files, backups, and diagnostics are kept.

## Missing pnpm Path After Unpacking

Found after the 1.6.9 prerelease: on Windows a relative junction points to the wrong place depending on the startup directory. 1.6.26 uses absolute targets and repairs the current instance's links before installing, renaming the old wrong links to keep them. If the old updater already reported pnpm.mjs missing, use the standalone install entry point to pin 1.6.26; do not delete the contents of the app/runtime directory or manually clear lockfiles. Keep the original archive when the runtime is unavailable before the package swap.

## Duplicate Command Names, Interface 404s, and Yellow Self-check Items (1.6.26)

The author of #12 has corrected the initial guess: the measured interruption point is the duplicate `/rewind` name, not an inactive context. The new version keeps the command's original owner and continues to provide Purge functionality through a fallback command. No need to uninstall other plugins or add process-level polling.

#15 confused the file's raw value with the effective value. The new version separates `inferred`, `unknown`, and `broken`; panel question marks show evidence and scope. The CLI does not evaluate configuration expressions and does not guess the current instance by scanning other installations. See AGENTS §16; do not modify user permissions automatically.
## Preset Migration and Rollback (1.6.26)

`tool-subagent: toolFilter is no longer supported` is a preset activation compatibility issue; permission self-checks or "the YAML parses" must not be used in place of acceptance. The new version converts expressible legacy spawn deny policies into native child presets before registration, leaving the original user files untouched. Backups are in `$DSH_HOME/dsh-purge-community/preset-migrations/`, each with a SHA256 manifest; stop when backup permission is missing or an existing snapshot is corrupt.

Do not use `preset install --force` to overwrite custom files just to clear a red box, and do not simply delete `toolFilter`. Parent session tools are complete, child sessions still exclude the original tools, and depth, persona, and settings are preserved. At this stage only a single spawn deny list is supported; unknown tools/existing agentPreset/allow/multiple policies need separate design and must not be guessed automatically.

Run `test/desktop-presets.mjs` with the real Electron of the current Desktop; it covers reproducing the original error, the real parent/child Agent tool catalogs, repeated loading, uninstall, and backup byte verification. This test creates a blank Agent in an isolated home and sends no model requests. A code rollback undoes the runtime conversion without overwriting user files; reloading the old version will also hit the old-argument error on the new host again. Do not restart the user's application automatically.


## 1.6.26 Permission Recovery and Read-only Diagnostics

The atomic replace in [#20](https://github.com/kingcharleslzy-ai/dsh-purge/issues/20) losing the executable bit is fixed. A CLI backup failure stops writing; the old backup is kept. Rolling back the launcher requires restoring both content and normal rwx permissions — copying text alone is not enough. The backup is a `.dsh-purge.bak` in the same directory; if the backup came from a version with broken permissions, it must not be assumed to have the correct executable bit. Do not chmod the whole application recursively, and do not apply host patches or restart the application just to repair the launcher.

[#19](https://github.com/kingcharleslzy-ai/dsh-purge/issues/19) remains under investigation. Use `purge-community host-status` or the status interface's `host_layout` to check the disk layout and the current service entry point separately. An app.asar existing on disk is not enough to prove the current service loaded from the archive; the archive having been moved away is not enough to prove the old process has reloaded. The Web/CLI path differs from the Desktop path, so keep and compare evidence for the specific instance; do not simply move the archive away, overwrite old backups, or restart repeatedly to "clear the red".

This change only adjusts generic file operations, CLI error reporting, and read-only diagnostics; host patches, the package-swap helper, prompts, and permission policies are unchanged. Full verification is in [1.6.26](../release-notes.md#1626).

## 1.6.29: Rollback and Networking

Panel rollback installs from the archive and verifies that a new process loads it; on failure it restores the dependency graph from before this round. The update proxy applies only to plugin requests and does not modify the system; the token is sent only to the GitHub API. Environment variables must be inherited by the actual host process. A link broken by an old version can be recovered with a verified new release package through the standalone entry point; do not delete user settings or the global cache. Limitations and the measured method are in [Maintenance Notes](maintenance-issues-34-35.md).

## 1.6.39: Slow-network Updates and Audit Ownership

The archive budget uses `PURGE_DOWNLOAD_TIMEOUT_MS` (default 180000, range 30000–900000); the optional `PURGE_GH_MIRROR` transports only the community TGZ, and stops when the official digest is unavailable. A container root home requires an explicit service UID/GID; do not widen permissions or change the global proxy. Full steps, variables, and test boundaries are in [Maintenance Notes](maintenance-issues-44-47.md). No automatic restart.

Standalone installer downloads and network troubleshooting are in the [#52 Maintenance Notes](maintenance-issue-52.md); do not misdiagnose a network failure as a broken install or ask the user to clear their configuration.

## 1.6.41: Verifying Update State

Check the running version and the current profile's on-disk version separately; an old pendingVersion does not represent the current installation. Unknown versions or read failures keep warning, and an install failure is not masked by a successful check. When an old version is already stuck, install the new version manually first and have the user quit and reopen once; do not delete settings, change update toggles, or restart automatically. See [State Migration and Test Notes](maintenance-update-state.md).

## Update-channel Networking and Windows Credential Protection (1.6.67 / #122)

Proxy probing, network transport, HTTP authentication/rate limiting, and credential file permissions are reported separately. Transient errors get only limited retries and must not hide certificate, source, or digest verification errors. On Windows the ACL is migrated the first time old credentials are read; the staging directory and file are protected before writing, and a failed atomic replace keeps the old file. Do not disable protection, widen ordinary-user permissions, or modify the global proxy. The test method and the environment the reporter has yet to confirm are in [Detailed Notes](update-channel-122.md).

## 1.6.75 Install Layout, Mirrors, and Marketplace

1.6.75 was approved for release after the maintainer learned of the Windows real-machine limitation. Fix scope, real runtime evidence, and the Windows Defender block are in the [#130/#132/#137 acceptance record](update-layout-130-132-137.md). Passing component tests or a pnpm version query must not substitute for a complete Windows install, migration, and rollback pass. Do not restart automatically, clear caches, or modify protection.

### Compatibility behavior when a request omits the tool list

By default, tool calls returned by an older host that does not declare a tool list are kept. Only once you have confirmed that the adapter in use treats an omitted list as "no tools" should you set the boolean `"strictOmittedTools": true` in `$DSH_HOME/dsh-purge/continue-retry.json`, keeping the other settings in that file. It takes effect the next time the plugin loads. The option only affects requests that carry a session ID. When neither the request nor the request headers provide a tool list, the plugin filters the tool-call blocks and keeps the body text and usage. When only an empty reply remains it reports `EMPTY_RESPONSE`. An explicit empty list always means no tools, and a non-empty list always allows tool calls.
