# PR #42: Linux Install and Uninstall Boundaries

This change adds a Linux CLI/Web install entry point; it does not change the patch table, prompts, permission choices or user settings, and it does not apply patches or restart the host automatically.

## Review Findings and Fixes

- **Uninstall followed symlinks**: the cleanup list used to run realpath on links again, bypassing the external-directory protection. Links are now deleted at their original path (including dangling links and Windows junctions), without deleting external source, shared dependencies or external profiles. Ordinary plugin directories are only cleaned inside the current DSH home. When restore or unregistration fails, no cleanup is performed.
- **Install failure switched the entry point too early**: creating the user host copy and activating the entry point are now separate. First validate the package, prepare the copy and run the migration; only on migration success is `~/.local/bin/dsh` switched atomically. On failure the original entry point stays as it was; a failed first install leaves no new entry point. A complete but unactivated copy is kept for a retry to reuse, and copies that other processes may be using are not deleted automatically.
- **Concurrent modification**: if the entry point is replaced by the user during migration, stop activating and report an explicit error rather than overwriting the user's command. At that point the plugin migration may already have succeeded while the launch entry point was not switched; check the current entry point and retry, do not treat the error as a full rollback success.
- **Path aliases**: both the tests and user-copy targeting work on real paths, accommodating macOS's `/var` alias and symlinked homes on Linux.

## Verification Scope

`npm test` includes real filesystem link/uninstall tests and success and failure tests of the migration subprocess after extraction, covering the original entry point staying unchanged, no activation on first install, unchanged settings bytes, concurrent entry conflicts, cleanup after copy failure, preservation of unrelated files, plus the existing diagnostics and functional regressions. Linux read-only directory tests must run as a non-root Linux user; Windows validates uninstall boundaries with junctions, and platform skips must not be counted as passes.

The three-platform GitHub installer matrix runs the full test suite and a packaging smoke test; Windows additionally has two PowerShell variants and a real Electron handoff test, and macOS has a real Electron diagnostics test. The Linux shell entry and download wrapper tests include isolated stand-ins and are not equivalent to logging into a real model to complete a task; the `linux-runtime` job separately installs the official `@deepseek-ai/dsh@0.2.1-rc.2`, makes the isolated copy read-only, and actually runs bootstrap, the user-copy CLI, plugin import, backup/rollback and failure recovery. It does not start a model service and is not equivalent to full GUI or model capability acceptance.

During maintenance, do not change the user's global npm registry, proxy, permissions, prompts, or a running service. Preparing the copy does not need sudo; system directories always stay untouched.
