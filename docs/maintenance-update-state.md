# Update State Residue and Pending-Restart Decisions (1.6.41)

## Root Cause

The old scheduler cleared the pending-restart record only when `pendingVersion === runningVersion`. Auto-installing 1.6.33 and then upgrading straight to 1.6.40 left 1.6.33 behind permanently; the same stale record also blocked subsequent auto-installs. A successful metadata check once hid an install failure notice while `hasUpdate=false`.

## The Evidence Now

- Running version: fixed when the module first loads; it does not follow package swaps on disk while the process runs.
- Disk version: read from the current profile's logical `node_modules/dsh-purge-community/package.json`; a package in pnpm's old store is not treated as the current install, and no other profile is borrowed.
- The two match: clear the stale `pendingVersion/restartRequired`; keep `lastPendingVersion`, `pendingResolution`, the install time and the failed-target record. Even if a rolled-back lower version is loaded, an outdated waiting state can be released.
- The two differ: show the actual disk version and the running version and keep waiting for a manual restart. Applies to both upgrades and rollbacks. Only a partial multi-profile failure for the same pending version may go through the existing repair-retry path; it will not overwrite another manual rollback.
- Version unknown, wrong package identity, file missing or unreadable: explicitly show a state verification error and pause auto-install. Must not be treated as "recovered" or hide the stale record.
- Install failures and check failures are kept separately; a successful network check, no new version, or a restart itself cannot prove a failed target is fixed. Only a successful install retry clears the install error.

Startup and automatic checks migrate state; the maintenance page GET returns only a view computed by the same rules and does not write settings or install. The auto check/install switches, check interval, prompts, rules, permissions and other plugins are unchanged. Patches are not applied and nothing is restarted automatically.

## Users Already Stuck on Older Versions

An old process cannot obtain the new scheduler by itself. First use the maintenance page to manually install the official 1.6.41 (or the standalone installer); do not flip the update switch repeatedly and do not delete the whole state directory. After installing, the user still has to quit and reopen DSH once. The stale record is automatically verified and handled once the new version loads. On rollback the existing auto-update switch stays unchanged; to stay on an old version long term, use the existing version-pin option.

## Regression Entry Points

- `test/update-status.test.mjs`: cross-version, pending restart, rollback, read failure, install failure and concurrent manual package swaps.
- `test/update-policy.test.mjs` / `test/update-recovery.test.mjs`: independent switches, retries, partial multi-profile failures and failure recovery.
- Panel maintenance tests: running/disk version hints, unknown states, network and install errors shown together; no install or restart is triggered.
- `scripts/verify-rollback-runtime.mjs`: installs the package, rolls back, re-upgrades and injects failure recovery through the real DSH CLI; keeps the loaded module while verifying the pnpm logical install path and the running version.

Acceptance uses only temporary profiles. Do not modify the user's update-preferences.json, prompts or proxy, and do not start/quit the user's DSH, in order to verify.
