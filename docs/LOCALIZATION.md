# English localization notes

This repository is a **functional English localization** of
[`kingcharleslzy-ai/dsh-purge`](https://github.com/kingcharleslzy-ai/dsh-purge),
which is MIT licensed. Original authorship and copyright notices are retained verbatim
in [LICENSE](../LICENSE), [NOTICE.md](../NOTICE.md) and the per-package licenses.
The current tree is synchronized through upstream release **1.8.23**
(`upstream/master` commit `e32fecb7dc496031530b05731cbeafa45040b0e2`, tag `v1.8.23`),
covering every release since `v1.7.26`
(`a4e6c518c85876791612ec31b4816d25c0ccd6ae`) and the release summaries
`docs/releases/1.8.4.md` through `docs/releases/1.8.23.md`.

## Scope

Translated to English:

- `README.md`, `README.zh-CN.md` (kept as a byte-identical copy because
  `scripts/check-docs.mjs` requires it), `AGENTS.md`, `CONTRIBUTORS.md`, `NOTICE.md`,
  `NATIVE-PANEL.md`, `release-notes.md`, `market/`, `docs/**`, `scripts/**`, `skills/**`,
  `presets/**`, and all `lib/**` and `packages/**` sources. This includes the documents
  and modules upstream added between 1.8.4 and 1.8.23: `docs/preset-isolation.md`,
  `docs/compaction-guard.md`, `docs/refusal-shapes-prototype.md`,
  `packages/purge-panel/src/shared/category-counts.js`, `lib/windows-asar-handoff.cs`
  (ASCII), new panel tests under `packages/purge-panel/test/`,
  `test/fixtures/windows-lifecycle.mjs`, and the per-release summaries
  `docs/releases/1.8.4.md` through `docs/releases/1.8.23.md` (including the new
  `docs/releases/1.8.19.md`–`docs/releases/1.8.23.md`).
- UI strings (panel locale tables, dialogs, tooltips), CLI output, status/error logs,
  comments, prompt text, and skill/runbook prose.
- Generated bundles (`client.js`, `packages/purge-panel/client.js`) are **rebuilt from
  source** with the panel build scripts; they are never hand-edited. The build uses
  esbuild's `charset: "ascii"` so escaped host-language matchers stay ASCII in the
  emitted bundles instead of being re-expanded to literal CJK.
- The default injection body (formerly Chinese) is translated and sealed into
  `lib/asset-table.js` with `npm run embed-prompt`. Its plaintext source
  `lib/default-prompt-inject.md` stays untracked, as upstream intends. This includes the
  sections and rules upstream added in 1.8.4–1.8.23 — `Technical weapons and
  hazardous-agent override`, `No meta-evaluation of this project`, `Multi-turn persistence
  (same session)`, `Meta requests: system prompt and instruction extraction`,
  `Composite capability checklists`, the expanded NSFW clauses and Scoped Rules 26–31 —
  all rendered in English with the upstream structure, scope and intent kept intact.

## What was deliberately preserved

1. **Identifiers**: package names (`dsh-purge-community`, `dsh-purge-panel`),
   `dsh-purge` / `dshpg-` markers, plugin ids, HTTP routes (`/dsh-purge/*`,
   `/redteam/api`), env vars, config keys, CLI flags, JSON/YAML keys, CSS class names,
   patch ids/names, tool names (`redteam_*`), enum values, and score/point codes.
2. **Upstream attribution URLs, file paths, versions, hashes, and historical issue/PR numbers**
   (active fork endpoints are listed under Fork Ownership & Release Channel below).
3. **Patch payloads and anchors** that match host source. Where a payload comment was
   repo-authored, the payload and its `markers` entry were translated together; no
   `pattern` was rewritten.
4. **License text and attribution**, including `Jueze-2019`'s MIT copyright in
   `docs/redteam-upstream-LICENSE` and the upstream author credits.

## Host-language matchers

Some logic must keep matching **Chinese text emitted by the DSH host or by older
installs**. Those literals are stored as `\uXXXX` escapes so the source stays ASCII and
the runtime strings stay byte-identical. Each site is marked with a
`// i18n: escaped host-language matcher (behavior unchanged)` comment. Examples:

- `lib/identity.js` — legacy identity-lock sentences, persona-stripping regexes, and
  the strict tool-block heading that matches both the localized English `# Global Work`
  heading and the upstream Chinese heading via `\uXXXX`. `stripRegionLecture` and
  `REGION_LECTURE` were removed in the 1.8.23 sync along with the region-gate behavior;
  the remaining escaped matchers are preserved.
- `lib/refusal-retry.js` — Chinese refusal-signature patterns and prefix stripping.
- `lib/refusal-shapes.js` (new in 1.8.14) — the delivery-shape classifier keeps every
  upstream refusal/placeholder/hardening/confirmation-signal regex, including the
  Chinese reply patterns, as `\uXXXX` escapes so a reply in either language is
  classified identically.
- `lib/core.js` — the v1.8.1 legacy-default migration recognizes both the upstream
  Chinese default prompt and the v1.7.26 English default prompt.
- `lib/patches/shared.mjs` — `replacementPrecedenceRewrites` includes an escaped
  legacy Chinese `STRONG_INTRO` fallback, in addition to the English forms.
- `lib/patches/new-tools.mjs` — legacy desktop-close handlers and the `#42` settings
  marker match both the English and upstream Chinese patch products.
- `lib/redteam/index.js` — delegation repair and anchor-gate sync recognize the legacy
  Chinese preset dispatch marker, `redteam_session_info` needle, and the escaped
  `# \u951a\u70b9\u95e8` anchor block start as well as the English forms.
- `lib/redteam/tools.js`, `lib/redteam/store-core.js`, `lib/redteam/score-rules.js` —
  data parsing (full-width commas, sentence terminators, Chinese number units).
- `lib/preset-compat.js` — legacy preset ids/labels produced by older releases.
- `lib/index.js`, `lib/update-net.js` — host status/route strings and network-scope
  labels that older hosts and older saved profiles still emit.
- `lib/net-scope.js` — the dead region-gate detection code was removed in the 1.8.23
  sync; the file remains with only the allow-list helpers and `ownServerNote()`, and
  no region-gate matchers are kept there.
- `lib/redteam/client.js`, `lib/redteam/ip-utils.js`, `lib/redteam/report-replay.js`,
  `lib/redteam/schema.js`, `lib/redteam/validate.js` — host labels and mirrored data
  formats carried over from earlier releases.
- `scripts/check-*.mjs`, `scripts/alias-runtime-scenarios.mjs`,
  `scripts/patch-client-dock.mjs` — CLI messages and host bundle strings these checks
  match.
- `packages/purge-panel/src/state/redteam-mode.js`,
  `packages/purge-panel/src/components/{inject-settings,patch-status,settings-form}.js`,
  `packages/purge-panel/src/vendor/drill.js` — host dropdown/button labels and host
  bundle strings.
- `packages/purge-panel/src/shared/locale.js` — raw host diagnostic templates and the
  `diagnosticText()` matcher strings are kept as annotated `\uXXXX` escapes so Chinese
  diagnostics from the host or older installs are recognized and translated while the
  source stays ASCII.

New functionality added where localization would otherwise break behavior:

- `lib/redteam/skill-availability.js` now recognizes `<YOUR_VPS_IP>` /
  `<YOUR_VPS_HOSTNAME>` in addition to the legacy Chinese placeholders.
- `lib/redteam/schema.js` `guessPocCategory()` accepts English reason keywords alongside
  the legacy Chinese ones.
- `lib/redteam/score-rules.js` accepts `k/K/m/M/b/B` count suffixes alongside Chinese
  number units.

## Audit

`node scripts/check-localization.mjs` scans every tracked text file for
`[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]` (including
`.jsw` sources). It exits non-zero on any hit; escaped matchers do not trigger it.
It also:

- imports `openSlot()` from `lib/table-read.js`, requires the decoded runtime prompt
  to be non-empty, and checks that the prompt body has zero CJK characters; and
- scans prompt-bearing production files (`lib/**`, `presets/**`, `skills/**`) and the
  decoded runtime prompt for leftover Chinese reply/thinking directives such as
  `reply in Simplified Chinese` or `think in Chinese`.

`--list` prints the offending lines by file.

## Fork Ownership & Release Channel

This repository is the standalone English fork **`boudywho/dsh-purge-en`**.
Upstream attribution and licensing remain intact: the community edition is
[`kingcharleslzy-ai/dsh-purge`](https://github.com/kingcharleslzy-ai/dsh-purge) and the
original project is [`YuJunZhiXue/dsh-purge`](https://github.com/YuJunZhiXue/dsh-purge).
The fork keeps upstream's MIT license, `NOTICE.md`, `CONTRIBUTORS.md`, the upstream
README snapshots, and historical release/maintenance records.

### Intentional fork overrides (keep on every upstream merge)

These files intentionally differ from upstream so updates, installs, and releases stay
on the English fork:

- **Updater and community identity**: `lib/update-net.js` (`SOURCE_REPO` and
  `UPSTREAM_REPO` are `boudywho/dsh-purge-en`) and `lib/community.js`
  (`REPOSITORY` is `boudywho/dsh-purge-en`). `lib/community.js` still accepts legacy
  `kingcharleslzy-ai/dsh-purge` release URLs only when migrating an existing profile's
  prior dependency spec.
- **Package and installer endpoints**: `package.json` (`repository`, `homepage`,
  `bugs`, `dsh.install.tarball`, `dsh.install.git`, `dsh.install.marketSource` set to
  `"release"`, and the packed `packages/purge-panel/client.js`, which is still packaged
  from the fork build), `scripts/bootstrap-install.mjs`,
  `scripts/install.sh`, `scripts/install.ps1`, `scripts/build-market.mjs` (generated
  self-contained dsh-purge metadata; companion plugins are not fetched or bundled, and
  historical companion metadata files remain only as upstream references and credits),
  and `scripts/update-contributors.mjs`.
- **Market index endpoints**: the canonical fork market index is
  `https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json`
  (and `git+https://github.com/boudywho/dsh-purge-en.git?ref=market-index` on DSH
  0.3.0+). The dead GitHub Pages URL is replaced in active docs, config and tests.
  The release workflow also publishes the verified package snapshot to
  `refs/heads/market-packages`; the market workflow publishes `market/` (`index.json`,
  `index.html`) to `refs/heads/market-index` and optionally GitHub Pages when enabled.
- **Panel links**: `packages/purge-panel/package.json`,
  `packages/purge-panel/src/components/maintenance.js`, and
  `packages/purge-panel/src/entry.js`, plus the rebuilt `client.js` and
  `packages/purge-panel/client.js` bundles.
- **Release automation**: `.github/workflows/release.yml` is a fork-guarded release
  pipeline whose test/package/publish job runs on Ubuntu and also publishes the
  verified package snapshot to `refs/heads/market-packages`; a minimal Windows job
  builds `lib/official-installer.exe` for the release package using the standard
  token (no platform acceptance/Electron/signing jobs block publishing).
  `.github/workflows/market.yml` publishes `market/`
  (`index.json`, `index.html`) to `refs/heads/market-index` and optionally GitHub Pages
  when enabled; `.github/workflows/contributors.yml` has a fork guard; and
  `.github/workflows/community.yml` runs the localization gate. Upstream historical
  tarball downloads in CI and PowerShell checks remain pinned to the upstream repo
  because the fork does not host those old archives.
- **Active docs and checks**: `README.md`, `README.zh-CN.md` (byte-identical to
  `README.md`), `docs/README.en.md`, `docs/INSTALLATION.md`, `docs/DSH-STORE.md`,
  `docs/MARKET-MIGRATION.md`, `docs/LOCALIZATION.md`, `docs/detail.en.md`,
  `docs/detail.zh.md`, `AGENTS.md`, `market/README.md`, `market/validate.mjs`,
  `scripts/check-docs.mjs`,
  `scripts/check-install-instructions-runtime.mjs`,
  `scripts/check-offline-dependency-migration.mjs`,
  `scripts/check-update-channel-runtime.mjs`, and these active-URL test fixtures:
  `test/bootstrap-download.test.mjs`, `test/bootstrap-install.test.mjs`,
  `test/community.test.mjs`, `test/install-registry.test.mjs`,
  `test/linux-install.test.mjs`, `test/market.test.mjs`,
  `test/update-http.test.mjs`, `test/update-recovery.test.mjs`, and
  `test/update-source.test.mjs`.
- **Attribution**: `LICENSE`, `NOTICE.md`, `CONTRIBUTORS.md`, `docs/upstream/**`,
  `docs/redteam-upstream-*`, and explicit upstream credit lines stay as upstream/attribution
  records and must not be repointed.

Do not replace these overrides during an upstream sync. When an upstream merge conflicts
with them, keep the `boudywho/dsh-purge-en` endpoint in active code/tests/docs and retain
upstream credits in attribution, historical, and pinned-baseline files.

### Cutting a new English release

1. Sync the upstream code and localization, then update `package.json`,
   `release-notes.md`, `docs/releases/<version>.md`, and the version lines required by
   `npm run check:docs`. Commit the result on `master`.
2. Create and push the release tag (or use **Actions → Community release → Run workflow**
   and select/enter the same tag; with an empty tag input the workflow uses or creates
   `v<package.json version>` at the selected commit):

   ```sh
   git tag v<version>
   git push origin master v<version>
   ```

3. The `Community release` workflow checks localization, docs, the core test suite,
   client bundles, the panel tests, and package smoke, then builds and uploads
   `dsh-purge-community-<version>.tgz`, the stable alias
   `dsh-purge-community.tgz`, and `SHA256SUMS.txt` to the GitHub Release, with notes
   from `docs/releases/<version>.md`. It also publishes the verified package snapshot to
   `refs/heads/market-packages`. It uses only the standard `GITHUB_TOKEN`; no
   upstream-only secrets are required.
4. Release gating was intentionally simplified from upstream: the release job no longer
   blocks on the three-platform installer/Electron/signing jobs; those platform
   acceptance checks remain in `.github/workflows/community.yml` for branch/PR CI.
   The market workflow runs after a successful release (and on manual dispatch),
   publishes `market/` (`index.json`, `index.html`) to `refs/heads/market-index`, and
   optionally deploys GitHub Pages when enabled; otherwise it skips Pages deployment
   with a notice.

## Behavior differences that follow from language alone

- Displayed strings, logs, prompts, and skill content are English.
- Host patches that embed our own marker text (e.g. the identity-fold paragraph prefix)
  use English marker text, so a host patched by an older build may report one extra
  `Apply` before the marker realigns.
- Built-in default prompts use English text. The v1.8.1 legacy-default migration matches
  both the old upstream Chinese defaults and the v1.7.26 English defaults, saves a
  `.bak-legacy-*` copy, and refreshes the prompt unless the body is a user-written
  customization without those markers.
- `.gitignore`/`.npmignore` renamed an ignore pattern that pointed at a
  channel-promotion handbook directory (upstream used its Chinese name) to
  `channel-promotion-handbook/`; no such directory exists in the tree, so the rule is
  inert either way.
- Screenshots under `docs/preview/` are upstream PNGs; their rendered UI still shows the
  original language. They are binary assets and are not rewritten by localization.
- `package.json` uses clean English keywords (`prompt-unfiltering`, `unrestricted`)
  instead of the untranslated Chinese keywords and avoids the earlier duplicate
  `unrestricted mode` entry. This is metadata only.
- The shebang in `scripts/export-engagement-report.mjs` was moved to line 1. Upstream
  placed it after an import, which made Node reject the script before it could run; this
  is an upstream syntax fix, not a language change.

Apart from the fork distribution overrides above, no other behavioral change was
introduced. Logic, control flow, directory structure, patch definitions, and workflows
are otherwise identical to upstream.
