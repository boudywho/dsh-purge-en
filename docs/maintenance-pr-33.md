# PR #33: Nested Host Targeting and Self-Check Counting

Two layouts are supported: components sit directly under `@deepseek-ai/`, or under `@deepseek-ai/dsh/node_modules/@deepseek-ai/`. The user may specify the outer scope, the `dsh` package directory, or the component root.

## Entry and Components Resolved Separately

- `currentHost()` keeps the historical semantics of the installation instance root; the root the installer uses to find the CLI must not change just to read component versions.
- `normalizeHostBase()` probes only the selected directory and the two fixed sub-paths; it does not scan PATH, global npm, other Desktop installs, or user directories.
- Self-check uses the same component resolution for explicit paths, `DSH_BASE`, `PURGE_DSH_CLI` and the runtime argv.
- The install CLI supports the outer scope, the package directory and that package's nested component root; it checks the package name and bin path and does not search upward arbitrarily.
- A bare CLI with no instance information stays unknown. Specify `DSH_BASE` or `PURGE_DSH_CLI`; results from another installation must not be counted toward the current instance.

## Counting Semantics

Self-check counts raw patch entries; the panel has merged display groups, so the two numbers are not guaranteed to match. Failures must not be hidden just to make the numbers match.

- `applied` / `already`: confirmed complete.
- `na`, `off`: explicitly not applicable or turned off; excluded from the denominator of applicable entries.
- `skipped`: excluded only when `settleWhenAbsent` explicitly says no migration is needed; other skips keep their diagnostics.
- `missing_file`: excluded only when the metadata marks it optional; a missing required target still counts in the denominator and warns, including entries not folded into an existing named layer.
- Unknown states and read failures cannot be converted into success.

All of these determinations only affect diagnostics. The host patch table, prompt policy, tool registration, user permissions and update preferences are unchanged.

## Verification

New regressions first reproduce the CLI targeting failure and required files reported as fully complete on the original PR, then verify the fix. They cover the three path kinds, argv/CLI entry, multiple coexisting installs, wrong paths, constrained probe scope, real self-check counts, and unknown and skipped states.

Windows on real hardware used a new isolated directory and profile, and ran release install, candidate upgrade, backup rollback, re-upgrade, and recovery from a post-install verification failure through the real DSH CLI. Real Electron/Cordis verified plugin entry, commands, tools, prompt sections and route registration and teardown. Isolated tests do not start or restart the user's DSH and do not modify the proxy.

The candidate test package uses the `1.6.30-pr33.1` label and is only for isolated acceptance, not an official release. The official fix ships with 1.6.30, and PR #33 has been merged.


Measured results: macOS full suite 205 items (200 passed, 5 skipped by platform), Windows 11 / Node 22.23.2 full suite 205 items (201 passed, 4 skipped by platform); Electron 44.7.0 passed. A real nested install of official npm `@deepseek-ai/dsh@0.2.1-rc.2` completed install, rollback and failure recovery under all three root directories. The npm build of DSH requires an executable pnpm; the tests only add an isolated tool directory to the test process PATH and do not modify the system PATH.

The reproducible real CLI test entry is `scripts/verify-rollback-runtime.mjs <baseline.tgz> <candidate.tgz>`. First initialize a new empty profile with the target DSH CLI, then provide `PURGE_TEST_HOME` / `PURGE_TEST_PROFILE` and `PURGE_DSH_CLI`. When verifying the nested layout, point `PURGE_TEST_HOST_BASE` at the outer `@deepseek-ai` directory of the isolated npm install and unset `PURGE_DSH_CLI`; the script then runs maintenance via the outer, package-root and component-root paths separately. Do not specify your everyday home/profile.
