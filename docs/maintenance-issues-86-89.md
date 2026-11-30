# #86 / #87 Fixes and #89 Reproduction Boundaries

## Scope of 1.6.60

- #86: in the target-file-missing branch, 1.6.58–1.6.59 referenced an undeclared `detail`, which interrupted apply. Only that invalid write is removed; the existing missing_file / na / partial diagnostics and the patch content are unchanged, and a missing file is not counted as success.
- #87 / PR #88: fix the maintenance lock left behind by an abnormal process exit, and protect concurrent maintenance, old-version long tasks, and install/rollback failure recovery.
- #89: this release only provides an isolated Windows hands-on test and diagnostic record; **the package-swap helper's startup mechanism is not modified, and no fix for #89 is claimed**.

## Locks and Recovery

`maintenance.guard/` is the mutex directory shared by new-version writers and reclaimers. The owner file is written completely inside a unique temporary directory first, then the non-empty directory is published atomically. Reclaim deletes only the unique file of an owner confirmed to have finished, then uses a non-recursive rmdir; even if another process has already taken a new lock, its new owner file is not deleted and its directory is not moved away.

`maintenance.lock` is still maintained to block old-version maintainers, compatible with bare PID, pid:nonce, and host:pid:nonce legacy records. New records contain the hostname, PID, creation time, and a unique token. Reclaim happens only when the same-machine PID has disappeared, or when the system process start time is definitively later than the lock creation time. **A lock is not deleted on the basis of "more than 30 minutes" or "the heartbeat stopped updating"**; old-version long tasks never had a heartbeat to begin with. Read failures, cross-machine records, invalid PID/content, and inability to obtain process information all preserve the scene and report. PID-reuse detection needs the real process start time, not just the process name.

The manual cleanup entry points in the CLI and the panel also take the same maintenance lock, so they do not clean up a backup object that is being created.

Ownership is re-confirmed after each async step of install/rollback, before writing the manifest and configuration, and before cleanup and failure recovery. On a lost lock or a failed lock read, subsequent commits stop, and an old checkpoint is not automatically restored over the new writer's files; the recovery directory is kept. An external installer that has already started cannot be withdrawn by a single JavaScript check, so a normally live process is never preempted by an automatic lock takeover.

Users are advised not to delete locks by hand. If ownership is unknown, first confirm the corresponding process, the lock time, the operation record, and whether the profile is shared; collect only redacted evidence, and do not ask for prompts, the whole profile, or credentials.

## Windows #89

On a 4090, using a temporary Electron runtime, a temporary holder process, and a fake archive, without starting, stopping, or modifying the official DSH:

1. A normal Electron launcher exits: the existing helper keeps running, the test archive is successfully moved after the holder exits, and the backup content matches.
2. `scripts/check-windows-job-handoff.ps1`: put the isolated Electron into a Job Object with `JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE` explicitly set, and confirm the helper also belongs to that Job; after closing the test Job the helper is terminated, the state is still waiting_for_quit, and the test archive is left untouched. The failure symptom from the report has been recreated.

This proves that one specific process-lifetime mechanism can cause the symptom; **it does not prove the reporter's DSH is necessarily managed by the same Job**. The startup method (normal desktop/manager/task agent), the full exit method, and the helper's parent process and Job membership before exit still need to be confirmed. Do not assert that Windows automatically terminates all descendants merely because of a parent-child relationship.

The script accepts only an isolated Electron under TEMP, and terminates only the test processes it created itself. It must not be run against the official DSH and is not used to repair the package swap automatically. It fails and preserves evidence when the reproduction is not achieved.

## Acceptance

Lock tests include real child-process crashes, real multi-process mutual exclusion, and controlled interleaving, PID reuse, legacy formats, cross-machine/unknown locks, disk write failures, and failed lock reads. Install/rollback lost-lock tests use an isolated profile and a constructed installer failure; full CLI/pnpm install, migration, and rollback are run separately in an isolated copy by `scripts/check-install-lifecycle-runtime.mjs`. The two are not conflated into full desktop UI acceptance, nor do they test model reply quality.


### Follow-up Job Object Control Test

The reporter supplied measured values for `0x2000` (terminate member processes when the last Job handle closes). Under the same conditions, Windows 11 non-admin PowerShell 5.1 and the real Electron runtime reproduce the 1.6.59 helper being terminated. The revised launcher checks Job membership first, and inside the Job submits a one-shot helper through local WMI. If system policy refuses creation, the error and the broker log are kept. The helper still swaps packages on the conditions of the original package hash, the operation token, and exit of the host on the same path.

A real archive control is done in TEMP with Electron's bundled default_app.asar. `-ExpectLegacyFailure` verifies that the old helper disappears along with the Job and the original archive stays intact; the default verifies that the new helper survives, waits for a separate test host to exit, completes the package swap, and restores the same SHA256 from the backup. This test does not start the official desktop window. Upgrade and rollback of the Windows release package on a full plugin install must be accepted separately.
