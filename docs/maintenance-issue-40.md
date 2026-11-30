# #40: Desktop Archive Entry Point and Disk Diagnostic Target Disagree

## Reproduced Root Cause

The 1.6.31 panel state locates the actual directory via `gatherState → findAiBase`, while self-check
locates it from the current startup script via `currentHost → normalizeHostBase`. When Electron starts
from `Resources/app.asar/dsh/.../dsh-desktop-host/lib/index.js`, the latter yields the root inside the archive.
The patch checker's `isFile` explicitly excludes paths inside `.asar/`, so it reports the required targets
there as `missing_file`, even when the same installation's `Resources/app/dsh/...` already has them.

This is reproduced on a temporary archive of real Electron 44.7.0: for the same test file the actual
directory is `applied` and the archive path is `missing_file`. That proves the code defect exists; it does
not mean the reporter's screenshots alone have confirmed the cause of each of their red items. #40 still needs the DSH version, the startup method, the target paths, and layout details.

## Handling in 1.6.32

- Added a read-only `diagnosticHost`, shared by panel status, self-check, diagnose, and CLI diagnose.
- Only the archive entry point of the already-selected installation is resolved to the actual directory
  under the same Resources: `app` first, then `app.asar.unpacked`. An existing but incomplete/unreadable preferred directory is not switched to a healthier one.
- Explicit actual paths keep the original target; without startup or explicit-instance evidence it returns unknown instead of scanning other installations.
- `currentHost`, install, apply, the patch table, migration, prompts, and permission logic are unchanged.
- Raw patch details and the layered self-check use the same disk target; the panel's merged display-group
  count and the raw item count still differ, #76's read-only preset applicability check is still retained, and the two numbers must not be forced to match.
- Layout problems keep being reported while `app.asar` still exists; missing files, failures, unknowns, and permission mismatches are all not hidden.
  Applied on disk does not prove the current process loaded the change.

## Verification

`npm run test:electron` adds a real ASAR scenario and verifies target consistency through the actual
status/selfcheck/diagnose HTTP handlers registered by Cordis. Neutral diagnostic fixtures are used, and no model is called.
It also checks that genuinely missing items, a sealed archive, and actively configured permission differences still report errors, with temporary prompt/profile bytes unchanged.
`test/instance.test.mjs` covers both physical directory kinds, partial directories, not unpacked, permission denied,
explicit targets, and no-instance-evidence. The existing default preset, unknown/failure priority, and npm nested-directory tests keep running.

CI runs real Electron diagnostics on macOS and Windows; the three platforms continue to run installer and packaging tests.
The real desktop UI, the reporter's macOS 15 install, and the current process's load state are not replaced by these tests.

## Troubleshooting and Rollback Boundaries

First collect the exact DSH version, the install/startup method, and whether DSH was just updated; check status.ai_base,
selfcheck.host, the disk/process fields of host-status, and the error items. Redact usernames and
private directory names before sharing; do not upload prompts, credentials, full configuration, or the whole backup.

Do not change permissions, delete the archive, or re-apply all patches just to clear the red. When the user must fully exit, explain why first,
and do not restart automatically. This fix does not migrate user data; rolling back the plugin package restores the old diagnostic behavior and should not restore old user settings.

Windows CI's full Node suite pins `--test-concurrency=2` to avoid cold-start contention when several test files start
PowerShell at the same time. A 12-second state wait timeout and another
PowerShell case taking about 26 seconds were reproduced on a GitHub runner; the same source passed the full suite on a 4090. Only test concurrency is limited; the test list,
assertions, production helper timeouts, and failure checks are unchanged.

## 1.6.35: Independent Root Cause and Handling After the Reporter's Additions

The reporter has added macOS 15.7.4, the official Desktop 0.2.1-rc.2 nightly, a standalone Homebrew CLI, and on-site disk evidence. The 1.6.32 target split is gone; the remaining archive is still the official original, not a false red. At the time, the macOS HTTP apply did not arrange a wait-for-exit helper the way Windows did, so "prompted to restart" could not guarantee the package swap happened.

