# English localization notes

This repository is a **functional English localization** of
[`kingcharleslzy-ai/dsh-purge`](https://github.com/kingcharleslzy-ai/dsh-purge),
which is MIT licensed. Original authorship and copyright notices are retained verbatim
in [LICENSE](../LICENSE), [NOTICE.md](../NOTICE.md) and the per-package licenses.

## Scope

Translated to English:

- `README.md`, `README.zh-CN.md` (kept as a byte-identical copy because
  `scripts/check-docs.mjs` requires it), `AGENTS.md`, `CONTRIBUTORS.md`, `NOTICE.md`,
  `NATIVE-PANEL.md`, `release-notes.md`, `market/`, `docs/**`, `scripts/**`, `skills/**`,
  `presets/**`, and all `lib/**` and `packages/**` sources.
- UI strings (panel locale tables, dialogs, tooltips), CLI output, status/error logs,
  comments, prompt text, and skill/runbook prose.
- Generated bundles (`client.js`, `packages/purge-panel/client.js`) are **rebuilt from
  source** with `npm run build:client`; they are never hand-edited.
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
- `lib/refusal-retry.js` — Chinese refusal-signature patterns and prefix stripping.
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
`[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]`. It exits non-zero
on any hit; escaped matchers do not trigger it.

## Behavior differences that follow from language alone

- Displayed strings, logs, prompts, and skill content are English.
- Host patches that embed our own marker text (e.g. the identity-fold paragraph prefix)
  use English marker text, so a host patched by an older build may report one extra
  `Apply` before the marker realigns.
- Built-in default prompts use English text, so engagements stored with the old Chinese
  defaults are treated as user-written; refresh them explicitly with
  `{ force: true }` when you want the English defaults.
- `.gitignore`/`.npmignore` renamed an ignore pattern that pointed at a
  channel-promotion handbook directory (upstream used its Chinese name) to
  `channel-promotion-handbook/`; no such directory exists in the tree, so the rule is
  inert either way.
- Screenshots under `docs/preview/` are upstream PNGs; their rendered UI still shows the
  original language. They are binary assets and are not rewritten by localization.

No other behavioral change was introduced. Logic, control flow, directory structure,
scripts, patch definitions, and workflows are otherwise identical to upstream.
