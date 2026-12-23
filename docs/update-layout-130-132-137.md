# #130 / #132 / #137: install location, mirrors and market acceptance

2026-11-05, 1.6.75. **The maintainer is aware that full transactional acceptance on Windows is blocked by Defender interception and explicitly approved this release; this limitation is still unresolved.**

## Scope of the fixes

- #130: bounded reading of the same app's old Desktop CLI and of the new `@deepseek-ai/dsh` manifest bin; it reuses the new shell's Node wrapper, the bundled pnpm and the lock-recovery runner. Missing or out-of-bounds cases raise an error instead of scanning the workspace, the profile or the user directory to choose another installation. The installer distinguishes the old desktop default profile from the new web default profile and keeps custom profiles.
- The version inside the archive is read-only diagnostic evidence, not a writable path. Not-unpacked, missing-component and mixed-version cases are reported separately. An already corrupted app directory is not replaced with healthy files from the archive.
- #132: the mirror setting is persisted and used uniformly for the check metadata and for downloads. The mirror and its redirect chain never receive the token. Installation insists on this repository's official release URL, the official digest, SHA256 and package-identity verification; an unreachable official digest still raises an error.
- #137: the index reads the compatibility range release by release. Older releases without a declaration keep the old range; user compatibility exemptions are not modified.

Host patch definitions, prompt content and user permissions were not modified. Model bypass capability was neither tested nor claimed. No production DSH settings, proxy or processes were touched.

## Verification

- Default Node regression: 553 items, 532 passed, 21 conditionally skipped, 0 failed.
- Panel tests: 29 passed; the community bundle, format, version and release-package import checks passed.
- Mac CLI-only isolated Electron: real first install through the CLI/pnpm, upgrade from 1.6.74, migration of old dependency aliases, backup, rollback, re-upgrade and install/rollback failure recovery all passed. User content added after the checked backup is still preserved. The OS sandbox forbids writing to the production app, the user's DSH home and the log directory.
- Windows original installer package: DSH Desktop 0.13.2 / core 0.2.2-alpha.2, extracted from the installer without installing or launching the GUI. The SHA512 matches the release metadata and Authenticode is Valid. In real Electron, CLI location, archive version diagnostics, web profile initialization and the packaged pnpm/runner `--version` passed.
- Windows isolated Electron: 43 component/real-TLS tests passed; Mac isolated Electron: the 24 tests covering location/mirror/real TLS passed.
- The full Windows Node regression passed (platform-conditional items skipped as declared) and the PowerShell 5.1 wrapper component tests passed; neither of those replaces a real installation.
- On Windows the **full installation failed**, so final acceptance of upgrade and rollback has not passed, and the item above cannot stand in for it.
- Mac public-mirror measurement: the release list was queried through the explicit `https://gh-proxy.org/` and the existing 1.6.74 downloaded, and the independent official digest and package verification passed. The test carried no token. Mirror availability is only an observation from this run, not a service guarantee.
- `evaluatePluginCompatibility` on the real DSH 0.2.2-rc.1: the generated 1.6.74 index accepts rc.1 and still rejects 0.3.0; the 66 historical release records are handled one by one.

The install checks above did not start a model, call apply, start a host service or click the GUI market; the dependency cache may have been reused, so this cannot be called a fully cold network install.

## The Windows blocker: keeping the real failure

The first real install found that the package-manager environment the wrapper needs was not being passed through, which was fixed. Afterwards `pnpm add` in the new profile returned `ERR_PNPM_UNKNOWN`, specifically a failure to open a store file. Reading the Defender detection record confirmed that a quarantine happened during the same test:

- Detection name: `Backdoor:PHP/Chopper.E!dha`, ThreatID `2147891541`.
- Preexisting file in the release package: `skills/redteam/unauth-exploit.md`.
- SHA512 of that file: `96bce1192f61f904f9ce13e95e2afd0fd75ddffe4cba022e1de01f61ad592e4f87f949bfe74f06c07afe34215c8e62aa750dce58be5765eda389bfea4a706506`, identical to the pnpm store target.
- The file's SHA512 is exactly the same in the released 1.6.74 and in the candidate package, and it was not modified here. A single earlier success through the cache-reuse path does not prove a fresh installation works or that the problem is gone.
- The failed-install report restored the previous dependencies/manifest and kept a snapshot; this observation is not the same as the full upgrade/rollback matrix passing.

Protection was not turned off, nothing was allow-listed, the file was not deleted, encoded or renamed to evade detection, and no file was submitted to Microsoft. The quarantine logs are kept, and at this point a false positive cannot be asserted. After reviewing the measurements above, the maintainer explicitly required this to be merged and released. The release notes keep this failed real-machine acceptance and do not treat the release approval as a fix or as full acceptance.

## Reproduction entry points

`check-update-layout-runtime.mjs` must run in Electron Node mode marked as an isolated fixture, with the arguments: fixture root, that fixture's CLI, the released baseline TGZ, the candidate TGZ. On Mac the production .app runtime is forbidden and write restrictions are applied. The script performs a real install transaction and does not fake a profile or a consent record.

`test/desktop-cli-130.test.mjs` covers old and new directories, out-of-bounds manifests, unrelated workspaces/home directories, the shared resolver and the pnpm boundary; `test/update-mirror.test.mjs` covers origin rejection, token isolation, redirects, authoritative digest failure and retention of old preferences. Component tests are not a substitute for a real, complete transaction.

REA static evidence `ev_3087f8712b65694554ba319dc8aae1add4d0d7ecbccb294943cd9d7ab8702015` performs syntax analysis on the extracted packaged-pnpm-invocation module; a static result does not prove runtime success. Ordinary source reading of the in-package wrapper/main together with the real child-process tests above confirms the required environment contract.