macOS apply now arranges a standalone CJS helper that runs from a temporary directory outside the app, uses the real disk fs, and waits for all processes inside the selected `.app/Contents` to exit (excluding the helper itself). The backup uses a same-filesystem exclusive hard link and verifies inode, device, and SHA-256 before the original entry is removed; an existing backup is never overwritten. The archive identity is verified while waiting, and the main entry and known runtime links are re-verified after exit. Missing write permission, lock conflicts, archive updates, or incomplete unpacking all stop and keep the original files, with no automatic privilege escalation.

- `handoff`: `not_scheduled`, `starting/ready/waiting_for_quit/moving`, `complete`, `failed/expired/helper_stopped/unreadable`, and so on. Waiting is capped at 30 minutes; an unknown old lock is not preempted. An old completion record that meets a new archive returns `archive_reappeared`; a vanished backup returns `backup_missing`.
- `disk` and `process` remain independent: a completed package swap does not prove the next run's code has loaded; process/permissions that the standalone CLI does not know stay unknown.
- The Desktop shell path is resolved from the explicit target's Resources, and the terminal itself being Web/Node no longer causes a #83 false missing; when the target file is genuinely missing, another installation is not looked up as a substitute.
- #71's family detection is limited to the current DSH_HOME: local presets, each profile's actual packages, fallback packages, and dependency declarations. `na` only when there is no family; a broken install is still missing, corrupt YAML is still unmatched, and insufficient read or parse dependencies are still unknown. The patch table and existing handling features are unchanged.

### User Actions and Redacted Diagnostics

Upgrade the plugin first; in the desktop panel click "Apply", and once you see "waiting for full exit" press **⌘Q**. The helper does not open DSH automatically. You can check in a terminal using the same, already verified install path:

```sh
PURGE_DSH_CLI='/path/to/install/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js' purge-community host-status --profile desktop
PURGE_DSH_CLI='/path/to/install/Contents/Resources/app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js' purge-community selfcheck --json --profile desktop
```

No extra DSH_SURFACE is needed for shell diagnostics; do not treat the sample path as a real path. A bare CLI with no explicit target continuing to report unknown is the correct boundary. After `handoff.phase=complete`, open manually and retest in the panel. Feedback only needs the plugin/DSH/macOS versions, handoff.phase/detail, disk/process, and the remaining red items; paths may be redacted, and do not send prompts/keys/full configuration.

### Failures and Rollback

1. While it has not completed, the original archive is usually still present. First check phase/detail, whether any process for the same installation remains, the unpacked entry/runtime, and write permission on the current directory; do not just delete the lock/archive or change permissions globally. After the helper reports failed/expired, the user re-applies once the original problem is resolved; an unknown old lock needs manual ownership confirmation.
2. If the next open is abnormal after completion, first have the user fully exit. Check the **same installation** backup path and archive_sha256 in the state record; the original app.asar must be absent, the backup must exist and the hash must match, then restore the backup to app.asar. If a new archive already exists, do not overwrite it; diagnose the version conflict first. The user still opens it manually after the restore.
3. Plugin package rollback uses the existing snapshot flow; it does not write back old prompts, profile, permissions, or gallery data. Host archive recovery and plugin rollback are performed separately.

### New Real-world Verification

`test/macos-handoff.test.mjs` runs a real standalone process and covers waiting for a manual exit, repeated requests, backup, archive updates, broken entry/runtime, timeout, bad records, the old lock, startup failure, and invalidation of old completion records.
`scripts/check-macos-handoff.mjs` uses a standalone **Electron.app 44.7.0** copy to actually start from the ASAR; after applying, the test app quits on its own, confirming the helper survives, the backup hash, and that it did not auto-reopen, then starts a second time explicitly to confirm the entry point is `Resources/app`; the isolated settings hash is unchanged.
This is not the same as verifying the reporter's particular signed, permissioned, nightly build; he still needs to report back following the steps above. The original Windows helper code is unchanged and continues to run Windows Electron and the full install/rollback tests.
