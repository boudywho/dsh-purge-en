# Per-session injection exclusion + per-layer switches

> Adds two **purely optional** settings: `excludeSessions` (exclude by session id) and `layers` (turn layers off).
> **With neither configured, behavior is word-for-word identical to 1.7.20**; no default value changes.

## 1. Why this is needed

Today (1.7.20):

- Prompt injection, the boost reinforcement section and the capability protocol section all share **one and the same** `enabled` switch,
  so it is either all on or all off.
- The only exclusion granularity is `excludePresets` — exclusion by **preset**, with no way to exclude a **specific session**.

Two needs show up in real use:

1. One session is working on sensitive content and should not be affected by the injection, while other sessions keep working as usual.
2. Only the boost section (whose wording is stronger) should be turned off, while the main injection and the capability protocol stay.

## 2. New settings

```yaml
- id: dsh-purge
  config:
    enabled: true          # keeps the original meaning: master switch, false overrides everything
    excludePresets: []     # existing field, meaning unchanged
    # ---- everything below is optional; omit it and behavior is completely unchanged ----
    excludeSessions: []    # exact exclusion by session id
    layers:                # per-layer switches; an omitted layer stays enabled
      main: true           # main injection (prompt-inject.md)
      boost: true          # tail reinforcement section
      protocol: true       # capability protocol section
```

### `excludeSessions`

Matches the session id exactly (case-sensitive, no substring matching). On a match, **none of the three layers** is injected into that session.

- When the session id is unavailable (for example `context` is missing) the exclusion is **not** triggered, so nothing is hit by accident.
- A subagent decides with its own session id, consistent with the existing `excludePresets` convention.

### `layers`

| Key | Corresponding section | When turned off |
| --- | --- | --- |
| `main` | `prompt-inject.md` injection | The user's injection body no longer enters the system prompt |
| `boost` | Tail reinforcement section | The `dsh-purge-boost` section is no longer appended |
| `protocol` | Capability protocol section | The capability section is no longer appended |

Layers that are not written are treated as `true` — turn off only the layer you care about and leave the rest as they are.

## 3. Equivalence of the default behavior

This is the hard constraint of the change, pinned by `test/preset-injection-granular.test.mjs`:

- The implementation keeps a **reference implementation (oracle) of the original 1.7.20 decision**;
- For every combination of 9 `config` × 5 `preset` × 3 layers, the assertion checks that
  `injectionPolicy(...).allowed` is **equal item by item** to the oracle result;
- The `context === undefined` path is covered as well.

In other words: **as long as you do not write `excludeSessions` / `layers`, the installed behavior is no different from before.**

`enabled: false` still overrides everything, keeping the original master-switch semantics (a dedicated test case covers it).

## 4. Relationship with `excludePresets`

The two are independent and can be combined. Decision order:

```
enabled === false                   → no injection (master switch)
excludeSessions matches             → no injection
layers[layer] === false             → that layer is not injected
excludePresets matches              → no injection
preset info missing and the exclusion list is non-empty → no injection (existing anti-leak convention)
```

## 5. Boundaries

- This change **does not touch** host patches, permissions, sandboxing or approval.
- No default value is modified: the defaults of `enabled`, `excludePresets`, `boost` and `refusalRetry`
  all stay exactly as they were.
- An excluded session keeps the persona, workspace rules, tools and variables provided by the assembly service,
  and only the Purge sections themselves are cleaned out (reusing the existing `withoutPurgeInjection` logic).

## 6. Panel UI

The injection layer previously had **no UI at all** in the panel — even `excludePresets` could only be changed by hand in the profile.

This change adds an "Injection & Layers" block to the "Prompts" page, where you can edit:

| Control | Field written |
| --- | --- |
| Enable injection | `enabled` |
| Main injection / tail reinforcement section / capability protocol section | `layers.main` / `layers.boost` / `layers.protocol` |
| Exclude by preset | `excludePresets` |
| Exclude by session | `excludeSessions` |

When "Enable injection" is turned off, Purge keeps the panel and the saved layer and exclusion settings, and does not restore injection automatically. You can switch to "Status" to inspect the host, then return to "Prompts → Injection & Layers" to turn it back on. The disable action in the DSH plugin manager is still handled by the host.

If the host temporarily cannot confirm identity or read the switch value, the panel shows the specific error. Clicking "Reload injection settings" only reads the current value and does not resend the last save request.

### Write path

The panel sends `POST /dsh-purge/inject-config`, and the host side calls the **host's official service**
`ctx.get("configEditor").edit(entry, change)`:

- Validation, persistence and Loader coordination are all left to the host; the profile file is never written by hand;
- When `configEditor` is unavailable or the entry cannot be located, it returns `503` and says so in the UI,
  with **no direct-file-write fallback**;
- Only whitelisted fields are written (`excludePresets` / `excludeSessions` / `layers` / `enabled`),
  and every other setting is preserved, so the UI cannot overwrite other items the user wrote by hand.

### Reload safety

`configEditor.edit` makes the Loader re-coordinate that entry. In the host contract
`systemPrompt.section(section)` returns a disposer (`() => void`), and `addPromptSection`
already registers its cleanup through `ctx.effect`, so the old section is correctly disposed on reload and is not registered twice.

### Build artifact

`client.js` is regenerated with the repository's own script and confirmed identical through the upstream verification mode:

```sh
node packages/purge-panel/scripts/build.mjs --community --check
# PASS: checked-in bundle matches source
```

## 7. Regression

```sh
node --test test/preset-injection-granular.test.mjs test/inject-config.test.mjs
```

23 new items (11 decision-equivalence + 12 configuration read/write) all pass.

Full comparison against upstream master:

| | tests | pass | fail |
| --- | --- | --- | --- |
| upstream master | 792 | 757 | 4 |
| this change | 815 | 780 | 4 |

The failing items are exactly the same ones (`cwd-compat`, `desktop-presets`, `desktop-registration` and one concurrent state read,
all limited by the local environment); there are **no new failures**.
