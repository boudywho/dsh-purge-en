# 1.6.48: custom body protection and install aliases

## #72: body ownership cannot be guessed from keywords

Old versions treated a body as the plugin default whenever it contained all three template markers, and could even ignore `customized: true`. Saving succeeded, but a later startup sync or apply could replace the custom content with the default.

This version unifies the decision across startup sync, apply, and the default install path:

- Explicitly saved custom content is preserved; keeping the template markers does not change ownership.
- A non-empty body is preserved when there is no state record, when the state is corrupt, or when the origin cannot be confirmed after manual editing.
- The current default still updates as before, as does an old default where `customized: false` and the body fingerprint exactly matches the record.
- When reading the body fails, writing stops and an error is returned; the error is not treated as an empty file.
- "Restore defaults" remains an explicit action and does not change the injection position, the boost section, host patches, or existing toggles.

A body that an old version already overwrote cannot be derived and restored automatically. Look at the copy the user saved or a local backup first, and restore only confirmed text — not the whole config, which would overwrite later changes. Do not ask the user to upload private prompts in a public issue. Old defaults of unknown origin are kept; if the user really wants the new default, they choose to restore defaults explicitly.

## #74: check the dependency name and the package identity separately

`node_modules/dsh-purge-community` is supported, as is the `node_modules/dsh-purge` alias whose actual `package.json.name` is `dsh-purge-community`. Only the profile that is currently and explicitly selected is checked, preferring its enabled bundle; a running process's old version is never used in place of the on-disk version, and no other app or global install is scanned.

A missing package, an identity/version mismatch, an unreadable package, and multiple different enabled copies all still error. Two different copies also stay ambiguous when neither is explicitly selected. The real upstream `dsh-purge` does not masquerade as the community edition. Supporting a custom third dependency name is outside the scope of this automatic migration; the error cannot be made to go away by deleting the dependency or forging a version.

The YAML parser resolves from the verified package's real physical path, which covers pnpm's isolated dependency layout. The backup records both the dependency name and the actual package name; rollback installs under the original dependency name and restores the corresponding bundle and known config references, preserving prompts, other settings, and anything the user added after the backup. Old backup formats remain readable.

Old versions stop automatic installation when `reconciliationError` is present, so you cannot just wait for them to self-upgrade. Upgrade in place with the new standalone installer; no uninstall, lock-file deletion, or state-file wipe is needed. The user schedules the manual restart afterwards; the current process is still the old code. Rolling back to 1.6.47 or earlier also brings back the old body-detection defect — files surviving the rollback does not mean the old version still has the new protection after it reloads.

## Verification approach and boundaries

- `test/prompt-preservation.test.mjs`: save, startup sync, apply, old-default migration, missing/corrupt state, manual editing, explicit restore defaults, read failure.
- `test/installed-package.test.mjs`: standard name/alias, pnpm physical path resolution, multiple copies, missing selected entry, package identity errors, and alias backups.
- `scripts/check-alias-install-runtime.mjs`: uses an explicit Mac CLI-only copy or a non-running Windows test copy with a fresh home, installs both names with the real DSH CLI/pnpm, and exercises automatic upgrade, manual snapshot rollback, re-upgrade, install-failure recovery, rollback-failure recovery, with byte-for-byte verification of user data. On Mac it inherits the system write sandbox and must not write the real app or the user's DSH data.
- CI's `scripts/check-npm-alias-runtime.mjs` reuses the same scenarios on an isolated official npm host and does not use a production profile.

These tests do not launch the desktop app, do not auto-apply host patches, and do not call a model; a passing install is not described as all model behavior having been verified.

## Actual record before release

The isolated copies on Mac and on a Windows 11 4090 both used Electron 44.7.0 / Node 24.21.0 and completed 1.6.47 → 1.6.48 with the official DSH CLI/pnpm; both install names passed upgrade, rollback, re-upgrade, install-failure recovery, rollback-failure recovery, and byte-for-byte body preservation. On Windows the official npm registry hit connection resets and timeouts, and the real install then completed from the existing dependency cache; this does not mean that machine's online download path has recovered, and the proxy was not modified.

Local full regression: 360 items, 348 passed, 12 skipped because they only apply to other platforms, 0 failed; UI, docs, client build consistency, and packaging smoke all passed. The three-platform installer and official npm host tests run separately in the cloud, and the final state is governed by the PR #75 check record.
