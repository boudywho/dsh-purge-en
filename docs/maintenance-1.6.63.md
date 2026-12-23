# 1.6.63 Maintenance Record: Upstream 1.1.78–1.1.83 Comparison

Trade-offs after reading each commit and release note:

| Upstream item | Decision |
|---|---|
| #188 drifted determination (generic part) | **Adopted**: `filePatchOutcome` gains `drifted`; `ensureHostClean` no longer filters `pattern_not_found`; panel/self-check synced |
| #188's expect hit-count contract | Not adopted for now: the change surface covers all 82 patterns and needs a separate verification round |
| #174 DSH NEXT identification | Not adopted: third-party shells need an independent host family (this repo's #98 / PR #102) |
| #180 / #185 allowBuilds, pnpm 11/12 | Not adopted: this fork does not write `pnpm-workspace.yaml` and goes through `dsh plugin add` |
| #191 empty `[]` cordis.patch.yml | Not adopted: this fork does not auto-append insert lines |
| #108 selectedDefault cleanup | Not adopted: no redteam preset, the user's default choice is not changed |
| #170 zip directory entries | Already present (`endsWith("/")` creates the directory) |
| Subagents reading presets from the parent session | Not adopted: the #53 contract is "a child agent judges by its own actual preset", already locked by tests |
| Public-network gating / range restrictions | Not taken at all |

## Determination Details

- Self-marked patches: `replacements[].pattern` contains `[dsh-purge]`, meaning the pattern is a trace the plugin itself wrote; not found = never added, so it stays `skipped`.
- `silentWhenMissing`: patches that explicitly declare "missing is correct" (currently only #76, the user preset identity line), to avoid reporting a clean preset as drift.
- Real-machine 0.2.1-rc.5 result: 74 applied / 6 na (third party not installed) / 2 skipped, `diagnose` zero drift.
