# Installation, Upgrade and Troubleshooting

Current version **1.8.23**. For users and for the Agent helping with the installation. Supported installer environments: Linux CLI/Web; macOS Desktop; PowerShell 5.1/7 on Windows 11. The full Windows host patch and UI acceptance are tracked separately from the installer tests; a passing install is not a claim that every feature works.

## Before installing

- Confirm the user's authorization, read the actual DSH version and application path, and open it once to let profile initialization finish.
- The default data directory is `~/.dsh`; the old Desktop CLI defaults to the `desktop` profile; new desktop shells with a standalone `@deepseek-ai/dsh` CLI and CLI/Web default to `web`. Different directories/profiles must be specified explicitly — another instance is never picked automatically.
- Leave running tasks alone; installation does not stop processes or restart automatically. The user reopens the app manually after the task ends.
- No administrator rights or global Node/pnpm are needed; the Desktop entry point uses that app's Electron runtime and CLI. On permission problems, check the path first; blind elevation is not the recommendation.

<a id="android-profile-access"></a>

### dsh-go on-device engine reports EACCES

The phone's on-device engine reads and writes the profile under the identity Android assigned to the app. A `root` shown in a proot terminal may be a simulated identity. Real root on the host Android can write files that only it can read, so the install command succeeds but the app cannot read its own `package.json` on the next launch. Use the in-app plugin manager, or operate from that app's own terminal. When the phone connects to a computer over SSH, the profile to check is the one on the computer.

On `EACCES`, check the profile named in the error from **the app's own terminal**. The following is a read-only check of the default web profile; with another profile, change the trailing `web` to the actual name.

```sh
profile="${DSH_HOME:-$HOME/.dsh}/profiles/web"
ls -ldn "$profile" "$profile/package.json" "$profile/node_modules/.bin" "$profile/.plugin-manager"
if [ -r "$profile/package.json" ]; then
  echo 'package.json is readable under the current identity'
else
  echo 'check the paths above, directory traversal permissions and file ownership'
fi
```

The numeric UID proot prints may also be mapped, so trust what the app identity can actually read. If the error is `rename`, additionally check that the parent directories listed in the error let the app write and traverse. A missing optional directory alone does not prove a permission problem. Keep the original paths and error codes, and avoid recursively changing permissions on the whole app data directory.

<a id="install-addresses"></a>

## The three addresses in the install window

