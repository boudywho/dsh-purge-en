# DSH Store: main plugin path and compatibility declaration

This page covers the two metadata issues in [DSH Store #1650](https://github.com/AI-Scarlett/DSH-Store/issues/1650). DSH Store is a third-party market; its static listing rules are not the official DSH plugin specification and are not the same as runtime acceptance.

## The single install target

- Repository: `https://github.com/kingcharleslzy-ai/dsh-purge`
- **Plugin path (optional): `.`**
- manifest: `package.json`
- Package name: `dsh-purge-community`
- Bundle: `cordis.patch.yml`

[Open the application form with the main plugin directory already filled in](https://github.com/AI-Scarlett/DSH-Store/issues/new?template=plugin-submission.yml&repository=https%3A%2F%2Fgithub.com%2Fkingcharleslzy-ai%2Fdsh-purge&plugin-path=.). Before submitting, confirm the path field is still `.`. The form currently suggests "leave the root directory empty", but its `safeRelativeDirectory()` treats an empty value as auto-discovery; a multi-plugin repository therefore hits `SUBMISSION_PACKAGE_AMBIGUOUS`. Only an explicit `.` means the root directory.

`packages/purge-panel` is a retained standalone panel package and is not the main plugin install target here. Do not delete it or strip its features to remove the discovery ambiguity. Do not treat `tree/master` as a reliable root selection either — in the current parser it still falls back to auto-discovery.

## What the compatibility declaration means

`package.json` uses `dsh.compatibility.dsh`, `profiles` and `dshReleases`, which is what the market actually reads; the Node.js range stays at the existing `engines.node >=18`. No `engines.dsh` install blocker is added here, and the plugin's existing host location and runtime behavior are unchanged.

| Full DSH version | Declaration | Basis and limits |
| --- | --- | --- |
| 0.2.1-rc.1 / rc.2 / rc.3 | compatible | Previously supported versions plus isolated-host verification; see the README compatibility table, maintenance records and CI |
| 0.2.1-rc.4 | unknown | No complete evidence for that exact version; it is not inferred from neighbouring versions |
| 0.2.1-rc.5 | compatible | [1.6.62 host source verification](maintenance-1.6.62.md) and [1.6.63 real-machine diagnostics record](maintenance-1.6.63.md); this is the author's host compatibility declaration |
| 0.2.2-alpha.2 | unknown | Verification for that version is not complete; it is not marked compatible just because the version range matches |

The range describes the target host API release line; only the exact-version state is the market's compatibility declaration. `compatible` here does not mean every platform, every install method or every feature passed end-to-end acceptance. No per-version `dshOperations` records were provided for this pinned commit, so the market should keep install/start/uninstall/rollback evidence at unknown and must not carry old records over to a new commit automatically. The Windows Defender detection is a separate install-environment problem that the metadata cannot waive.

## Re-review and boundaries

- This is a metadata correction that reuses the SemVer already on the main branch (currently 1.6.64); it does not replace existing release assets and does not mix an unreleased installer candidate into the market application.
- The market re-pins the full commit of the default branch; select the root directory explicitly when submitting. If the source changes, the same version needs a fresh commit re-review.
- Resolving these two issues does not mean the plugin is listed. Dependencies, permissions, static source and protected host operations are still reviewed under the market's own rules, and a failure should keep its specific reason.
- Do not delete features, hide permissions, fabricate compatibility or tamper with scan results to pass market checks. The main plugin includes host maintenance capabilities and should be disclosed truthfully; whether the market accepts such a plugin is up to its rules and maintainers.

## 2026-10-30 pinned-source pre-check

Using DSH Store's own checker at `66e6c77a316450da08648458e25da3438e278c46`, a read-only pre-check was run against the public correction commit `96e88852ec3532e12a11955088a3c2e1d216364e`:

- Empty path: reproduces `SUBMISSION_PACKAGE_AMBIGUOUS`, with the candidates `.` and `packages/purge-panel`.
- Explicit `.`: only the root `package.json` and `cordis.patch.yml` are read, the panel manifest is no longer read, and the directory ambiguity disappears.
- The market's `inferredCompatibility()` reads the exact-version declarations; rc.4/alpha.2 stay unknown, rc.5 is compatible, and the per-item runtime operation evidence is empty rather than a fabricated passed.
- The full pre-check still stops at the Bundle stage: `SUBMISSION_PATCH_AMBIGUOUS: Unsupported Patch inline sequence requires review`. That is a separate gate; the first two fixes must not be described as an overall pre-check pass.

The existing Bundle contains `inject: [systemPrompt, tools]`, migration entries for the old plugin's `disabled`, and `!!js` path configuration; the market's bounded parser accepts only a narrower syntax and set of operations. Even with quotes added around the string, the remaining syntax/operations still need a separate review. Keep the Bundle as it is: do not delete configuration, do not reduce functionality, and do not tamper with the market checker.
