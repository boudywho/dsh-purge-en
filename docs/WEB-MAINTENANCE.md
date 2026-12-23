# Web / Headless Maintenance Targeting (issue #3)

This fix is limited to instance identification for the maintenance UI, the CLI and the read-only self-check; it does not change permission choices, the patch table, prompts, or the existing cleanup policy.

## Backup List and Operation Results

- The list is read when entering or re-mounting the maintenance panel; it can also be refreshed manually.
- Loading, read failure and no backups yet are shown separately; a failure is not disguised as an empty list.
- No rollback target is selected automatically; if the selected backup no longer exists, the selection is cleared.
- After an update, rollback or backup failure, only the list is re-read; write operations are not retried automatically. Recovery snapshots already produced by a failed operation are also visible.
- HTTP 200 does not mean the operation succeeded: `ok:false` in the JSON, error arrays and partial success all show their real result.
- A successful update shows the version and a restart hint; what needs restarting is the server-side DSH process — refreshing the browser alone does not reload the backend. The plugin does not stop or restart the service on the user's behalf.

## Current Profile

Maintenance, backup and permission self-check share a resolver, which uses information in this order:

1. The profile explicitly specified by the caller / `PURGE_PROFILE_DIR`.
2. The current `DSH_HOME/profiles/<name>` directory from the host's startup arguments.
3. `--profile <name>` or `--profile=<name>`.
4. `DSH_PROFILE`.
5. The only initialized profile (the directory has a package.json).

With multiple profiles and no clear hint, it errors out directly instead of defaulting to desktop. If an explicitly specified directory does not exist, or the startup arguments conflict with DSH_HOME, it does not silently switch to another directory either.

For example, when the service actually uses the web profile, set `DSH_PROFILE=web` in **that service's startup environment**; for a custom directory use `PURGE_PROFILE_DIR`. These variables only describe the current target; they do not set sandbox or approval permissions.

## Install CLI

An explicit `PURGE_DSH_CLI` still takes precedence, and may point at the executable launcher the current service uses or at the npm CLI's `.js/.mjs/.cjs` file.

When not specified, the installer only locates within the current startup path/target host: an npm deployment reads the `bin.dsh` declared in the `@deepseek-ai/dsh` package.json; Desktop uses that instance's own Resources. It does not guess a CLI from PATH, from another global npm install, or from another desktop app.

The subprocess uses the current service's Node to run the JS CLI, and passes the current `DSH_HOME` and the selected profile. When running `purge-community` standalone, if the target cannot be determined from the startup information, set `DSH_BASE` or `PURGE_DSH_CLI` explicitly; do not let it guess another installation.

## Web and Desktop Coexistence

The read-only self-check's "host run mode" refers to the host path currently being checked:

- Web: checking a desktop app.asar is "not applicable"; the app count and total are both 0 and do not count as a layout failure.
- Desktop: only that target's own app.asar is checked; other desktop installs are not scanned.
- Target ambiguous or unreadable: report that it cannot be determined; do not treat it as success.

Permission items still read only the actual profile. Permissions the user deliberately chose that require approval keep the original configuration and the real status; they are not adjusted automatically just to make the self-check all green.

## Verification Scope

Regression covers React panel mount/re-entry, business failures, partial updates, snapshots after failure, current/conflicting profiles, npm CLI subprocess arguments, Web/Desktop coexistence and unknown states.

CLI execution tests use a controllable npm CLI test entry in a temporary directory; it was not installed into the user's DSH, and no claim is made that a real Linux web service or all patches passed end-to-end acceptance.
