# #79 / #77: runtime link migration and error details

## The reproduced failure

When an old version created `app/runtime → ../runtime` in the flat directory and the host layout later changed to `runtime/<process.arch>/primary-runtime/...`, the old link still survived but could not satisfy the CLI's flat load path. 1.6.51 returns `runtime_conflict` for this; the earlier flat layout detection returned `missing_runtime`. This is a failure path that was rebuilt and verified — it does not mean the reporter's system and directory layout have been confirmed.

The backend's failed-apply response carries `cli_repair`, and the old frontend kept only the overall error string; the specific reason, launcher read/write errors, and recovery state were dropped. 1.6.54 shows these allowlisted fields while still keeping the HTTP error and the original failure state, and does not expand the full config/prompts. A response that is HTTP 200 but did not fully apply also uses the same detailed error format.

## Migration and recovery boundaries

- Only old links of the same installation's outer runtime are migrated; the current process architecture directory and the pnpm loader must actually exist and resolve inside that runtime.
- The old link is first renamed to a unique `.dshpurge-link-*.bak`, then the new link is created. Windows uses an absolute Junction, macOS uses a relative symlink.
- If creation/verification fails, any possible new link is preserved separately and the old link is restored; a failed restore explicitly returns `rollback_failed` and the backup location. Links and any target files are never deleted recursively.
- Real directories, live links to other targets, external architecture/loaders, unknown architectures, permissions, and read failures are not resolved by overwriting or skipping. A target that disappears during the check must not be misread as a corrupt old link.
- A successful backup does not mean a successful migration; a successful migration does not mean the host has reloaded. The plugin does not exit or reopen DSH on its own.

## Reproduction and acceptance

The maintenance script `scripts/check-runtime-migration.mjs` may only use a new temporary CLI copy marked with `.purge-install-test-fixture`; a Mac copy must not contain `.app` or an Info.plist identity. Its arguments are the path to the test copy and the verified release package's unpacked directory. It must be executed with the copy's own Electron under `ELECTRON_RUN_AS_NODE=1`.

The script first uses the old release package's real link function to create the flat link, runs pnpm, and then rebuilds the architecture layout. After verifying that the old version fails, it injects link-creation and restore failures, checks the original link/backup/target contents, and then runs the new migration with real pnpm. Error injection is used only for the failure branches; the filesystem and Electron/pnpm really execute.

Then run `scripts/check-install-lifecycle-runtime.mjs`: a fresh install with the real official CLI/pnpm, migration of the old package, upgrade of the community package and the alias, rollback, and re-upgrade; inject a verification failure after the real package-manager transaction and confirm that the dependency manifest, lock file, settings, and the user's later edits are restored/kept. The install does not start the host service, does not apply host patches, and does not test the model or the preset dropdown.

This is not the same as full desktop UI acceptance: the directory changes were rebuilt by hand, and the host's automatic upgrader was not run; the reporter's specific client, marketplace click, and preset disappearing after restart were not verified. The HTTP error regression uses a real local HTTP service and the real frontend parser, with constructed diagnostic data as the response, and does not call the apply API of a production DSH.

## What to collect from the reporter

No uninstall/reinstall is needed. First check the running plugin version along with the DSH distribution name/version, the operating system, and the architecture; if it still fails after upgrading, provide the reason/code/recovery result from the detailed error, and paths may be redacted. Do not ask for prompts, full config, keys, or environment variables. The preset disappearing after restart remains a separate unconfirmed item, and it should not be attributed to the user simply not clicking "apply" based on the overall error alone.
