# Purge panel

A standalone DSH desktop UI plugin. The official `dsh-purge` provides the functionality and data interfaces; `dsh-purge-panel` provides the right-sidebar entry, the settings layout, and the legacy-entry hiding styles managed by the plugin lifecycle. It does not write to the official package, copy backend patches, install session hooks, or apply/restore patches automatically.

## Usage

Install and enable the official dsh-purge first, then install this package. The sidebar's "+ → Purge" opens the settings. The plugin's own configuration entry opens them too.

The two plugins update independently: updating the official Purge does not replace the UI files in this package. Disabling this plugin makes the official entry visible again; official configuration and data are not deleted. The pre-migration `dsh-purge@1.1.71-local.*` was the old embedded UI build — switch back to the official upstream build first to avoid registering the right-side tab twice.

## Compatibility scope

Tested against the current installed DSH desktop environment and official Purge 1.1.71. The UI uses the existing interfaces through `/dsh-purge/*` and the Drill Bench's `/redteam/api`; when a service is unavailable or a version is unverified it shows a notice. If the official side changes its interfaces or the entry class names, this plugin may need adapting; permanent compatibility is not promised.

Hiding legacy entries uses only four CSS selectors: `.dshp-launch`, `.dshp-hero-chip`, `.dshp-tab-chip`, `.dshp-dock`. Styles are attached directly to the document head by the plugin load lifecycle, without depending on whether the settings page or shell.overlay rendered; disabling the plugin only removes the style node it created. There is no global DOM scanning, monkey patching, loader hijacking, or rewriting of official installation files. The official components and scanning logic still run under the official code; a standalone UI cannot remove them without intruding on the official implementation.

The UI uses its own `dshpp-` class names and locale namespace so official CSS updates do not bleed into it. Switching categories keeps unsaved drafts; refreshing status never rewrites drafts. Visited categories stay mounted.

## Origin and maintenance

The UI is derived from YuJunZhiXue/dsh-purge 1.1.71, copyright the original author, MIT licensed — see LICENSE. This standalone UI is not an official release. Local adaptation only adjusts presentation and entry points; it does not change prompts, security policy, model behavior, or backend capability.

Current standalone version: 1.1.2. Source lives in src/; client.js is a generated install artifact and must not be edited by hand; index.js is a side-effect-free host entry, and cordis.patch.yml registers only this plugin itself.

## 1.0.1 fixes

- Editing is blocked until the first read completes, so a slow response cannot overwrite freshly typed input.
- New input typed during a save stays as an unsaved draft and an older save response cannot overwrite it; repeated saves merge into one request.
- Text saves uniformly use timeouts and HTTP status checks; on failure the content is kept and the save button restored.
- The compatibility notice reuses status-page data and updates on refresh, avoiding duplicate status requests.
- Authorization state sync is part of the plugin lifecycle and retries are cleaned up on disable.
- Added tests for async races, HTTP 500, timeout recovery, and side-effect-free module loading.

This round is not a full security audit of upstream patches, the Drill Bench, or every third-party dependency. Future upstream API / entry-selector changes will still need adaptation.

## 1.1.0 Modularization

- `src/entry.js`: DSH registration and lifecycle.
- `src/api/`: requests, timeouts, HTTP errors, and legacy route compatibility.
- `src/state/`: sidebar state, authorization reads, and read-only subscriptions to the current workspace.
- `src/components/`: settings page, rules, skills, status, and dialogs.
- `src/shared/`: locale, version checks, and shared React exports.
- `src/styles/`: directly editable CSS.
- `src/vendor/drill.js`: the retained upstream Drill Bench, isolated as a module only; this does not mean its functional audit is complete.

Removed the unused legacy undo/continue, floating-window positioning, send-widget copies and their styles from the standalone UI; official plugin behavior is unchanged. The rules page reads the current session directory directly and refreshes when the session changes; a late old request cannot overwrite new state. Skill endpoints fall back to the legacy route only on 404/405; a 500 or malformed response never re-sends a write that may already have executed.

During development run `npm ci --ignore-scripts --legacy-peer-deps`, `npm run build`, `npm test`. CI checks that source and committed build output agree; tests do not modify real configuration. Modular source does not mean the whole upstream is free of defects; modules are verified one by one later.

## 1.1.2 fixes

Hiding styles for legacy entries no longer depend on a React style node inside shell.overlay. Even when closing or switching pages prevents the overlay from rendering, the old floating button and old panel stay hidden; stopping this UI plugin restores them through the lifecycle. Regression coverage includes a completely unrendered overlay, unmount after mount, and plugin cleanup, without touching official plugin files, prompts, or personal settings.
