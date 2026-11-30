# Update checks and automatic installation

The maintenance area has two independent switches: `autoCheck` (default true) and `autoInstall` (default false; when the old `autoUpdateOnStart=true` is present, that preference is kept). Checks start after a 30-second delay, the interval `intervalHours` is an integer from 1 to 168 hours, default 6.

Turning checks off pauses installation but does not clear the installation preference; neither switch is related to `autoApplyOnStart`. Settings live in `$DSH_HOME/dsh-purge/update-preferences.json`; reading default values does not write a migration file. The existing profile, prompts, other plugin configuration and channel lock stay unchanged.

Automatic installation only applies to unlocked official community releases and reuses the existing SHA256 verification, backup and install-failure recovery. The switches are read again after the network check returns; if they were turned off or the plugin was uninstalled by then, no installation starts. An installation that has already started is not forcibly terminated; its result is persisted once it finishes.

`update-status.json` records the check time, errors, available versions and the version pending a restart. If the check fails or only a stale cache can be read, `hasUpdate` is `null` and `availableVersion` keeps the last confirmed value; the reason for this check is recorded in `error`. If the official GitHub latest-release metadata is still readable, the notice shows that version number separately; that information cannot confirm an installation package. After a successful install the flow waits for the user to restart manually and suspends the next automatic install; the pending-restart flag is cleared once the new process loads the corresponding version. The update flow performs no restart and no client refresh; the panel explicitly asks for a manual restart.

Unknown fields, invalid intervals or a corrupted preferences file raise an error instead of silently restoring defaults and installing. A failed check is still retried in the next cycle, but it does not pretend the install is up to date. When a version is locked, the pin is never crossed automatically.

Verification covers lifecycle cancellation, request deduplication, turning the switches off, partial updates, and retention of error information and settings. Real release-package install/rollback reuses the existing maintenance tests; automatic installation was not tested inside a DSH instance the user was actively working in.