| What you are doing | DSH field | What to enter |
| --- | --- | --- |
| Finding the plugin under "Discover" | Add index source | `https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json` (or `git+https://github.com/boudywho/dsh-purge-en.git?ref=market-index` on DSH 0.3.0+) |
| Installing directly under "Add plugin" | Package name or address | Open the [latest stable release](https://github.com/boudywho/dsh-purge-en/releases/latest) and copy the download link of the versioned `dsh-purge-community-<version>.tgz` from Assets |
| Downloading plugin dependencies (such as `yaml`) | Install source (npm registry) | Usually keep the current value; the public npm registry is `https://registry.npmjs.org/`, and users of a private registry keep their working configuration |

Clicking "Install" on a market card already tells DSH which plugin to install, so the "package name or address" field does not need to be filled in again.

**If the log shows `ERR_PNPM_FETCH_404` and the request path is `github.com/…/yaml`**, pnpm is querying a GitHub repository for an npm dependency. Even when the market card's repository and version are correct, DSH may still reuse the custom source selected the last time in the install window, or the preferred source from the host configuration.

To retry, open "Plugins → Add plugin", paste the TGZ download link from the table above into "package name or address", expand "install source", pick "npm official registry" or a working private npm registry, then submit. If it still fails, keep the host, path and status code of the first failed request for diagnosis, with credentials redacted. If the Git repository or the TGZ itself fails to download, check the network for that specific address.

## After upgrading it shows application: failed and reports a missing module export

When upgrading from an older version to 1.7.27, if the log shows `failed to import` and says either `resolveWithinRoots` or `manualApplyProfileError` is missing, check the install and running states separately. `installed=true` and `enabled=true` in the plugin list only say the package is registered and selected. Even if a new process can import every entry point, the running host may still keep the old modules.

1. Wait for the install command to finish and keep the first error. If the installer reports a download, verification or write failure, resolve that error first.
2. Save tasks before continuing. Fully quit the matching Desktop app or stop that Web instance, then launch once more with the same profile. Refreshing the web page alone does not restart the background service.
3. Check the host log for this launch to confirm there are no repeated import errors and that the Purge panel opens and reads state. There is no need to re-apply, delete the profile or clear dependency directories.
4. If the new process still fails, keep the host version, plugin versions before and after the upgrade, install entry point, and the first import error and file location. Redact personal directories before sharing, and do not submit keys or full configuration.

## Selecting the plugin source directory manually

After downloading the Source code ZIP from GitHub or cloning the repository, enter the directory that contains both the plugin's `package.json` and `package-lock.json`. Run the following two commands there with Node.js and npm, and only select that directory in DSH once both succeed. A downloaded ZIP may unpack into an extra subdirectory of the same name.

```sh
npm ci --omit=dev --ignore-scripts
node --input-type=module -e "await import('./lib/index.js'); console.log('plugin entry loaded successfully')"
```

The source archive does not include runtime dependencies. If the error names a missing `yaml`, check the working directory and npm's exit status first. Keep the original error for any other module or syntax error. Adding a release TGZ through the official CLI lets the package manager resolve dependencies.

## Web upgrade and rollback in a pnpm source workspace

When starting from a workspace, first check the running process's entry point, `DSH_HOME` and profile. The workspace package name should be `@deepseek-ai/dsh`; read the `bin.dsh` declared in its `package.json`. A link resolving to `apps/cli` is a normal layout. Revised releases use that package's entry point for upgrade and rollback.

If an older version shows "unable to locate the CLI of the current DSH instance" in the panel, you can first run the official CLI from **the same workspace** to add a new release package with a verified SHA256 to the current profile. For example, for the rc.2 layout in the report, run `node ./apps/cli/lib/bin.js plugin --profile web add ./dsh-purge-community.tgz` in the workspace root. This assumes the file is a verified local release package and that DSH_HOME in the current terminal matches the running service; for other layouts substitute the actual bin and profile. Wait for the user to reopen the service manually, then accept the panel upgrade and rollback.

## New desktop layout and update mirrors (1.6.75)

On Windows both `DSH Desktop.exe` and the older `DeepSeek Harness.exe` are candidates; the in-package CLI identity still has to be checked. The new layout reads the entry point from `bin` in `@deepseek-ai/dsh/package.json` and reuses `harness-node-entry.mjs`, the bundled pnpm and the lock-restoring launcher of the same installation. Do not install a global pnpm or pick another DSH copy just to get around "pnpm not found". When several candidates exist, specify one explicitly with `-DshExe`. Always specify a custom profile with `-Profile` / `--profile`; if initialization is missing, stop instead of relocating user data to guess a match.

`sealed_host: true` means a host was identified inside `app.asar`; it does not mean a writable unpacked directory exists. Diagnostics no longer treat it as "no host", and no longer hand a virtual archive path to a direct file write. When an existing unpacked directory is damaged, keep reporting what is missing or unreadable.

The plugin's "update channel" can store an optional HTTPS mirror prefix such as `https://gh-proxy.org/`. The mirror covers release queries, raw metadata and package transfer; the GitHub Token is not sent to the mirror, including on redirects initiated by the mirror. Proxy and mirror can be used together and only affect plugin update requests — they do not change system or model proxies. An explicit empty value disables the mirror; configurations that do not declare the field keep honouring `PURGE_GH_MIRROR`.

**A mirror is not a verification source**: installation still obtains the release digest through the official GitHub interface, and reads the official SHA256SUMS for older releases where needed. GitHub may be reached through the existing update proxy. When official verification is unreachable, stop: do not accept a digest the mirror reports about itself, and do not disable TLS or SHA256. The first-install script's download path is separate from the in-plugin update channel, so a plugin that is not installed yet must not be claimed to read its update settings.

## Tell the official entry point apart from the community installer

- **Official DSH route**: the install confirmation dialog in the plugin UI, or `dsh plugin --profile <actual name> add <package source>`. It manages profile dependencies and bundles; third-party markets supply the catalog, but the host performs the install.
- **Purge community installer**: this repository's `scripts/install.sh` / `scripts/install.ps1` and bootstrap. It adds Release download/SHA256, persistent archives, snapshots, old-package migration and failure recovery on top of the official CLI; it is not a DeepSeek official script.
- Either one is fine for a first install; if `dsh-purge` or the split panel is already installed, migrate with the community installer to avoid duplicate entry points. Do not uninstall first, and do not install an npm package under the same name.

Official sources: [CLI and bundles](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/publish.md), [plugin market](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/guide/plugin-market.md).

## Copyable commands and prerequisites

The [installation section of the README](../README.md#install) gives the macOS, Windows and Linux commands starting from the download, plus the official CLI command for a pinned release TGZ. They do not require cloning this repository. Do not paste repository-relative-path commands to a user who has no source directory.

macOS requires `/Applications/DeepSeek Harness.app` by default. For a custom install location use `DSH_APP` (pointing at the `.app`), for a custom data directory use `DSH_HOME`, and pass the same `--profile=actual name` to both invocations. Windows supports `-DshExe` (full path to the actual exe), `-DshHome`, `-Profile` and `-Version`. If the path is not unique, stop and specify it explicitly; do not guess another copy. The macOS installer reads XML or binary plists through the system `plutil` and requires `CFBundleExecutable` to be a valid file name inside the bundle; a missing, corrupt, out-of-bounds or symlinked value is an error, with no fallback to a guessed executable. A renamed app can be selected explicitly with `DSH_APP`. App identity is based on the DSH host package and CLI files, not on window titles or the mere presence of `app.asar`. This is a layout check, not signature or publisher authentication.

`--dry-run` / `-DryRun` checks the profile, locates the CLI, downloads the release and verifies SHA256; **it does not run pnpm, migrate, roll back or verify a full start**. Drop the flag to install for real. By default the latest stable Release is used; to pin this install, give both invocations the same published version number (shell argument `--version=`, PowerShell argument `-Version`). The entry script and bootstrap still come from this repository's master, so the version argument must not be read as pinning every downloaded script.

After a real install, check the exit code, the reported version, `backup_id`, the target profile's dependencies/bundles and the package entry point; an existing process that keeps running old code is not an install failure. Leave the process alone and check the running version after the user reopens it at a convenient time.

### Linux CLI / Web

Verified on CachyOS x86_64 with DSH 0.2.1-rc.2. Inside the repository, run `sh scripts/install.sh --dry-run`, check the source and SHA256, then drop `--dry-run` to install. By default it uses `node` / `dsh` from PATH and the `web` profile; `DSH_NODE`, `PURGE_DSH_CLI`, `DSH_HOME` and `--profile=name` can be set, and an existing Linux Electron desktop app can be selected explicitly with `DSH_APP`, which switches the default profile to `desktop`.

To install code from this branch that has not been released, pack it first, then use `--archive=/absolute/path/package.tgz --sha256=expected-digest`. Local packages are also checked for package name, version and repository identity; dependency installation still needs network or cache. See the [Linux install entry in the README](../README.md#linux--cli--web) for the complete commands.

When the system npm directory is not writable, the installer keeps the original installation, copies the complete host into the user directory, and only creates or switches `~/.local/bin/dsh` after the plugin migration succeeds. If migration fails, the original entry point is kept; the inactive copy stays available for a retry. If the entry point is modified concurrently, stop instead of overwriting the user's command. Exit the old service and start it with that entry point before applying patches; refreshing the web page does not switch entry points. An existing unrelated launcher is not overwritten, dry run does not copy the host, and `/usr` permissions are not modified. After updating the system DSH, explicitly select the new system CLI and rerun the installer to build a new copy.

## Installer promises and boundaries

1. Download only from this repository's stable GitHub Releases, with restrictions on redirect origin, download size and wait time.
2. SHA256 matches only the downloaded version package; a stable alias listed in the manifest does not have to be downloaded too. Duplicate entries or a checksum mismatch stop the run.
3. A real install checks file paths before unpacking, verifies package name/version/repository, then calls the release package migrator. dry-run ends after SHA256 verification and does not run these installation stages.
4. The migrator takes a snapshot first and stores the package in a persistent directory before handing it to the DSH CLI, so the next resolution does not point at a cleaned-up temp file.
5. Existing prompts, rules and other plugin configuration are not rewritten; Purge's dependency versions and enabled entry points are updated, and the profile lock file is maintained by the DSH package manager.
6. A non-zero exit code is a failure; temporary downloads are cleaned up and persistent snapshots are kept. Nothing is applied automatically and DSH is not restarted.
7. On Windows, after unpacking, it verifies and corrects the desktop CLI's runtime path and removes old junctions verified to point at the same installation. macOS and Linux keep using relative links. Other targets or an incomplete real directory are reported as a conflict. For user copies/launchers when the Linux system host is read-only, see the section above. Do not promise that "the installer never writes to the host directory".
8. SHA256 covers the Release TGZ; the entry script and bootstrap are downloaded over HTTPS from this repository's master and carry no independent signature guarantee.

## Issue #7: mirror missing a version

Log signature: `ERR_PNPM_MINIMUM_RELEASE_AGE_VIOLATION`, with the only failing item being `@dsh-ops/bash-win32-x64@<version>` and the reason stated explicitly as `version not present in registry manifest`.

During the investigation the official npm registry had 0.2.1 while the npmmirror metadata lacked that version. That state changes, so a mirror must not be assumed to be missing the version permanently; the installer checks the official metadata live each time this error occurs.

The recovery scope is narrow: read the effective sources of the current profile; only when that scope or the default source is explicitly `https://registry.npmmirror.com/`, and the official response has a complete package name, version, publish time, SHA512 and tarball origin, add `--config.@dsh-ops:registry=https://registry.npmjs.org/` to this CLI invocation and retry once. Other dependencies keep their original source; `.npmrc` is not written. pnpm still applies its own publish-time, integrity and trust checks, so an official package is not necessarily installable.

Private/unknown sources are not retried elsewhere; genuine "published too recently", integrity and trust errors are not retried elsewhere; if the official query fails or the retry fails, stop instead of continuing to guess.

A market JSON first install runs DSH's package manager first, before the plugin is loaded, so an in-plugin fix cannot help. Choose the official npm registry in the DSH install dialog and retry, or use this version's standalone installer. Swapping in the tarball directly may still fail at the host's dependency verification stage. Do not claim that the official DSH installer has been changed.

`HEAD https://github.com/... UND_ERR_DESTROYED` is a GitHub network problem. Keep full redacted logs to tell the errors apart; switching npm sources does not guarantee the GitHub connection is fixed.

## Startup warning: Cannot find package 'dsh-purge'

Host startup or the panel reports:

```
dsh: warning: 1 entry did not activate
dsh-purge (dsh-purge): failed to import
Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'dsh-purge' imported from <profile>
```

This error means the current profile cannot resolve some entry reference; **the error text alone does not prove duplicate configuration**. If a historical standalone-package example from the archived upstream README was copied over, a hand-written entry pointing at the old package name may be left behind; a missing dependency, a broken link, the wrong profile or a bundle that is not enabled can also cause an import failure.

Diagnose in the following order; do not uninstall and reinstall, and do not bulk-delete by name prefix:

1. Confirm the DSH, home and profile of the failing process, plus the bundles actually enabled. Check that profile's dependencies, the actual package's `package.json` and the link targets. The community package name is `dsh-purge-community`; the historical dependency alias `dsh-purge` is also supported when it actually resolves to the community package, so **never delete it on the strength of the alias alone**.
2. Before changing anything, back up that profile's `cordis.patch.yml`, `package.json` and existing lock file. Keep the full error, entry ID and resolution path for cross-checking, and redact them before sharing logs.
3. Only when the bundle already provides the entry and the profile has manually inserted the same entry, migrate that one duplicate. Merge **all of the original entry's `config` (prompts, unknown fields and explicit false/empty strings included)** into the profile config override with the same ID; when a field conflicts, let the user decide which value to keep first, and do not replace it with a default. If the original entry has entry fields whose meaning cannot be confirmed, keep them and report them instead of discarding them yourself.
4. Once the configuration is known to be preserved, remove only the single insertion confirmed as duplicate. An `insert` container may hold other plugins and must be kept; only remove the container when it becomes empty. Entries such as `dsh-purge-redteam*` are legitimate bundle entries, so **do not delete by prefix**, and do not edit bundle source files inside an installed package.
5. If the entry exists only in the bundle, add a config override with the same `id` in the profile instead of adding another `insert` or `name`. The following is only a structural example; the real migration must use the user's original full configuration and must not copy these example values over it:

```yaml
- id: dsh-purge
  config:
    autoUpdateOnStart: false
```

6. After verifying the final effective entry points, dependency resolution and preserved configuration, let the user choose when to fully quit and reopen DSH; do not restart automatically. If it still fails, use the full exception to tell dependency, link, profile and service faults apart; **do not conclude that another duplicate entry exists and keep deleting**. When in doubt, stop the migration and keep both the backup and the scene.

The installer still refuses to migrate hand-written entries it cannot judge safely, and preserves the configuration; this document does not add logic that deletes configuration automatically. See [maintenance notes](maintenance-issue-53.md) for more detail on merging configuration.

## Failures, backups and rollback

- Record the failing stage, DSH/plugin version, profile, download source and backup_id; hide user names, private addresses and tokens.
- If download/verification failed, migration has not run and no installation change should exist. A failed migration keeps the snapshot; never delete the backup first.
- `purge-community backup` takes an explicit backup; `purge-community rollback <id>` verifies the snapshot and then rolls back plugin code and entry points, keeping the current user content. The original lock file is kept in the snapshot for reference and does not blindly overwrite other plugins' newer dependencies.
- If a failure leaves the plugin unable to start, use `bin/community.js rollback <id>` from a verified release package together with the explicitly named current CLI/home/profile. See the [maintenance docs](MAINTENANCE.md).
- Generic "fix" actions are off limits: deleting every lock file, clearing global caches, turning off minimumReleaseAge/trust/integrity, switching sources globally, restarting automatically or re-applying host patches automatically.

<a id="cli-rollback"></a>
## CLI rollback and locating the command

Rollback restores an existing plugin version from a snapshot; it is not an uninstall. An empty snapshot taken before a first install has no Purge package to restore, and the CLI says so explicitly; it must not be described as "one click back to the uninstalled state". Only upgrade/migration snapshots that contain an existing version can restore the old version.

When the panel is available, prefer a backup under "Purge → Status → Local backups" and confirm the record belongs to this install. When the panel is unavailable, use the following to run the CLI installed in the current profile. `purge-community` is a bin inside the profile and is not guaranteed to be on the global PATH; **do not run `npm install -g` to conjure the command**.

CLI/Web (macOS, Linux; needs Node ≥18 and that instance's `dsh` command; red-team tooling additionally needs ≥22.5):

```sh
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-web}"
export PURGE_DSH_CLI="$(command -v dsh)"
node "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

`status` returns the `backups` array from the maintenance status. After choosing an `id` that actually exists, replace the trailing `status` in the same command with `rollback "actual backup ID"`; never use IDs from examples or other instances. After rollback, verify the version and bundles and keep user configuration added after the rollback; the old process still needs a manual reopen by the user.

macOS Desktop (the example below is for an installation whose executable is still named `DeepSeek Harness`; change `DSH_APP` first for a custom application path, and a renamed executable must use the name verified in that app's plist — do not guess another installation):

```sh
export DSH_APP="${DSH_APP:-/Applications/DeepSeek Harness.app}"
export DSH_HOME="${DSH_HOME:-$HOME/.dsh}"
export DSH_PROFILE="${DSH_PROFILE:-desktop}"
ELECTRON_RUN_AS_NODE=1 "$DSH_APP/Contents/MacOS/DeepSeek Harness" "$DSH_HOME/profiles/$DSH_PROFILE/node_modules/dsh-purge-community/bin/community.js" status
```

After selecting the backup for that instance, replace the trailing `status` with `rollback "actual backup ID"`. This runs the maintenance command in Electron's Node mode and does not open or restart the DSH window. If the original installation is already damaged, download and verify a release package per the README first, unpack it into a recovery directory you keep, then replace the plugin script path above with the `bin/community.js` from it; do not point at another home.

Windows Desktop: determine the exe from the installer's error message or the actual install location; below you only need to fill in the real path on the first line. This uses an explicit process wait, because `$LASTEXITCODE` after `& exe` cannot tell whether a GUI-subsystem program has finished.

```powershell
$DshExe = Read-Host 'Enter the full path to the current DSH exe (no quotes needed)'
if (-not (Test-Path -LiteralPath $DshExe -PathType Leaf)) { throw 'DSH exe does not exist' }
$env:DSH_HOME = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
$env:DSH_PROFILE = if ($env:DSH_PROFILE) { $env:DSH_PROFILE } else { 'desktop' }
$PurgeCli = Join-Path $env:DSH_HOME "profiles\$env:DSH_PROFILE\node_modules\dsh-purge-community\bin\community.js"
if (-not (Test-Path -LiteralPath $PurgeCli)) { throw 'Community CLI not found in the current profile; use a verified recovery package as described' }
$PurgeLog = Join-Path $env:TEMP ('purge-status-' + [guid]::NewGuid().ToString('N'))
$PreviousElectronMode = $env:ELECTRON_RUN_AS_NODE
try {
    $env:ELECTRON_RUN_AS_NODE = '1'
    $p = Start-Process -FilePath $DshExe -ArgumentList @(('"' + $PurgeCli + '"'), 'status') -Wait -PassThru -NoNewWindow -RedirectStandardOutput "$PurgeLog.out" -RedirectStandardError "$PurgeLog.err"
    Get-Content -LiteralPath "$PurgeLog.out", "$PurgeLog.err" -Encoding UTF8
    if ($p.ExitCode -ne 0) { throw "maintenance command failed: $($p.ExitCode)" }
} finally { $env:ELECTRON_RUN_AS_NODE = $PreviousElectronMode }
```

Pick a backup ID from the output; change `'status'` in `-ArgumentList` to `'rollback', 'actual backup ID'` and run the same block. Accept only backup IDs of this instance from the output, never ones copied from an example. When the CLI is damaged, use `bin/community.js` from a verified recovery package, still with the current instance's exe, home and profile. Do not restart on the user's behalf.

## Development acceptance

`node --test test/install-registry.test.mjs test/bootstrap-install.test.mjs` covers normal installs, exact-error retries, private sources, mixed errors, missing official metadata, network failures, SHA256 stable aliases, temp paths and subprocesses. `test/install-windows.ps1` verifies entry arguments, paths, exit status and environment restoration on Windows PowerShell 5.1 and PowerShell 7. CI runs the installer tests on Linux/macOS/Windows. Migration/rollback in a real isolated DSH profile is recorded separately; none of these tests replaces full Windows DSH UI/host patch acceptance.

## Historical real-runtime regression on Windows

The official Desktop is a GUI-subsystem exe, so the PowerShell call operator is not enough to prove the install has finished. The installer waits for the process through Start-Process and reads the real exit code and UTF-8 output before deleting the temp script. CI adds a GUI-subsystem test that reads the bootstrap with a delay, so false success and MODULE_NOT_FOUND cannot come back. Production installs need no .NET compiler; the GUI test program is only compiled by development/CI.

A historical version was verified on real Windows 11 Pro (build 26300) with the validly signed official Desktop 0.2.1-rc.2 runtime, a standalone app copy, DSH_HOME and user-data-dir, covering download verification, install, snapshot, rollback and settings preservation, with the PowerShell 5.1/7 regression passing. That evidence does not mean login, the full UI or every host patch has been accepted. See the [1.6.10 record](releases/1.6.10.md).

1.6.14 fixed the loss of the macOS CLI execute bit and added read-only host-status. For this version's test scope see the [1.6.14 acceptance record](releases/1.6.14.md); do not write the historical Windows desktop acceptance up as a full UI acceptance redone for this version.

## 1.6.29: rollback and network

Panel rollback installs through the archive and verifies that the new process loads, restoring the dependency graph from before this round if it fails. The update proxy only affects plugin requests and does not modify the system; the token is sent only to the GitHub API. Environment variables must be inherited by the actual host process. A broken link from an old version can be recovered with a verified new release package through a standalone entry point; do not delete user settings or global caches. See [maintenance notes](maintenance-issues-34-35.md) for the limits and how they were measured.

## 1.6.39: slow-network updates and audit ownership

The archive budget uses `PURGE_DOWNLOAD_TIMEOUT_MS` (default 180000, range 30000–900000); the optional `PURGE_GH_MIRROR` only transports the community TGZ, and stops when an official digest is unavailable. Container root homes need the service UID/GID stated explicitly; do not widen permissions or change the global proxy. Complete steps, variables and test boundaries are in the [maintenance notes](maintenance-issues-44-47.md). No automatic restart.

## #52: download failures and the fallback channel

The new standalone installer reports `[download] stage=archive host=github.com transport=fetch attempt=1/3 code=…`. At most two fetches and one system curl; origins, certificates and SHA256 are not relaxed because of it. Re-download the entry script first and run dry-run; keeping the failing stage and error code is enough, and do not paste proxy passwords, complete environment variables or signed download URLs. Details in [download diagnostics](maintenance-issue-52.md).

## 1.6.41: verifying update state

Check the running version and the current profile's on-disk version separately; an old pendingVersion does not represent the current installation. Unknown versions or read failures keep warning, and an install failure is not hidden by a success check. When an old version is already stuck, install the new version manually first and let the user quit and reopen once; do not delete settings, change update switches or restart automatically. See [update state and test notes](maintenance-update-state.md).

<a id="isolated-acceptance"></a>
## Isolated acceptance of the install commands (2026-10-23)

PR #78's candidate package adds five real CLI lifecycle acceptance cases: official first install, community bootstrapper first install, original-version migration, community version upgrade and old-alias upgrade; each one also tests rollback, a second upgrade, failure recovery and preservation of later user changes. Execution, candidate package digests and uncovered scope are in the [PR #78 install integrity record](pr78-runtime-integrity.md). These results do not replace market UI, cold-cache download or host feature acceptance, and they do not remove that PR's unresolved target-identification problem.

Maintainers use `scripts/check-install-instructions-runtime.mjs` to verify this document's installation protocol. It requires an explicit test runtime, the official CLI from the same copy, a legacy archive, a verified release archive and a test root directory; the production app is not accepted as the macOS test runtime.

```sh
node scripts/check-install-instructions-runtime.mjs "$TEST_RUNTIME" "$TEST_DSH_CLI" "$LEGACY_TGZ" "$RELEASE_TGZ" "$TEST_FIXTURE_ROOT"
```

This is a **development acceptance command**; the variables must be real paths to test resources, not a user install command. Windows uses a standalone Desktop copy whose root must contain a `.purge-install-test-fixture` marker; the test does not open a desktop window. On macOS, first create a command-line copy with `node scripts/prepare-install-cli-fixture.mjs "/test-source/Contents"` and then use the printed path. The source should be a test host that is already prepared; do not unpack the production app.

macOS does not copy the top-level `Info.plist`, does not create a `.app` path, and does not launch through Finder, `open` or LaunchServices; only the newly created test executable gets a locally developed signature with an independent identity, and the production app or system security policy is not modified. The acceptance script uses the OS sandbox to forbid writes to `/Applications`, the default `.dsh`, and DSH's Application Support and log directories, and every install subprocess inherits that restriction. Do not fall back to running the user's DSH through a "read-only production runtime" option. If the system blocks the test, stop and inspect the test copy; do not remove the production app's quarantine attribute, re-sign the production app or ask the user to reinstall.

This actual acceptance run: macOS / Windows 11, Electron 44.7.0, DSH CLI 0.2.1-rc.2, community version 1.6.47, old package 1.1.71. Both platforms covered official CLI first install, dry-run and real install with the downloaded community installer, old package migration, snapshot listing and rollback, checking package version, bundles and configuration content before and after migration, and verifying that rollback preserves user configuration added after the install. Each scenario used a fresh `DSH_HOME` and a `web` profile the CLI could initialize; this verifies the CLI/runtime shipped with Desktop and the installer path, and **does not mean this round tested desktop login, the market click flow or host patch features**. Real users' Desktop profiles still use `desktop`; do not copy the acceptance profile.

### Application location boundaries (PR #78)

Once verification of an explicitly specified `DSH_APP` / `DSH_EXE` target fails, it stops and does not silently switch to another app. Maintenance code does not traverse mounted volumes, the working directory or the parent directories of arbitrary arguments; provide the real path for custom installations. When auto-discovery is explicitly requested, known default locations and system registrations may still be queried, but multiple valid targets require the user to choose.

Architecture-specific runtimes are chosen by the current process's `process.arch`, never guessed across architectures. The unpacked CLI on Windows uses `resources/runtime` under the same installation, or its architecture subdirectory, directly. Relative links on other platforms point straight at a valid architecture subdirectory. An existing real directory, or a link to another valid directory, is kept; conflicts are reported explicitly and not overwritten automatically. See the [PR #78 acceptance record](pr78-runtime-integrity.md) for the measured scope and reproduction steps.

### Windows in-place upgrades (#413)

**Migrate first, then upgrade DSH.** On an unpacked desktop with an older version of Purge installed, first update to a version that includes [PR #416](https://github.com/kingcharleslzy-ai/dsh-purge/pull/416), click "Apply" once, confirm the status page shows no old junctions or migration errors, then fully exit as instructed. Updating plugin files alone does not guarantee that old junctions are removed. Check this point too before overwriting manually with the official installer.

An old absolute directory junction still points at the new directory after the installer moves the old one. On managed Windows x64, when the official signed installer upgraded from 0.2.2-rc.5 to 0.3.0-rc.1 in place, the group that kept old junctions had an empty new runtime, while both the migrated group and the junction-free group kept 6,200 files and the pnpm entry point. That comparison used the installer's update flags and did not exercise the in-app update UI.

[#280](https://github.com/kingcharleslzy-ai/dsh-purge/issues/280) and [#345](https://github.com/kingcharleslzy-ai/dsh-purge/issues/345) additionally verified 0.2.1-rc.2 → 0.2.2-rc.5. Absolute junctions created by older Purge versions can still cause the new pnpm to appear and then be removed, even when they remain only in timestamped backup directories. Checked directories include `app.dshpurge-prev-<millisecond timestamp>` and `app.dshpurge-failed-<millisecond timestamp>`. Migration removes only old junctions verifiable as pointing at this installation's runtime, and keeps backup directories and other files. After the installer returns, it also checks the Node and pnpm entry points.

If an empty directory has already appeared, on a supported Windows x64 version open "Purge → Status" and confirm the runtime repair, then click "Apply" once it completes. If even the plugin cannot be installed, check the old junctions first, then recover with the official signed installer of the same version and architecture. User caches may still belong to the previous version; do not link them into the installation directory.

**Fully exit and restart DSH before triggering a desktop update (#418).** If the current launch already loaded the old installer handoff module, that process keeps using the old code even after the plugin is hot-updated.

**Also check for junctions inside the runtime before upgrading.** Even without an `app/runtime` junction, `runtime/primary-runtime`, `dependencies/node` or `dependencies/pnpm` under the old installation directory may point at user caches. Before handing off to the official Windows updater, Purge checks the runtime trees inside the installation directory, the unpacked directory and its backups, `app.asar.unpacked`, and `app.dshpurge-next*` staging directories. The latter two kinds of directories are only checked; junctions are not removed automatically. When an internal link, unknown target or read failure is found, it keeps the scene and blocks the handoff. Record the error path and version, confirm the junction target, and never delete recursively or overwrite the installation directly. Running the installer manually does not pass through this check.

When pnpm is missing, the handoff removes old junctions only when every junction to be removed points at a verified empty real directory inside this installation (`resources/runtime` or its current architecture subdirectory). If it fails partway, check the reported remaining paths as instructed, clear lock or permission problems and retry; there is no need to rebuild junctions already removed. This step does not rewrite the CLI or rebuild caches. When no usable update is available, first confirm the old junctions were safely removed, then recover the runtime with the official signed installer for the corresponding version and architecture.

### Floating download URL in an old profile blocks other plugins (#164)

The symptom is that, while installing another plugin, pnpm reports an error against Purge's `releases/latest/download` address. Disabling the plugin on its page only changes the load state; profile dependencies still take part in resolution.

After obtaining a release package that contains this fix and verifying SHA256 as described above, run a migration on the original profile with `bin/community.js migrate <verified local tgz path>` unpacked from that package. Keep the original DSH_HOME and DSH_PROFILE. The migrator replaces the old floating address recognised by this project with the local persistent archive, and plugins that were already disabled stay disabled. A failed migration restores the original manifest; keep the error for diagnosis when one occurs.

### Windows official desktop update handoff (main branch)

After DSH confirms the official desktop update is installed, the community version looks for a handoff helper in the desktop and web profiles, accepting both package names `dsh-purge-community` and `dsh-purge`. A normal single-file update first compares the SHA512, target version and DeepSeek's Authenticode publisher supplied by the official updater, waits for the desktop to exit cleanly, and then runs the installer. The whole process does not automatically rewrite the updated host.

The release TGZ must include `lib/official-installer.exe` built by the Windows build job and the matching SHA256 manifest. The helper uses .NET Framework and Windows PowerShell 5.1 system commands to verify the signature and wait for the installation to finish; it does not load PowerShell script files and does not change the execution policy.

Only an unbuilt Git work tree or source ZIP that still carries the `lib/official-installer.source` marker can fall back to the original script helper when the manifest digest is `null` and the EXE is absent; under `Restricted` mode the handoff may fail. `npm pack` excludes that marker. When releasing by hand, first run `node scripts/build-official-installer.mjs` on Windows, then run `npm pack --ignore-scripts` and `node scripts/smoke.mjs --release` to verify the final TGZ. The smoke used in normal development allows an unbuilt package and cannot replace release verification.

If the manifest or the helper is missing, a digest does not match, or Windows application control blocks execution, the handoff stops. Check the integrity of the release package and the security software record; if needed, check the old junctions per the [in-place upgrade notes](#windows-in-place-upgrades-413), then update with the matching official signed installer or a method the administrator approves.

If the version has not changed after the update, check the last record in `<DSH_HOME>/logs/official-installer/update-*/result.jsonl`. `waiting-for-exit` means the helper is still waiting for the original desktop process to exit, `failed` records the failure reason, `installed` means the installer returned success, and the target EXE's FileVersion also matches. Split-package and elevation-requiring installs are handled directly by the official DSH updater; check the official installer logs.

### Workspace and session permissions

New sessions inherit the host and the permissions the user selected. DSH's file fence, subprocess sandbox and the approval checks around widened permissions are kept by default. Permission override patches selected earlier are still governed by `tuning.extraPatches`.

After upgrading, click "Apply", then quit normally and open DSH manually. Migration uses `.dshpurge.bak` next to the host file as its baseline, replays the old patches and compares against the current content, and only withdraws permission changes that can be shown to belong to the plugin. Other verified patches and the user profile are kept; permission choices already saved in historical sessions are not rewritten. When you hit a truncated backup, a link, or a change you cannot attribute, read the paths and errors in the patch details and keep the files and backups for comparison.

Permission acceptance must check both file tools and command subprocesses. DSH's "workspace write" also allows extra writable directories explicitly designated by the host plus the platform temp directory, so use locations outside those when verifying that boundaries hold.
