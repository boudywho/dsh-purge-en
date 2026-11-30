# Update Integrity and Diagnostic Review (#27–#30)

This change involves only updates, backup rollback, version comparison, and diagnostics. Prompt filtering policies, permission settings, the tool table, and user configuration are not modified, and host patches are not applied, nor is DSH exited or restarted, automatically.

## #28: Per-profile Checks and Retries

The old logic treated any successful install as installed, and checked for updates against the version of the current plugin copy. After two profiles partially succeeded, the failed copy could be missed.

The new logic reads each profile's `node_modules/dsh-purge-community/package.json` one by one. Profiles sharing the same package directory are also handled separately, because the manifest and the links are independent. A missing or unreadable package is shown as awaiting repair, not as up to date.

- `ok` means all targets succeeded; `applied` only means this run actually changed at least one target.
- A partial failure keeps `hasUpdate` and each target's error, does not commit a global version pin, and does not write the auto-update completion guard marker.
- The next automatic check still honors the user's check and install toggles and version locking; only when a version split on disk is confirmed may it override the "waiting for restart" guard to install the failed targets.
- Profiles already at the target version are not reinstalled. Auto-update does not downgrade a newer copy; an explicit user choice of a historical version can still roll back.
- Back up before installing, roll back per target on failure, and verify the actual package version after installing. The release version is never passed off as the running version.
- When a manual switch to a historically locked version partially fails, the failure keeps being shown and that explicit version must be retried; the original pin is not changed on its own initiative nor converted to auto-update.

## #29: Verification of the Old ZIP Channel

The official TGZ channel already had SHA256SUMS verification. What this change adds is the upstream source ZIP path:

1. Resolve the user-selected branch/tag into a full commit SHA via the GitHub API.
2. Read the full Git tree of that commit; truncation, unknown file types, or invalid paths fail immediately.
3. Download only the codeload ZIP for the fixed SHA, and no longer follow a moving branch during the download.
4. Use a size-limited Node unarchiver that produces only regular files/directories and creates no symlinks from the archive.
5. Compute object digests for all files in Git blob format and compare them with that commit's tree; extra files, missing files, and changed content all fail. The install directory is written only after everything passes.
6. Record the commit that was actually verified, instead of checking once more after installation a branch that may have moved.

This proves "the downloaded content matches the commit the GitHub API points to", not a publisher signature or a certification of the upstream code's safety. Its trust root is still GitHub HTTPS/API; when the API is unavailable, rate-limited, or the manifest is incomplete it stays failed and does not degrade to an unverified install. User settings, the original install, and backups are preserved.

## PR #27 Review and Additions

Keep the contributor's diagnostics, version comparison, status stamps, brief-busy retries, and rollback fixes, and add:

- When reading state throws or returns an incomplete record, the result is unknown and must not be shown all green. An explicit `missing_file`/`na` is still distinguished from "no state returned".
- SemVer ignores build metadata; prerelease numeric fields compare as integers and support numbers beyond Number's exact range.
- Rollback preserves the `node_modules` and `.git` that were not part of the backup; if any move-back fails, that rollback is undone and an error reported, rather than leaving only a retired directory while claiming success.
- Regular-file snapshot copies preserve rwx permissions, so the CLI executable bit is not lost after a rollback.
- A half-installed directory left by a failed new install is moved to an isolated location to preserve diagnostic evidence; pre-existing directories are not deleted on the tool's own initiative. The installer error still keeps the snapshot ID.

Boundary: automatic recovery of the whole dependency graph/lockfile after a package manager failure is not a transaction guarantee added here. The existing snapshot rollback capability is retained; a failure path that restores only the manifest must not be called a full dependency-graph rollback.

## #30: Investigation of Ordinary Task Capability

At present "the model got dumber" cannot be confirmed, and there is no evidence supporting "it necessarily interrupts thinking" or "you can only split tasks/disable the plugin".

Isolated observation of ordinary tasks (no model calls, no operation on the user's installation):

| Item | Observation |
| --- | --- |
| Project rules and memory carried as a system section | Removed when the corresponding filtering policy is enabled; retained when the corresponding filtering is off |
| Tool descriptions, skill catalog, ordinary user task fixtures | Retained in both groups |
| Default question wait, explicit 60 seconds | The current code retains 120 seconds and 60 seconds respectively; no longer fixed at 1 second |
| Explicit infinite wait | Still differs from native: currently capped at 300 seconds |
| Interjection | Real method-body regression tests exist; this cannot prove the reporter's installation has applied and loaded the new code |

**Where it is carried matters**: the rule loss above only proves the behavior of a specific system section, and does not mean all workspace rules are lost. DSH rc.2's message-type `agent-instructions` and the system section are different channels. The user's version, policy, actual input, and host load state need to be checked separately.

Follow-up model-level comparisons should pin the DSH/model version, reasoning level, tools, and the ordinary task repository; use a clean native copy and the plugin copy, interleave and repeat at least three times, and record completion rate, constraint following, repeated tool calls, elapsed time, and tokens. Disabling only the plugin is not a clean baseline, because host disk modifications may still be present.

Required from the reporter: the DSH and plugin versions, one ordinary task that can be shared publicly, the expected result versus the actual error, and whether the update was manually applied and reopened. Do not ask for private prompts, full configuration, tokens, or the entire chat log. Stay in investigation status until a reproducible sample is obtained, and do not promise that this maintenance fix will improve model output quality.
