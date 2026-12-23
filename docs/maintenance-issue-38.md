# #38: Diagnostic State of the Default Preset

## Root Cause

The tightened counting in 1.6.30 was meant to avoid showing success when required files are missing, but it missed the actual state of the bundled default preset. When #76 has no matching target, the core status is still `skipped`; the old counting ignored optional items, while the new counting judged it `broken`.

## Fix Boundaries

No broad `settleWhenAbsent` is added to #76, and core's check or write logic is not changed. Only the `skipped` handling for #76 is refined inside selfCheck: read `.agent-presets/unrestricted/agent.cordis.yml` under an explicit DSH_HOME and check the literal prefix of the single persona through the YAML AST. Do not execute `!!js`, do not resolve aliases, and do not read from another home.

- The body does not contain the target line: `not_needed`, excluded from the self-check required denominator only, with the explanation kept.
- The body still contains the target line but the current anchor does not match: stays `skipped/broken`.
- Unreadable, malformed structure, dynamic or inherited configuration: `unknown`, no claim of completion, and no suggestion to clear it by repeatedly applying or by changing permissions.
- `pending`/`applied`/`na` and other patch states are unchanged. Do not generalize this so that every `optional`/`skipped` counts as success.

So the raw state from core `status`/`diagnose` and from `selfcheck` may differ; `selfcheck` has additional read-only static evidence, and `not_needed` is not a successful application.

## Tests and Maintenance

`node --test test/selfcheck.test.mjs` covers the real default preset, the actual `patchStatus`, the selfCheck summary and exception boundaries. Both the source tree and the release package are tested. Install paths and the backup/rollback implementation are unchanged, and this version has no user configuration migration; rolling back to an older version restores the old false report, but does not require restoring or overwriting the user's preset files.

On real hardware: macOS 207/212 passed with 5 platform skips; Windows 209/212 passed with 3 platform skips (real TLS and Electron handoff both ran). Electron 44.7.0 and the release-package smoke test passed on both. The test script's ASAR file must be deleted after the Electron test subprocess exits, and Windows' npm.cmd is launched through a fixed command; neither modifies the actual installer or host. Three-platform CI adds a packaging check as a follow-up release gate.
