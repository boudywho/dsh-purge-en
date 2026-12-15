# English localization notes

This repository is a **functional English localization** of
[`kingcharleslzy-ai/dsh-purge`](https://github.com/kingcharleslzy-ai/dsh-purge),
which is MIT licensed. Original authorship and copyright notices are retained verbatim
in [LICENSE](../LICENSE), [NOTICE.md](../NOTICE.md) and the per-package licenses.
The current tree is synchronized through upstream release **1.8.3**
(`upstream/master` commit `27c6bf7de3f4b9fd9ca3ee6787c3f4139c73222e`), covering every
release since `v1.7.26` (`a4e6c518c85876791612ec31b4816d25c0ccd6ae`).

## Scope

Translated to English:

- `README.md`, `README.zh-CN.md` (kept as a byte-identical copy because
  `scripts/check-docs.mjs` requires it), `AGENTS.md`, `CONTRIBUTORS.md`, `NOTICE.md`,
  `NATIVE-PANEL.md`, `release-notes.md`, `market/`, `docs/**`, `scripts/**`, `skills/**`,
  `presets/**`, and all `lib/**` and `packages/**` sources.
- UI strings (panel locale tables, dialogs, tooltips), CLI output, status/error logs,
  comments, prompt text, and skill/runbook prose.
- Generated bundles (`client.js`, `packages/purge-panel/client.js`) are **rebuilt from
  source** with the panel build scripts; they are never hand-edited. The build uses
  esbuild's `charset: "ascii"` so escaped host-language matchers stay ASCII in the
  emitted bundles instead of being re-expanded to literal CJK.
- The default injection body (formerly Chinese) is translated and sealed into
  `lib/asset-table.js` with `npm run embed-prompt`. Its plaintext source
  `lib/default-prompt-inject.md` stays untracked, as upstream intends.

## What was deliberately preserved

1. **Identifiers**: package names (`dsh-purge-community`, `dsh-purge-panel`),
   `dsh-purge` / `dshpg-` markers, plugin ids, HTTP routes (`/dsh-purge/*`,
   `/redteam/api`), env vars, config keys, CLI flags, JSON/YAML keys, CSS class names,
   patch ids/names, tool names (`redteam_*`), enum values, and score/point codes.
2. **Upstream URLs, file paths, versions, hashes, and issue/PR numbers.**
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

- `lib/identity.js` — legacy identity-lock sentences and the persona-stripping regexes.
- `lib/identity.js` — the strict tool-block heading matches the localized English
  `# Global Work` heading and the upstream Chinese heading via `\uXXXX`.
- `lib/refusal-retry.js` — Chinese refusal-signature patterns and prefix stripping.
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
- `scripts/check-*.mjs`, `scripts/patch-client-dock.mjs` — CLI messages and host bundle
  strings these checks match.
- `packages/purge-panel/src/state/redteam-mode.js` — host dropdown/button labels.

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

No other behavioral change was introduced. Logic, control flow, directory structure,
scripts, patch definitions, and workflows are otherwise identical to upstream.
