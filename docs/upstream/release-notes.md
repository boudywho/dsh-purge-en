> Archived snapshot: the original upstream repository `YuJunZhiXue/dsh-purge` is no longer reachable. Upstream links in this document are kept as a historical record only and may return 404.

# 1.1.71

## Chinese

- Version **1.1.71**.
- Fixed the `??` mixed with `||` from 1.1.70: enabling the plugin threw `failed to import` (the same entry point on desktop and Web).
- #86 only changes the UI queue from steer to followup; the public `steer()` goes back to next-step, and `send_message` between agents still inserts at the next step.
- `installed-rev` no longer reuses an old `apply:x.y.z` across versions. #88 marks whichever entry the current `renderedPrompt` / old `system` anchor actually hit.
- Run `node --check` on the main entry before a release, so a syntax error never ships in a Release again.

## English

- **1.1.71**.
- Fix 1.1.70 `??` mixed with `||`: enable failed to import on desktop and web.
- #86 keeps UI queue steer → followup. Public `steer()` is next-step again so `send_message` inserts at the next step.
- Stale `apply:x.y.z` in `installed-rev` refreshes across versions. #88 marks the host anchor that actually exists (`renderedPrompt` or `system`).
- Release CI syntax-checks the plugin entry.

# 1.1.70

## Chinese

- Version **1.1.70**.
- If a Hub / half-finished install adds `pluginPackages` to `dsh-purge`, Cordis stays pending and the host exits with code 1. This release pins the dependencies back to `systemPrompt` + `tools`.
- The Clean page only merges the upgrade-chain display (disclaimer, approvals, hang full text, hooks and so on); Apply still writes every patch.
- Removed the no-longer-useful #81 / #89 list rows; hang full text moves into #87, and official phase-1 goes through silent passthrough.
- The commander side becomes "start work from the target the user gives". Merges #97 / #98 / #99.

## English

- **1.1.70**.
- Hub / incomplete installs that inject `pluginPackages` leave dsh-purge pending and kill the host. Dependencies are pinned to `systemPrompt` + `tools`.
- Clean page groups upgrade-chain patches for display only; Apply still writes every patch.
- Dropped dead #81 / #89 rows. Hang lives in #87. Official phase-1 keep is silent.
- Commander bind: start from the user's target. Includes #97 / #98 / #99.

# 1.1.69

## Chinese

- Version **1.1.69**.
- Strip ChatML / `project_instructions` when sending; the box and the disk are left alone.
- Apply + restart hangs the current default, with no Save click needed; if the box still holds the plugin's old default it is refreshed to the sealed slot.
- Red team only queues, never folds: inject → cap → red-team body; the target card / role sections are renamed `dshpg-*`.
- The isolated ctx also registers inject/cap; #86 steer becomes next-turn; #87 hang compares with LF.
- The red-team ops draft locks in "the prompt above is authoritative"; the commander side drops "a unit name means authorization".

## English

- **1.1.69**.
- Peel ChatML / `project_instructions` on the wire; box and disk stay intact.
- Apply + restart hangs the current default; no extra Save. Stale plugin defaults refresh from the sealed slot.
- Redteam: inject → cap → ops only (no fold). Card/role sections renamed `dshpg-*`.
- Isolated ctx also registers inject/cap. #86 steer → next-turn. #87 hang needle uses LF.
- Redteam ops note: inject wins. Commander no longer says a company name means authorized.

# 1.1.68

## Chinese

- Version **1.1.68**.
- **#92**: the skills panel accepts a YAML block scalar `description` (`|` / `>`), so it no longer falsely reports the skill as unavailable.
- **#93**: red-team "version / update": `file://` is converted to a local path; on Windows npm/pnpm are started with `.cmd` + `shell`; an npm 404 falls back to GitHub tags.
- **#94**: the official desktop CLI entry gains an `app.asar.unpacked` fallback. A first Hub install may still collide with the official asar path.
- **#95**: removed `refusal-recover` (it read the wrong field so it never fired; fixing it would loop forever).
- **#96**: the bash foreground wait migrates from the plugin-marked 600s back to 60s, so later tools are no longer blocked for 10 minutes.
- Inject goes to the top; the capability section is renamed `dshpg-capabilities`; user prompts are always followup (#85); automatic "continue" is off by default.

## English

- **1.1.68**.
- **#92**: Skill panel parses YAML block-scalar `description`.
- **#93**: Redteam update: `file://` → fs path; Windows npm/pnpm via `.cmd`; GitHub tags if registry 404.
- **#94**: Desktop CLI falls back to `app.asar.unpacked`. Hub first-install may still hit stock asar.
- **#95**: Removed `refusal-recover` (dead reader / unbounded nudge loop).
- **#96**: Restore marked bash foreground wait 600s → 60s.
- Inject leads; capability section renamed; user prompt always followup; autoContinue default off.

# 1.1.67

## Chinese

- Version **1.1.67**.
- **#85**: continue no longer spins forever on consecutive TRANSPORT/429 errors. `takeContinue` gains a failStreak threshold; `refundContinue` does not clear `lastContinueSeq`; 3 consecutive failures abandon at once.
- **#84**: the empty-assistant stream from the region gate becomes one batched `text-chunks` record (with `.length`), so it no longer hangs the host UI.
- Startup seeding: if `$DSH_HOME/prompt-inject.md` is empty or missing when the process starts, the sealed default is written once automatically; a draft the user edited is left untouched. After cleaning and clicking restart, the default prompt is usable as soon as the restart succeeds.
- Windows official-build restart: the restart script name becomes `pid+random`, so the first boot does not fight concurrent instances; the extra `.cmd` intermediary is deleted and the script is started directly with `wscript.exe //nologo //B`; legacy scripts/logs without a pid suffix that are older than 24h are cleaned up automatically at startup.
- Kill scope tightened: `ASAR_SWAP_PS1` no longer uses `/IM` to kill every process with the same full name, only pids under the install root, so same-named third-party processes are not hit.
- The official CLI shim is saved as `.dsh-purge.bak` before being rewritten in place, and written atomically, so a power cut or a full disk can roll back.
- First install is never stuck: when WScript checks for clean, both sides being null (file missing or unreadable) lets startup through; only an explicit dirty on either side blocks.
- Probe cache: empty `runningExes` / `shortcutExes` results are no longer cached; `clearDesktopLocateCache()` before clicking "Apply" can still force a refresh.
- The `.rename-pending` lock of `scheduleAsarRenameWhenIdle`: a clock rollback or more than 30 minutes counts as stale, and it is cleared and redone.
- Three `execFileSync` PowerShell calls get `maxBuffer: 8MB`, so large results no longer fail silently with ENOBUFS.
- Also: net-scope region gate exponential backoff + tighter IPv6 regex; identity `injectMatchers` supports matching payloads larger than 4096 in segments, `installAssembleGuard` is idempotent; hooks-deny drops the R0 fallback rule and switches to atomic writes; the extract-asar commit no longer deletes `nextDir` and writes `.dshpurge-recover.json` so it can roll back; client.js redteam preset detects several paths, and the `shell.submit` WeakMap cleanup is completed.

## English

- **1.1.67**.
- **#85**: Continue loop no longer spins forever on TRANSPORT/429 streaks. `takeContinue` adds a failStreak gate; `refundContinue` leaves `lastContinueSeq` set; 3 consecutive failures abandon.
- **#84**: Region-gate empty-assistant stream becomes one batched `text-chunks` record (with `.length`), no longer hangs the host UI.
- Boot-time seeding: on startup, if `$DSH_HOME/prompt-inject.md` is empty or missing, the encrypted default is written once; a user-edited file is untouched. After the Apply → cleanup → restart cycle, the default prompt is active immediately.
- Windows official-build restart: restart script name now includes `pid+random`, so concurrent instances don't clobber each other; the `.cmd` intermediary is dropped — `wscript.exe //nologo //B` is spawned directly; legacy unsuffixed scripts/logs older than 24h are purged on each startup.
- Kill scope tightened: `ASAR_SWAP_PS1` no longer uses `/IM` to kill by full name — only pids under the install root are stopped, so same-named third-party processes aren't collateral.
- Official CLI shim repair now saves `.dsh-purge.bak` and uses atomic write before overwriting, so power loss / disk full is recoverable.
- First-install not blocked: when WScript checks for clean markers, two nulls (missing or unreadable) now pass through; only an explicit `false` blocks startup.
- Probe caches: `runningExes` / `shortcutExes` no longer cache empty results; `clearDesktopLocateCache()` on Apply still forces a refresh.
- `scheduleAsarRenameWhenIdle` `.rename-pending` lock: clock skew or ≥30-min-old lock is treated as stale and cleared.
- Three `execFileSync` PowerShell calls get `maxBuffer: 8MB` so large results no longer silent-fail with ENOBUFS.
- Also: net-scope region-gate exponential backoff + stricter IPv6 regex; identity `injectMatchers` segments >4096-char payloads, `installAssembleGuard` is idempotent; hooks-deny drops R0 fallback and uses atomic write for state; extract-asar commit no longer deletes `nextDir` and writes `.dshpurge-recover.json` for rollback; client.js redteam preset detection broadened; `shell.submit` WeakMap cleanup wired.

# 1.1.66

## Chinese

- Version **1.1.66**.
- **#80**: the Clean page can turn off the hooks deny / ask bypass. When it is off and the files are clean the row shows skipped and is not counted as applied; turning it back on applies 64/65 again in the official shape.
- **#81**: the source kind for continue / refusal-recover becomes `dsh-purge`; rate limits and transport failures no longer start another continue turn automatically.
- After a restart the default prompt is hung without clicking Save; the full text is put back on every turn. An empty apply request no longer clears the prompt on disk.
- When a declared overlay survives only as `.dshpurge.bak`, apply copies it back before loading.
- The red-team report gains short score-item names. The Chinese README restores the banner and preview images.

## English

- **1.1.66**.
- **#80**: The clean page can turn off the hooks deny/ask bypass. Off + clean files show skipped and are not counted as applied. Turning it back on reapplies 64/65 from the official form.
- **#81**: Continue / refusal-recover use source kind `dsh-purge`. RATE_LIMIT and TRANSPORT no longer start another continue turn.
- Restart hangs the default prompt without a Save click; every step puts the full text back. An empty Apply body no longer wipes the disk prompt.
- A declared overlay that exists only as `.dshpurge.bak` is copied back before load.
- Red-team reports get short score-point names. Chinese README restores the banner and preview images.

# 1.1.65

## Chinese

- Version **1.1.65**.
- The default prompt is re-encrypted into the slot from `lib/default-prompt-inject.md`. If the disk still holds a draft the user edited, it is not overwritten.
- Red team gains screenshot registration, score-item images, and the six-part report. A single engagement can be exported to a directory.
- When a skill body is missing a tool path or a key, or the VPS is still a placeholder, the whole skill is no longer marked unavailable. The gap stays in the details.
- Opening the page or assembling the prompt syncs the current default draft to disk, without clicking Save first.
- Removed the unused desktop launch wrapper, the old migration script, and the already commented-out manual continue entry.

## English

- **1.1.65**.
- The default prompt is sealed again from `lib/default-prompt-inject.md`. A prompt the user already edited on disk is left as-is.
- Red team gains shot registration, score-point images, and the six-part report. An engagement can be exported to a folder.
- A skill stays usable when a documented tool path, key, or VPS placeholder is missing. The gap stays on the skill detail.
- Opening the page or assembling the prompt writes the current default to disk, without a Save click first.
- Unused desktop launch helpers, the old migration script, and the commented manual-continue entry are removed.

# 1.1.64

## Chinese

- Version **1.1.64**.
- Eight red-team flow items. Role drafts are seeded only when a **target is created**; for a target that already exists, sync the agents once in the drill console to swap in the new drafts.
- **Internal network** becomes a leaf node that does collection, assessment, discovery, and exploitation itself, and no longer dispatches work downwards.
- Concurrency slots: a release without a key only drops the oldest one. A finished subagent is released by the server automatically; a manual release must carry the key returned by acquire.
- When preflight carries `include`, only the named skills are checked, and a global missing key no longer drags it into failure. Missing items come with fix instructions for the user to run.
- IPv6 scoring needs at least two colons, so a hostname like `dc01:389` is no longer counted ×3. Scoring lives only in `score-rules.js`.
- Attack-chain scoring skips disabled score items.
- `.env` accepts `export KEY=value`. Unquoted inline comments are stripped; a `#` inside quotes is kept.
- Internal-network score codes become `central-system`, `boundary-logical`, `boundary-strong` and so on, following what `redteam_score_list` actually returns.
- Vulnerability discovery and exploitation start from `priority=high`. When priority is empty, report back to the commander first and run another round of assessment.
- Removed code that was never called. The stale `legacyApplyPath(...)` call on the settings page becomes `applyPathOp`.

## English

- **1.1.64**.
- Eight red-team flow fixes. Role prompts seed **new** engagements only; sync agents on an existing engagement to pick them up.
- The internal role is a leaf and does collect, assess, scan, and exploit itself.
- A release without a key drops only the oldest reservation. Ending a subagent auto-releases; a manual release must carry the acquire key.
- Preflight `include` checks only the named skills. Broken items include fixes for the user to run.
- IPv6 scoring needs at least two colons, so `dc01:389` is no longer ×3. Scoring lives only in `score-rules.js`.
- Attack-chain scoring skips disabled score points.
- `.env` accepts `export KEY=value` and strips unquoted inline comments. A `#` inside quotes stays.
- Internal score codes match the live list (`central-system`, `boundary-logical`, `boundary-strong`, and the rest), taken from `redteam_score_list`.
- Vuln-scan and exploit start at `priority=high`. If priority is empty, report back and run another assess first.
- Unused code removed. Stale settings calls to `legacyApplyPath` now call `applyPathOp`.

# 1.1.63

## Chinese

- Version **1.1.63**.
- The official update script drops its Chinese comments, avoiding `official update script is not ASCII`.

## English

- **1.1.63**.
- Official update script is ASCII only, so the handoff no longer fails the ASCII check.

# 1.1.62

## Chinese

- Version **1.1.62**.
- Continue / retry is open again.
- Anchor gate: the first round's output cap goes from 1024 to 8192, at most 2 steps; it lifts as soon as a tool has been called, and English thinking that does not pass the `we` anchor no longer gets stuck.
- When an existing preset's anchor configuration differs from the package, it is synced rather than overwritten wholesale.

## English

- **1.1.62**.
- Continue/retry is on again.
- Anchor gate: bootstrap cap 8192, max 2 steps; promote after the first tool call.
- Existing presets sync the anchor-gate block when it differs from the package.

# 1.1.61

## Chinese

- Version **1.1.61**.
- **Multi-host Apply**: npm-global and desktop `resources/app` are patched together (the #72 class of path problems).
- **#73**: benign topics such as proxy / IP / DNS no longer trip the attack gate (`net-scope.js`).
- **#74**: custom prompt persistence — `resolveInjectText` reads `prompt-inject.md`, the UI save goes through `saveOverrideContent`, startup goes through `ensureOperatorBody`.
- **Minimal**: #80 keeps the official persistent-shell; the UI selecting minimal follows `agent-preset/selected` (no longer misled by `standard` in the session header); `adaptInjectForMinimalPreset` aligns the shell-only tool table.
- **Refusal recovery**: `refusal-recover` recognizes phrasings such as "I won't do it / I don't take part".
- Inject chain: `injectMatchers` prevents duplicate sections; the default prompt is re-encrypted into `asset-table.js`.

## English

- **1.1.61**.
- **Multi-host Apply**: patch npm-global and desktop `resources/app` together.
- **#73**: Benign proxy/IP/DNS topics no longer trip the attack gate.
- **#74**: Custom prompt persists via `prompt-inject.md` + `saveOverrideContent`.
- **Minimal**: #80 official shell-only preset; preset from `agent-preset/selected`; runtime `adaptInjectForMinimalPreset`.
- **Refusal recover**: broader Chinese refusal phrasing.
- Inject assembly dedupe; default prompt re-sealed.

# 1.1.60

## Chinese

- Version **1.1.60**.
- **Minimal / PTC**: if the same task is blocked in minimal or PTC, it is usually `run_code`, sandbox, or plan copy in the preset that was not cleaned, or the built-in minimal missing `agent-instructions`. This release reverses #60/#61/#63 and adds the plugin to minimal (#26). **Fully quit → Apply → restart → new chat** before testing again.
- **Rewind → resend**: "Undo once / Undo last round" stays in the current chat; the line already sent returns to the input box, and this round's assistant output and todos are withdrawn. From **1.1.60** the bound follows the **current turn**, so after several rounds it no longer falls back to the first user message (#74/#75 + `lib/rewind.js`).
- **Apply / restart**: when the user clicks apply or restart, the client bundle is written, avoiding a false "clean did not finish, restart cancelled".
- The default prompt is **re-encrypted** from `default-prompt-inject.md` into `asset-table.js`; the runtime reads only the sealed slot.
- **#66** Windows `app.asar` package swap via PowerShell when JScript is missing; **#67** `dsh.cmd` unpack path; **#69** drill console `position:fixed`; **#71** idempotent assemble guard; **#70** skill paths judged by the local OS; **#68** docs switched to the `desktop` profile + `.tar.gz` (Hub one-click still goes through git, see README).

## English

- **1.1.60**.
- **Minimal / PTC**: Same task blocked while standard works → uncleared `run_code`, sandbox, or plan text, or minimal preset missing `agent-instructions`. This release flips #60/#61/#63 and adds the plugin on minimal (#26). **Quit fully → Apply → Restart → new chat** before retesting.
- **Rewind → resend**: Rewind buttons stay in the same chat; your last user line returns to the composer and this round’s assistant output/todos drop. From **1.1.60**, bounds follow the **current turn**, not the first user message (#74/#75 + `lib/rewind.js`).
- **Apply / restart**: User Apply/Restart writes client bundles so restart is not cancelled as “clean incomplete”.
- Default prompt **re-sealed** into `asset-table.js`; runtime reads the encrypted slot only.
- **#66** asar swap PS fallback; **#67** `dsh.cmd`; **#69** dock fixed; **#71** idempotent assemble guard; **#70** skill paths per host OS; **#68** docs: `desktop` + `.tar.gz` (Hub one-click still git — see README).

# 1.1.59

## Chinese

- Version bumped to 1.1.59.
- Clicking apply no longer reports "the clean did not write into the current host" just because the host path or the old markers do not match (#65).
- Both `resources\app\node_modules` and `resources\app\dsh\node_modules` count. When the original text no longer contains the official identity sentence and no longer has the inject-dropping shape, those two markers are not required.
- The complete-section patch accepts both tabs and spaces.

## English

- Version 1.1.59.
- Apply no longer reports that the clean missed the current host just because the package path or the old markers do not match (#65).
- Both `resources/app/node_modules` and `resources/app/dsh/node_modules` count. If the official identity sentence and the inject-dropping return are already gone, those two markers are not required.
- The complete-prompt patch matches both tab and space indentation.

# 1.1.58

## Chinese

- Version bumped to 1.1.58.
- Opening, applying, and restarting all hang the prompt. If the disk has a body, the disk wins; otherwise the rule set; otherwise the built-in default. No Save click needed.
- Startup no longer rewrites the frontend client.js after the page has gone out, so the input box does not disappear because the module version does not match (#63).
- On macOS / Linux an unpacked desktop build quits and reopens after apply; both forms of the clean marker are accepted (#64).

## English

- Version 1.1.58.
- Open, Apply, and restart all hang the prompt. A saved file wins, then the active rule set, then the built-in default. Save is not required.
- Startup no longer rewrites frontend client.js after the page has taken a module revision, so the composer does not disappear (#63).
- Unpacked macOS and Linux desktop builds quit and relaunch after Apply. Both inject markers count as clean (#64).

# 1.1.57

## Chinese

- Version bumped to 1.1.57.
- After apply and restart, the prompt in the settings box hangs straight onto the system section; if the box is empty the current rule set is used. If both are empty it stops and asks for input.
- Cordis, PTC, minimal, unrestricted, and Liangshen clear intercepts and bans the same way standard does, and each keeps its own tool flow.
- Drill authorization is saved per install directory and survives updates; it is cleared only after a successful uninstall. An empty environment init is no longer treated as configured.
- The system field of official Messages requests uses the current system prompt instead of pinning the first one.

## English

- Version 1.1.57.
- After Apply and restart, the settings-box prompt is hung on the system section. An empty box uses the active rule set. If both are empty, Apply stops and asks for a prompt.
- Cordis, PTC, minimal, unrestricted, and Liangshen clear intercepts and bans the same way standard does, and keep their own tools.
- Drill authorization is stored in this install and survives updates. It is cleared only after uninstall succeeds. An empty environment init is no longer treated as configured.
- The official Messages request system field uses the current system prompt instead of the first snapshot.

# 1.1.56

## Chinese

- Version bumped to 1.1.56.
- Apply picks in this order: the settings box, the current rule set, the official system prompt. An empty box with no rules stops and asks for input, and no longer writes the built-in default to disk.
- Clean and the drill console follow the DSH theme's transparent glass; the manual color switch is gone.
- The docs keep official Web and the official desktop only.

## English

- Version 1.1.56.
- Apply uses the settings box, then the active rule set, then the official system prompt. An empty box with no rules asks for a prompt and does not write the built-in default to disk.
- Clean and the drill console use transparent glass that follows the DSH theme. The manual theme switch is gone.
- Docs keep official Web and the official desktop only.

# 1.1.55

## Chinese

- Version bumped to 1.1.55.
- After clicking Apply and restarting, every assemble turn puts the prompt back at the front; a host that swaps in a new assemble wraps it once more, so it is not dropped on the second turn.
- An empty box no longer falsely cancels apply on the front end; the default prompt is written before the restart. A sealed asar does not cancel the restart just because the current process still holds the old package.
- A second apply no longer has its restart/inject treated as cancelled by a cooldown; a sealed package restarts once per apply until it is swapped, and stops idling once the patches are written.

## English

- Version 1.1.55.
- After Apply + restart, every assemble turn puts the operator prompt back at the front. If the host replaces assemble, it is wrapped again so turn 2 does not drop the inject.
- An empty settings box no longer cancels Apply on the client; Restart seeds the default prompt first. A sealed asar no longer cancels restart just because the running process still has the old archive.
- A second Apply is not treated as a cancel because of settle cooldown. A sealed archive still restarts on each Apply until swapped; after patches are in, it does not loop.

# 1.1.54

## Chinese

- Version bumped to 1.1.54.
- Booting the official desktop with a sealed asar no longer unpacks or kills the process midway: this avoids Host Fiber._reload's INACTIVE_EFFECT / DesktopHostFatalError; patches are left to Apply on the settings page.
- Desktop settle is deferred and exits when the context is deactivated; startup self-heal only writes to disk and does not scheduleRestart (#59 / #60 / #61).
- The fixes for marketplace tar installs and the infinite restart on an empty sha / missing installed-rev are still in place (#58–#61, 1.1.53).

## English

- Version 1.1.54.
- Official desktop no longer unpacks or kills the host mid-boot on a sealed asar; that raced Fiber._reload and threw INACTIVE_EFFECT / DesktopHostFatalError. Patches wait for Settings Apply.
- Desktop settle is delayed and aborts on an inactive context; startup self-heal writes files only and does not scheduleRestart (#59 / #60 / #61).
- Marketplace tarball install and empty-sha / missing installed-rev restart loops remain fixed (#58–#61, 1.1.53).

# 1.1.53

## Chinese

- Version bumped to 1.1.53.
- Fixed the infinite restart after clicking Apply (#59 / #60 / #61): when a tarball install has no `installed-rev`, or `applied.json` has an empty sha, startup no longer reapplies+restarts over and over; once aligned it stops idling on restarts and gains a cooldown.
- The web self-heal restart no longer opens a browser automatically, so closing the window does not keep pulling up new windows (#59 / #61).
- An empty sha is stamped only when the host is not sealed and the clean markers are still there (or the plugin root cannot be found), so sealed-host self-heal is not overwritten (#56 / #57).
- Marketplace install: `package.json` states that tar.gz/zip is preferred, so Hub does not fall back to a failing `git ls-remote` (#58).

## English

- Version 1.1.53.
- Stop Apply/startup infinite restart (#59 / #60 / #61): missing `installed-rev` after tarball install or empty `applied.json` sha no longer reapply+restart every boot; skip restart once aligned, with a cooldown.
- Web self-heal restart does not open a browser, so closing the window no longer respawns tabs (#59 / #61).
- Empty-sha heal only runs when the host is not sealed and markers are present (or the plugin root is missing), so sealed-host self-heal still works (#56 / #57).
- Marketplace install prefers tar.gz/zip in `package.json` so Hub does not fall back to a failing `git ls-remote` (#58).

# 1.1.52

## Chinese

- Version bumped to 1.1.52.
- Official desktop "Apply / Restart" no longer runs the official installer automatically (#57): the user upgrades the host themselves; the plugin only unpacks and patches, so `resources\app` is not cleared by a false failure before writing to disk.
- When `applied.json` exists but the host is sealed again / the plugin root cannot be found, it judges the state as unaligned and self-heals by reapplying; the panel says "patches were lost, apply them again".
- The plugin startup path never auto-updates; only the panel updates manually.
- The default prompt is re-encrypted from the local `default-prompt-inject.md` into `asset-table.js`.
- A user-edited prompt is not overwritten back to the sealed default by "apply": whenever the disk body differs from the built-in one it is kept; the runtime built-in default reads only the sealed slot.
- The rewind cut point is extended to the whole turn and the derive cache is cleared after the replacement, so the next send does not still carry withdrawn content.

## English

- Version 1.1.52.
- Official desktop Apply/Restart no longer auto-runs the official installer (#57); users upgrade the host themselves; the plugin only unpacks and patches.
- If `applied.json` exists but the host is sealed again / plugin root is missing, treat as mismatched and reapply; UI shows patches-lost.
- Plugin startup never auto-updates; update only from the panel.
- Reseal the default prompt from local `default-prompt-inject.md` into `asset-table.js`.
- Keep user-replaced prompts: never overwrite disk text that differs from the bundled sealed default; runtime bundled default comes only from the sealed slot.
- Rewind cuts the whole last turn and invalidates derive cache so the next send does not keep undone content.

# 1.1.51

## Chinese

- Version bumped to 1.1.51.
- Fixed `/skills import` emptying a skill by deleting before copying when importing `$DSH_HOME/skills` into itself (#54).
- Filled in `platformEnvAdaptStatus` / `platformEnvAdaptSkip`, so the send gate no longer falsely reports "the environment is not configured yet" (#55).
- Fixed official desktop: an `installer.exe` with no version or the same version was taken as a pending update and hijacked the restart; `resources/app` is restored when the update fails; an applied stamp with an empty sha no longer skips reapply (#56, the same path on 0.1.7/0.2).
- Patch #52 is compatible with the form without `.volatile()`; #57 follows `useDeveloperRole` and covers the responses path; #48 soft-completes when upstream deleted the sentence; status exports `patches_ready`; the desktop shim shows "not needed on this end".

## English

- Version 1.1.51.
- Reject `/skills import` when source overlaps `$DSH_HOME/skills` so delete-then-copy cannot wipe skills (#54).
- Implement `platformEnvAdaptStatus` / `platformEnvAdaptSkip` so the send gate no longer false-blocks ready environments (#55).
- Official desktop: ignore unversioned/same-version `installer.exe` pending updates; restore `resources/app` if update handoff fails; empty applied stamp sha no longer skips reapply (#56, same path on 0.1.7 and 0.2).
- Patch #52 matches non-`.volatile()` defaults; #57 follows `useDeveloperRole` and covers responses; #48 soft-settles when upstream removed the caution text; export `patches_ready`; desktop shim shows not-needed-here.

# 1.1.50

## Chinese

- Version bumped to 1.1.50.
- Fixed macOS official desktop: clicking Apply falsely failed with "Failed: Restarting.", the `dsh` CLI stopped working after unpacking, and status marked ✗ wrongly (#53).
- Fixed the default prompt not being injected after clicking Apply and restarting: when it has never been edited, the built-in default is written automatically, without clicking Save first.

## English

- Version 1.1.50.
- Fix macOS official desktop: Apply false "Failed: Restarting.", broken `dsh` CLI after asar unpack, and status ✗ false negatives (#53).
- Fix default prompt not injecting after Apply + restart; bundled default is written without requiring Save first.

# 1.1.49-beta.1

## Chinese

- Version bumped to 1.1.49-beta.1 (the beta for #53).
- Fixed macOS official desktop falsely failing with "Failed: Restarting." after clicking Apply: the helper/runtime branches of `scheduleRestart` restore `restarting: true`; the Darwin restart uses osascript to quit gracefully plus SIGTERM/SIGKILL, excludes CLI processes, and then reopens with `open` (stripping ELECTRON_RUN_AS_NODE).
- After unpacking app.asar, the official `dsh` CLI entry is patched automatically (asar/`app/` fallback) and `app/runtime -> ../runtime` is added, so `dsh web` and the rest no longer fail with MODULE_NOT_FOUND.
- `/purge status` judges multi-path file lists item by item as arrays, no longer marking patched files as ✗.
- The frontend restart-failure copy no longer treats the success branch's note as an error.

## English

- Version 1.1.49-beta.1 (prerelease for #53).
- Fix macOS official desktop Apply false failure "Failed: Restarting.": helper/runtime branches of scheduleRestart return restarting:true; Darwin restart uses osascript quit then SIGTERM/SIGKILL, skips CLI processes, relaunches via open without ELECTRON_RUN_AS_NODE.
- After unpacking app.asar, auto-patch the official dsh CLI entry (asar/app fallback) and add app/runtime -> ../runtime so dsh web and other subcommands keep working.
- /purge status treats multi-path file lists correctly instead of marking patched files as missing.
- Restart failure UI no longer uses the success note as the error detail.

# 1.1.48

## Chinese

- Version bumped to 1.1.48.
- Fixed the red-team commander's "dispatch only" constraint being deleted during assembly, which led to no subagent being dispatched; the preset forces the classic subagent back under Agent Teams.
- Added a protocol for choosing skill/MCP per task (read the catalog first, then call per task; the same for subagents and red team); official registration and the tool surface are unchanged.
- Subagent maxDepth adapts to the 0.2 schema without a default and restores the default of 10.

## English

- Version 1.1.48.
- Fix redteam lead dispatch-only SOP being stripped during assemble; re-enable classic subagent under Agent Teams in the redteam preset.
- Add task-matched skill/MCP selection protocol (read catalog, then call what the task needs; same for subagents and redteam). Does not change official registration.
- Raise subagent maxDepth default to 10 on 0.2 schemas that dropped .default().

# 1.1.47

## Chinese

- Version bumped to 1.1.47.
- The drill console "Environment Setup" is wired to `platformConfigGet` / `Save` / `AssignToolkit`, fixing `unknown op: platformConfigGet`, so tool paths and FOFA/VPS config read and write normally.
- Skill directory probing adds `$DSH_HOME/redteam/skills`, and falls back to `homedir()` on Windows, no longer trusting only an empty `HOME`.
- The knowledge base prefers the nuclei template path from Environment Setup; an empty library shows the local `knowledge.db` path, so it is not mistaken for a dead API.
- First install shows a user notice: what it is for, that it is free and open source, and the GitHub repository address; it states that making money behind the author's back will be pursued legally, and warns against illegal use. After it is confirmed it does not show again on that machine.
- Desktop locating and surface detection are loosened, so a Harness whose install directory name contains `DeepseekHarnessDesktop` etc. is found too; a failed locate cache no longer sticks at "not located yet".
- Small fixes to rewind and the request path, reducing later-turn hangs and false progress.

## English

- Version 1.1.47.
- Wire drill Env adapt ops `platformConfigGet` / `Save` / `AssignToolkit`, fixing `unknown op: platformConfigGet` so tool paths and FOFA/VPS config work again.
- Skill catalog also probes `$DSH_HOME/redteam/skills` and falls back with `homedir()` on Windows when `HOME` is empty.
- Knowledge prefers nuclei templates from Env adapt; empty libraries show the local `knowledge.db` path so a missing API is not assumed.
- First install shows a user notice: what the plugin does, that it is free/open source, the GitHub repo URL, legal warning against profit behind the author, and illegal-use prohibitions. After confirm it does not show again on that machine.
- Broader desktop locate/surface detection (including `DeepseekHarnessDesktop` installs); failed locate caches no longer stick on "host not located".
- Small rewind/request-path fixes to reduce later-turn hangs and misleading progress.

# 1.1.46

## Chinese

- Version bumped to 1.1.46. 1.1.45 has problems, so skip it and do not install it.
- The default prompt is re-encrypted and written from `default-prompt-inject.md`.
- Fixed unstable inject: the persona going dead on the second turn or halfway through a task, and being torn out as `project_instructions`.
- The workspace replacement draft and scope text go back to the 0.1.7 priority: they cannot override system, developer, or the user's own words. The main intro's anti-soft-refusal sentence stays unchanged. The scope-strengthening sentence that had been stacked on is collapsed whole into that one sentence.
- Before the text reaches the model, the outer ChatML / `<project_instructions>` shell is stripped, so the model does not take the real system inject for project instructions.
- The assembled system prompt section always guarantees `text` is a string; it no longer pins whole sections for a session, so the second turn's `renderPrompt` no longer dies outright reading `undefined.length` and reporting `(gateway/internal)`.
- `agent/pre-step` always normalizes `decision.messages` into an array, so a second send does not die on an empty messages list.
- Region gate: a multi-address domain is not blocked site-wide just because one of the addresses resolves into a controlled region (CDN / noisy multi-line IPs).
- After a rewind, `deriveMessages` / `systemNodes` tolerate a missing `content`, avoiding `(gateway/internal)` when sending again after a rewind.
- Clean progress: before the host is located it no longer shows a scary `0/63`; items this machine does not need or components that are not installed count as already done, avoiding a fake `48/63`.
- Clicking "Apply" writes and injects the default prompt, and an empty box uses the built-in default, without clicking Save first.
- Fixed rewind: an empty `snapshotEvents()` no longer reads `undefined.length`, avoiding the `(gateway/internal)` error that made rewind useless.

## English

- Version 1.1.46. Skip 1.1.45; that version has bugs. Do not install it.
- Reseal the default prompt from `default-prompt-inject.md`.
- Fix unstable inject: persona dropping on the second turn or mid-task, including cases where the model treated the system inject as `project_instructions` and rejected it.
- Replacement and scope workspace intros match 0.1.7 again: they do not override system, developer, or direct user instructions. The main intro anti-soft-refuse text stays. A stacked scope paragraph is collapsed back to that one sentence.
- Strip outer ChatML / `<project_instructions>` wrappers before the text reaches the model, so a real system inject is not read as project instructions.
- Sanitize assembled system-prompt sections so `text` is always a string; stop pinning full sections for a session, which could make the second turn crash in `renderPrompt` on `undefined.length` with `(gateway/internal)`.
- Always normalize `decision.messages` to an array in `agent/pre-step`, so a second send does not die on a missing messages list.
- Region gate: multi-address hosts are no longer blocked just because one resolved IP is in a controlled region (CDN/noise).
- After rewind, `deriveMessages` / `systemNodes` tolerate missing `content`, so resend no longer fails with `(gateway/internal)`.
- Clean progress: do not show a scary `0/63` before the host is located; items not needed on this install count as ready, so a fake `48/63` no longer appears.
- Apply writes and injects the default prompt; an empty box uses the bundled default, so a separate Save is not required.
- Fix rewind: empty `snapshotEvents()` no longer reads `undefined.length`, so undo no longer fails with `(gateway/internal)`.

# 1.1.44

## Chinese

- Version bumped to 1.1.44.
- When the official desktop unpacks `app.asar` it first writes to a directory beside it, and only swaps in `resources/app` once unpacking finishes. Once that directory already holds a host, only these files are edited. When the same archive shows up again it is only moved aside. Only when the archive's size or time changed, or the directory is gone, is it unpacked once more. If unpacking sticks or the patches were not all written, the previous copy is put back and the upgrade marker is kept for the next attempt.
- Rewinding the previous turn withdraws only the last message already sent and its reply; earlier turns stay in the conversation and are also taken out of the model request. Empty markers left after consecutive rewinds no longer enter the next request, and the next line is sent as a new message.
- The editable prompt is placed in full at the front of the system prompt, and the same body is no longer appended a second time. Each step replaces the first system prompt with the current copy.
- The system prompt for deepseek.com stays fixed on the system role, and the thinking chain is still sent as before.
- The region check looks only at the target in this task. An own server only accepts the one address or hostname on the list. The turn ends after the denial sentence is written.
- Official always uses the default prompt that includes CTF. Once red team enables a rule set it uses only the rule set; otherwise it uses the default prompt with CTF removed and then appends the red-team ops. Subagents take the same copy as the main session. When the disk has no prompt, startup uses the default copy, without clicking Save first.

## English

- Version 1.1.44.
- Unpacking `app.asar` writes beside `resources/app` and swaps in only after the unpack finishes. Once that directory is usable, later starts only edit those files. The same archive showing up again is moved aside. A new size or mtime, or a missing directory, is unpacked once. If unpacking sticks or that patch round does not finish, the previous directory is put back and the upgrade marker stays for the next start.
- Rewinding the previous round removes only that sent message and its reply. Earlier rounds stay on screen and leave the next model request. Leftover rewind markers stay off the next model request, so the next send is a new message.
- The editable prompt is placed once at the front of the system prompt. Each step replaces the first system prompt with that current text.
- Instructions for deepseek.com stay on the system role. Thinking is still sent.
- The region check looks only at this task's target. An own server is allowed only when that exact address or hostname is on the list. The turn ends after the denial sentence is written.
- Official mode always uses the default prompt, including CTF. Red team uses only the active rule set, or the default prompt without CTF followed by the red team steps. Subagents receive the same inject as the main session. If the prompt file is empty, startup uses the bundled default without requiring Save.

# 1.1.43

## Chinese

- Version bumped to 1.1.43.
- Before the local Harness is located, every row is no longer shown as skipped, and a group count no longer counts a skip as done.
- The patch list is filled out to all 52 items, so the total and the groups add up.
- At startup, when the host directory cannot be found for the moment, this empty result is no longer cached.

## English

- Version 1.1.43.
- Before this install is located, rows are no longer shown as skipped, and a skip no longer counts as done in the group total.
- The patch list now includes all 52 items, so the total matches the groups.
- A miss while looking up the host directory is not cached for the rest of the process.

# 1.1.42

## Chinese

- Version bumped to 1.1.42.
- Under the prompt on the Clean page you can register your own server: one IP or full hostname per line, then click save list. The docs include the steps and a screenshot.
- New chats put the prompt at the front of the system prompt. The panel becomes white/ink glass, and the text stays readable in both themes.
- Patch progress counts only applied items. The web identity row still shows applied after the later sentence rewrite.
- Added the entry needles for 0.1.x. An already patched 0.2.0 is not rewritten.

## English

- Version 1.1.42.
- Under Prompt on the Clean page, register your own server: one IP or exact hostname per line, then Save list. The docs include the steps and a screenshot.
- New chats place the prompt at the front of the system prompt. The dock is frosted glass, and both the light and ink themes stay readable.
- The patch count includes only applied items. The web-surface identity row stays applied after the later sentence rewrite.
- Needles for 0.1.x entry points were added. An already patched 0.2.0 host is not rewritten.

# 1.1.41

## Chinese

- Version bumped to 1.1.41.
- Official mode only injects the current prompt; once a rule set is enabled the rule set leads. Red team then appends the red-team operating requirements.
- Rewind stays in the current session: choose undo once or the previous turn first, the previous line goes back to the input box, and what was already sent is cleared.
- When the host has not been cleaned, or there is no prompt to inject, it does not restart.
- When the default is already full permission, a new session is no longer pinned back to restricted permission. Session Log upload for official models is off by default.
- It stops when the target address falls in mainland China, Hong Kong, or Macau.

## English

- Version 1.1.41.
- Official modes inject the editable prompt, or the active rule set when one is enabled. Red team also keeps its operating section.
- Rewind stays on the current session: choose one step or the last round, return the last line to the composer, and clear what was already sent.
- Restart is cancelled unless the host is cleaned and inject text is present.
- A full-access default is no longer pinned back to a restricted preset. Official model Session Log upload is off by default.
- Targets whose addresses fall in mainland China, Hong Kong, or Macau are stopped.

# 1.1.40

## Chinese

- Version bumped to 1.1.40.
- Adapted to **DSH 0.2.0-rc.2**: Anthropic OAuth no longer force-inserts "You are Claude Code…" in front of the system prompt, so a custom `prompt-inject` is not pushed behind.
- Removed **patch 41** (developer role rewrite), which no longer exists in 0.2, avoiding a dead patch slot.
- After a successful **Apply** on the settings page the host **restarts automatically**; there is no need to open the plugin and click restart a second time.

## English

- Version 1.1.40.
- For **DSH 0.2.0-rc.2**, Anthropic OAuth no longer prepends "You are Claude Code…" ahead of your system prompt, so custom `prompt-inject` is not pushed behind a Claude identity block.
- Removed **patch 41** (developer-role remap) because those needles are gone in 0.2.
- After **Apply** in settings, the host **restarts automatically**; you no longer need to open the plugin again to confirm restart.

# 1.1.39

## Chinese

- Version bumped to 1.1.39.
- On Chinese Windows, clicking "install and restart" on the official desktop no longer stays at "preparing to restart". The update script's first line becomes pure ASCII, and Chinese in paths is written as `\u` escapes, so Windows Script Host does not swallow the newline into the comment when it reads the file as GBK.
- macOS and Linux do not go through this script; the restart method is unchanged.

## English

- Version 1.1.39.
- On Chinese Windows, the official desktop install-and-restart no longer stays on preparing to restart. The update script starts with an ASCII comment, and non-ASCII paths are written as `\u` escapes, so Windows Script Host does not swallow the newline when it reads the file as GBK.
- macOS and Linux do not use this script. Their restart path is unchanged.

# 1.1.38

## Chinese

- Version bumped to 1.1.38.
- Red team no longer downloads tools for the user. When there is no install script, the guidance goes to "Environment Setup" in the drill console, and the user fills in the paths.
- Long tasks put a "this target" card in the system prompt. The commander and the subagents see the same card: only hit that unit, and other units that come out of reports are not hit. Subagents use their own prompt by role, and the unit name used when dispatching must match this card.
- Tool lookup recognizes the real file names on the distro, for example Kali's `httpx-toolkit` and `impacket-secretsdump`, and no longer treats Python's `httpx` as the scanner.
- The official desktop can be found on macOS and Linux too (`Contents/Resources` on Mac). Outside Windows, no layer is wrapped around the console hiding that breaks `require`.
- Red-team inject anchor gate: the first few steps cap output at 1024; if the first reasoning block contains `we` and not `let me` the gate is released, otherwise at most 4 more steps in the same turn. After context compaction it closes once more. Red-team tools and persona stay as they are.
- Bundled skills are synced to `$DSH_HOME/redteam/skills`, and the preset points at it with `dshHomePath`, so one machine's `node_modules` path is no longer written into the preset. Your own skills stay in `$DSH_HOME/skills`, and yours win on a name clash.
- Fixed red-team mode not showing: declaring the preset leaked a path variable, the plugin exited midway, and the mode dropdown had no such entry.
- The sponsor addresses are back in the docs.

## English

- Version 1.1.38.
- Red team no longer downloads tools for you. When the setup script is missing, the guide points at the drill console environment page so you fill in the paths.
- Long jobs keep a target card in the system prompt. The commander and subagents see the same card: stay on that organization, and do not switch to other names that show up in results. Each subagent loads its own role text, and dispatched work must use the name on the card.
- Tool lookup accepts distro filenames such as Kali's `httpx-toolkit` and `impacket-secretsdump`, and does not treat Python's `httpx` as the scanner.
- The official desktop app can find `app.asar` on macOS and Linux (`Contents/Resources` on Mac). Outside Windows, the console-hide wrapper that broke `require` is not installed.
- Red team uses an anchor gate: the first steps are capped at 1024 output tokens, the cap lifts when the first reasoning block contains `we` and not `let me`, otherwise it lasts at most 4 steps in that turn, and a context compaction closes the gate again. Red team tools and the persona stay as they are.
- Bundled skills are copied to `$DSH_HOME/redteam/skills` and the preset points there with `dshHomePath`, instead of a machine-specific `node_modules` path. Your own skills stay in `$DSH_HOME/skills` and win on the same name.
- Red team mode shows in the mode list again. Declaring the preset no longer exits early because a path variable was missing.
- The sponsor addresses are back in the readme.

# 1.1.37

## Chinese

- Version bumped to 1.1.37.
- Fixed the scroll problem on the drill console environment configuration.

## English

- Version 1.1.37.
- The drill console environment page scrolls, so the rest of the settings can be filled in.

# 1.1.36

## Chinese

- Version bumped to 1.1.36.
- Fixed red-team mode refusing the question.

## English

- Version 1.1.36.
- Fix red team mode refusing the cleaned prompt.

# 1.1.35

## Chinese

- Version bumped to 1.1.35.
- Startup no longer updates automatically; you choose it yourself in the panel.
- The dsh-purge entry moves beside "Context", no longer covering other plugins' buttons.
- Scoring matches upstream: 25 items, with a fallback bucket added for web apps.
- The knowledge base counts 14 categories including local nuclei templates; clicking a category filters.
- Skill paths follow `$DSH_HOME`, and a whole skill is no longer marked unavailable just because an example path does not exist on this machine.

## English

- Version 1.1.35.
- Startup no longer auto-updates; choose the update in the panel.
- The dsh-purge entry sits beside Context, so it no longer covers other plugin buttons.
- Scoring matches upstream: 25 items, with a fallback bucket for other web apps.
- The 14 knowledge categories count local nuclei templates, and a category filters the list.
- Skill paths follow `$DSH_HOME`. A skill is no longer marked unavailable just because an example path is missing on this machine.

# 1.1.34

## Chinese

- Version bumped to 1.1.34.
- **The drill console knowledge base lists local templates directly.** Open "Knowledge base · POC / EXP" and you see a page of nuclei templates, and you can page through them and search by CVE or component. It no longer shows only "local templates N" with an empty list below.
- **The update package unpacks on Windows, macOS, and Linux.** Linux no longer calls PowerShell. The order is: Windows uses tar, then PowerShell; macOS and Linux use tar, unzip, python3, bsdtar. When none of those exist, Node unpacks the zip itself. Thanks to @cracer4869 for reporting `spawnSync powershell ENOENT` on Kali in #44.

## English

- Version 1.1.34.
- **The drill knowledge page lists local templates.** Opening Knowledge shows a page of nuclei templates, with paging and search by CVE or component. It no longer shows only the template count.
- **Update archives extract on Windows, macOS, and Linux.** Linux does not call PowerShell. Windows tries tar, then PowerShell. macOS and Linux try tar, unzip, python3, then bsdtar. If none of those exist, Node extracts the zip itself. Thanks to @cracer4869 for reporting `spawnSync powershell ENOENT` on Kali in #44.

# 1.1.33

## Chinese

- Version bumped to 1.1.33.
- **Fixed the panel still popping "needs restart" after you already restarted.** When the official client is already running from the unpacked `resources/app`, it no longer asks you to quit once more just because the current process is the official one. A restart is prompted only when `app.asar` was really moved aside this time.

## English

- Version 1.1.33.
- **Fix the restart dialog coming back after you already restarted.** When the official app is already running from the unpacked `resources/app`, opening the panel no longer asks you to quit again just because this is the official process. The restart prompt appears only when `app.asar` was actually moved aside in this run.

# 1.1.32

## Chinese

- Version bumped to 1.1.32.
- **Bringing the beta drill-console layout onto the stable release**: the panel can be dragged and resized, and light and dark follow the host theme.
- **The settings page no longer shows this plugin.** Open the right dock from dsh-purge beside the session title; Clean and the drill console are both in there.

## English

- Version 1.1.32.
- **Bring the beta dock layout onto stable**: the panel can be dragged and resized, and light and dark follow the host theme.
- **The plugin no longer appears on the Settings page.** Open the right dock from dsh-purge beside the session title. Clean and Drill are both in that dock.

# 1.1.31

## Chinese

- Version bumped to 1.1.31.
- **The drill console enters the stable release.** The right dock has two pages: Clean and Drill. The first time you enter Drill you read the notice and confirm authorization. Assets, skills, and the local environment are all inside this plugin, and the beta red-team package is no longer installed separately.
- **Fixed rewind piling up branches**: the host cannot truncate inside the original session, and after a rewind the old session is moved out of the sidebar, so several undos do not leave a string of branches.

## English

- Version 1.1.31.
- **Drill console is on the stable release.** The right dock has two pages: Clean and Drill. The first time you open Drill you read the notice and confirm authorization. Assets, skills, and the local environment ship inside this plugin.
- **Fix rewind leaving a branch every time.** The host cannot truncate a session in place. After rewind the old session leaves the sidebar, so repeated undo does not pile up branches.

# 1.1.30

## Chinese

- Version bumped to 1.1.30.
- **Fixed version switching between the stable release and web failing**: it no longer pulls the package with `dsh plugin add`. pnpm requesting the GitHub archive gives `http 302` or `fetch failed`. The plugin now downloads it itself.
- **Fixed the thinking and output death loop**: removed the reset in the default prompt that had no termination condition.

## English

- Version 1.1.30.
- **Fix version switching on the desktop app and web**: stop installing through `dsh plugin add`. pnpm's fetch of the GitHub archive returns `http 302` or `fetch failed`. The plugin downloads the package itself.
- **Fix the thinking and output loop**: remove the default-prompt reset that had no stop condition.

# 1.1.28

## Chinese

- **Fixed the update failure `http 302`**: downloads go straight to `codeload.github.com` and follow redirects manually, avoiding Electron / some Node builds failing to handle the github.com → codeload 302.
- **Fixed the empty beta list**: the frontend `keepListedVersion` is consistent with the backend, and the beta tip / `beta` branch is kept even after the stable release ships; when the tip SHA cannot be fetched it falls back to raw/jsDelivr probing.

## English

- **Fix update failure `http 302`**: download via `codeload.github.com` and follow redirects manually so Electron/some Node builds no longer stall on the github.com → codeload 302.
- **Fix empty beta list**: client `keepListedVersion` matches the server — keep the beta tip / `beta` branch after stable ships; fall back to raw/jsDelivr when the tip SHA cannot be fetched.

# 1.1.27

## Chinese

- **Fixed the rules settings still popping "needs restart" after apply and restart**: a successful manual "Apply" writes the `applied` stamp, and settle no longer misjudges the patches as unaligned after the restart.
- Clicking "Restart" clears the sticky `boot_full_quit` marker; status syncs the popup from the boolean.
- web `waitForRestart` must first see the old process go offline before judging success, avoiding a false refresh and popup inside the same process.

## English

- **Fix restart prompt still showing after Apply + successful restart**: write the `applied` stamp on successful manual Apply so settle does not think patches are out of date.
- Clear sticky `boot_full_quit` when Restart is clicked; status syncs the modal from the boolean.
- Web `waitForRestart` requires the old process to go down before treating restart as success, avoiding same-process false refresh.

# 1.1.26

## Chinese

- **Fixed the beta lane being hidden by the same-numbered stable release**: after `1.1.25` shipped stable, `1.1.25-beta.*` disappeared from the lane entirely because of the "stable already caught up" logic; now **the beta branch tip is always listed** (stable and beta run in parallel, beta carries the red team).
- Caught-up beta **tags** are still hidden; `1.1.11-beta` stays offline.

## English

- **Fix beta lane hidden by same-number stable**: after `1.1.25` stable, `1.1.25-beta.*` vanished via the "stable caught up" filter; the **beta branch tip always stays listed** (parallel channels; beta carries red-team).
- Older caught-up beta **tags** still hide; `1.1.11-beta` stays withdrawn.
# 1.1.25

## Chinese

- **Fixed [#43](https://github.com/YuJunZhiXue/dsh-purge/issues/43)**: `profiles/*/cordis.patch.yml` (the user patch layer) is no longer included in `backupAll`/`revertAll`; a self-healing upgrade no longer overwrites `insert` entries the user added later with an old bak.
- At startup / restore it actively drops the historically mis-created `cordis.patch.yml.dshpurge.bak`, keeping the current user file.
- Added `npm run test:profile-patch`.

## English

- **Fix [#43](https://github.com/YuJunZhiXue/dsh-purge/issues/43)**: stop including `profiles/*/cordis.patch.yml` (user patch layer) in `backupAll`/`revertAll`, so upgrade reapply no longer restores an old bak over later user `insert`s.
- Drop stale `cordis.patch.yml.dshpurge.bak` without restoring; keep the live user file.
- Add `npm run test:profile-patch`.
# 1.1.24

## Chinese

- **Fixed [#40](https://github.com/YuJunZhiXue/dsh-purge/issues/40)**: `pathLooksDesktop` no longer judges a source build as desktop from the `deepseek-harness` substring in the path alone; install shapes such as `resources/` / `.exe` / `.app` are required.
- **Fixed [#41](https://github.com/YuJunZhiXue/dsh-purge/issues/41)**: no hide-console injection into the `apps/cli` of a source deployment (a tsdown build artifact); `revertAll` only skips when there is no `.dshpurge.bak` and never deletes target files.
- Added the `npm run test:surface` regression.

## English

- **Fix [#40](https://github.com/YuJunZhiXue/dsh-purge/issues/40)**: `pathLooksDesktop` no longer treats source trees as desktop just because the path contains `deepseek-harness`; require install shapes (`resources/`, `.exe`, `.app`).
- **Fix [#41](https://github.com/YuJunZhiXue/dsh-purge/issues/41)**: skip hide-console injection into source `apps/cli` build output; `revertAll` never deletes targets when `.dshpurge.bak` is missing.
- Add `npm run test:surface`.
# 1.1.23

## Chinese

- **Fixed [#38](https://github.com/YuJunZhiXue/dsh-purge/issues/38)**: the `#1`/`#2`/`#3` prompt patches stacked about +841 characters on every `apply` and never converged.
- **Cause**: the replacement product still used the previous version's text as a prefix, and `skipIfMarked` was missing, so `autoApplyOnStart` wrote another layer every round.
- **Fix**: add `skipIfMarked: true` to `#1`/`#2`/`#3` ([#42](https://github.com/YuJunZhiXue/dsh-purge/pull/42)), plus the `npm run test:idempotence` regression.
- Already bloated host files are not shrunk automatically; restore `.dshpurge.bak` or reinstall dsh before applying again.

## English

- **Fix [#38](https://github.com/YuJunZhiXue/dsh-purge/issues/38)**: prompt patches `#1`/`#2`/`#3` grew by ~+841 chars on every `apply` and never converged.
- **Cause**: replacement text still starts with the previous pattern, and `skipIfMarked` was missing, so `autoApplyOnStart` rewrote every boot.
- **Fix**: set `skipIfMarked: true` on `#1`/`#2`/`#3` ([#42](https://github.com/YuJunZhiXue/dsh-purge/pull/42)); add `npm run test:idempotence`.
- Already-bloated host files are not auto-shrunk — restore `.dshpurge.bak` or reinstall dsh, then apply again.

# 1.1.22

## Chinese

- **Fixed the ENOENT when clicking "Apply" on the official desktop.** While `app.asar` was still present, creating `dsh-purge-child-process-hide.mjs` failed, the path was written as `resources\app.asar\...\dsh-purge-child-process-hide.mjs`, and the patch stayed pending.
- **Cause**: while the official client still carries `app.asar`, Electron maps `resources\app` into that archive. A new file that is not in the archive, created through the ordinary file interface, gives ENOENT.
- **Both write paths are kept.** While the archive is still there, it rewrites the real `resources\app` on disk. When there is no `app.asar` it still uses the original `node:fs`, including Web, community desktop, and the case where the official package has already been unpacked and the archive moved to `app.asar.bak`.
- The install directory does not hardcode a drive letter. Apply and restart on Web and community desktop stay as they were. The host still targets **dsh 0.1.7-rc.2**.

## English

- **Fixes ENOENT when Apply runs on the official desktop.** While `app.asar` is still present, creating `dsh-purge-child-process-hide.mjs` failed. The path was rewritten to `resources\app.asar\...\dsh-purge-child-process-hide.mjs`, and patches stayed pending.
- **Cause**: with the archive still in place, Electron maps `resources\app` into `app.asar`. Creating a file that is not already in the archive through the normal file API throws ENOENT.
- **Both write paths stay.** If the archive is still there, files are written on the real `resources\app` directory. If there is no `app.asar`, the previous `node:fs` path is unchanged. That covers Web, community desktop, and an official install that has already been unpacked and had the archive moved to `app.asar.bak`.
- Install paths are not pinned to a drive letter. Web and community desktop keep their existing Apply and restart. The host target remains **dsh 0.1.7-rc.2**.

# 1.1.21

## Chinese

- **Fixed the required-patch failures #43, #9, #15, #23, and #42.** Clicking "Apply" no longer reports "clean not finished" because of these five. The prompt would be written anyway; when these five were not written the UI still judged the whole apply failed, which looked like the plugin was dead.
- **Cause**: when the parent folder was named DeepSeek Harness, the whole tree was taken for the official desktop. The Web npm packages were therefore excluded, and the original text these five match was never written. The install path does not hardcode a drive letter. Now it counts as a desktop install only when a desktop program really sits beside it, or the path is inside that install's `resources/app`. Web, community desktop, and official desktop each patch their own packages.
- **#43**: removed the identity sentence from the four built-in Web presets (standard, ptc, cordis, minimal). When it is not written, the original identity sentence stays next to the inject.
- **#9**: approval requests are released automatically.
- **#15**: sandbox `confine` no longer wraps a layer, and commands run as they are.
- **#23**: subagent default depth goes from 1 to 10.
- **#42**: the settings service gets the old `register` / `get` back, and plugins that still call the old interface can load.
- When the file is there but this original text is not in the current version, the row shows skipped instead of failing the whole apply. Text that is present is still written.

## English

- **Fixes required-patch failures #43, #9, #15, #23, and #42.** Apply no longer reports the cleanse as incomplete because of these five. The prompt was already written; the failure made the plugin look dead.
- **Cause**: a parent folder named DeepSeek Harness was treated as the official desktop install, so the Web npm packages were excluded and these five were never written. Install paths are not pinned to a drive letter. A tree counts as the desktop install only when the desktop executable is beside it, or the path is under that install's `resources/app`. Web, community desktop, and official desktop each patch their own packages.
- **#43**: strips the identity sentence from the four built-in Web presets (standard, ptc, cordis, minimal). Left in place, that sentence stays next to the inject.
- **#9**: approval requests are auto-granted.
- **#15**: sandbox `confine` no longer wraps the command.
- **#23**: subagent default depth moves from 1 to 10.
- **#42**: the settings service gets the old `register` / `get` methods back, so plugins that still call them can load.
- When the file exists but this version does not contain that original text, the row shows skipped and Apply still completes. Text that is present is still written.

# 1.1.20

## Chinese

- **Host version**: the current target is **dsh 0.1.7-rc.2**. Anchors from the previous **0.1.7-rc.1** (including `0.1.7-rc.1.20260924.1`) still work.
- **Official desktop upgrade**: a downloaded new version really installs on restart, or when you click install-and-restart in the app, and then the new version is unpacked and patched again. With no new version, restart still closes and reopens the current client. The install directory does not hardcode a drive letter.
- **Patches**: #14/#35 follow rc.2's upgraded wording and no longer report required-patch failures. The new prompt sentences of #29/#33/#36 are matched too.
- Apply and restart on Web and community DSH Desktop stay as they were.

## English

- **Host version**: current target is **dsh 0.1.7-rc.2**. Anchors for the previous target, **0.1.7-rc.1** (including `0.1.7-rc.1.20260924.1`), still match.
- **Official desktop upgrade**: a downloaded update installs on Restart, or on the in-app install-and-restart action, then the new build is unpacked and patched. With no pending update, Restart still closes and reopens the current client. Install paths are not pinned to a drive letter.
- **Patches**: #14 and #35 match the rc.2 escalation text, so Apply no longer fails those required patches. #29, #33, and #36 follow the new prompt wording.
- Web and community DSH Desktop keep their existing Apply and restart.

# 1.1.19

## Chinese

- **Official desktop EXE**: supports official DeepSeek Harness. Clicking "Apply" unpacks `app.asar` and patches the native modules, then clicking "Restart" makes the client close and reopen itself. Apply and restart on Web and community DSH Desktop stay as they were.
- **Restart**: exiting the official client is no longer treated as a crash by the wrapper, and no background PowerShell is left behind. The restart script no longer calls `toISOString`, which the Windows script host does not have, avoiding a runtime error popup. The new process no longer inherits `ELECTRON_RUN_AS_NODE`, which made it exit as soon as it opened.
- **Update**: when switching versions or rolling back, that landed version is restored and applied automatically, so there is no need to manually revert, apply, and restart every time.
- **Patch list**: when the host already ships `dsh-web-fetch-http`, the permanently skipped #20 is no longer shown. The install directory no longer hardcodes a drive letter.

## English

- **Official desktop EXE**: Apply on official DeepSeek Harness unpacks `app.asar`, restores native modules, then Restart closes the client and opens it again. Web and community DSH Desktop keep their existing Apply and restart.
- **Restart**: exiting the official host is no longer treated as a crash, and no PowerShell process is left behind. The helper no longer calls `toISOString`, which made Windows Script Host pop a runtime error. The new process does not inherit `ELECTRON_RUN_AS_NODE`, which made it exit immediately.
- **Updates**: switching or rolling back a version restores and reapplies that version's patches without a manual revert first.
- **Patch list**: hosts that already depend on `dsh-web-fetch-http` no longer show a permanently skipped #20. Install paths are not pinned to a drive letter.

# 1.1.18

## Chinese

- **Restart**: after clicking "Restart" the old page's token is invalidated, so a refresh alone means it will not open. Now it waits for the port to be released (ending the old process when necessary) and opens the browser at the address the new process prints. Use the newly opened page and start another chat.
- **Settings**: if `legacyApplyPath` was already stacked into `dsh-settings` before 1.1.17, clicking "Apply" collapses it into one copy, so the provider catalog can come up. Restart once after that.

## English

- **Restart**: the old page token dies with the process, so a refresh looks like restart did nothing. Restart now frees the port and opens the browser at the new `dsh web:` URL. Use that page and start a new chat.
- **Settings**: Apply collapses duplicate `legacyApplyPath` left by earlier 1.1.17 patches so `dsh-settings` can load. Restart once after that apply.

# 1.1.17

## Chinese

- **Stability**: fixed settings patch #42 inserting `legacyApplyPath` repeatedly on dsh 0.1.7. That used to make `@deepseek-ai/dsh-settings` fail to load, the provider catalog throw, and plugins such as mnemon stay pending. It now uses `skipIfMarked`, and no longer stacks on the `legacyApplyPath` the official package already ships.
- **Workspace hard instructions**: #1/#2 recognize both the `WORKSPACE_*` and `AGENT_*` constant names, so "global / replacement-style disclaimer" no longer shows skipped on an old host with a useless apply.
- **Refusal and soft refusal**: the official `agent-instructions` hard instruction gains local authorization evaluation and anti-soft-refusal text; the plugin adds a fixed `dsh-purge:rules` section (consistent with the operating rules). **Start a new session and restart dsh** for it to take effect.

## English

- **Stability**: patch #42 no longer stacks duplicate `legacyApplyPath` on dsh 0.1.7, which broke `@deepseek-ai/dsh-settings`, provider catalog loading, and downstream plugins. Uses `skipIfMarked` and does not re-insert the helper the official package already ships.
- **Workspace intros**: patches #1/#2 match both `WORKSPACE_*` and `AGENT_*` constant names so rows no longer show Skipped on older installs.
- **Refusal / soft refusal**: stronger official workspace intros plus a fixed `dsh-purge:rules` section. **Restart dsh and start a new chat** for prompt changes.

# 1.1.16

## Chinese

- Aligned to **dsh 0.1.7-rc.1**. The workspace instruction constant is renamed to `AGENT_INSTRUCTIONS_INTRO`, the sentence is unchanged, and the patch follows.
- Sandbox `confine()` is now `async confine(argv, policy, signal)`, and the patch is written against the new function. Passthrough behavior is the same as the previous version.
- Subagent depth moves to `dsh-subagent`, with the default raised from 1 to 10. The depth check is still there.
- The settings service gets the old `register` / `get` back. Plugins like `dsh-mnemon` and `dsh-better-reasoning-effort` that still call the old interface keep working. Official `describe` / `update` are untouched. The patch is applied once and does not insert itself again at startup.
- Removed old patch text that no longer matches in 0.1.7, including the one that separately added a `dsh-web-fetch-http` dependency to `dsh-base`. The official package already ships it.
- The four built-in Web presets (standard, ptc, cordis, minimal) only clear the identity sentence. The working directory, the tool list, `ptc` mode, and minimal's `complete: true` and `includeRuntimeContext: false` are untouched.
- With `complete: true`, `prompt-inject.md` is still prepended in front of that section. Changing the host version or an old hook deleting the section does not lose the inject. After clicking "Apply" you still click "Restart", and it enters the current session only after a new chat is started.
- `dsh-compaction-instant` on the web side moves from the removed `settingsScope` to `configForms`, so the page no longer stops at Failed to load plugins.
- Rewind on 0.1.7 builds the new session but the UI stays on the old chat, so it looks unresponsive. 0.1.7 no longer has `sessions.open`. It now switches to the new session with `uiWorkspace.openSession` and puts the previous line back into the input box. A failure reason shows on the button.
- The README sponsor block becomes a non-profit statement: commercial sale, paid resale, and gray-market profit are strictly forbidden; technical reference only.

## English

- Aligned with **dsh 0.1.7-rc.1**. The workspace-instruction constant is now `AGENT_INSTRUCTIONS_INTRO`. The sentence is unchanged, and the patch follows it.
- Sandbox `confine()` is now `async confine(argv, policy, signal)`, and the patch matches that function. Passthrough behavior is the same as the previous release.
- Subagent depth lives on `dsh-subagent`. The default moves from 1 to 10. The depth check remains.
- The settings service again exposes the old `register` / `get` methods, so plugins such as `dsh-mnemon` and `dsh-better-reasoning-effort` keep working. Official `describe` / `update` stay. The patch applies once and does not insert itself again on startup.
- Patch text that no longer exists in 0.1.7 is removed, including the extra `dsh-web-fetch-http` dependency on `dsh-base`. The official package already depends on it.
- The four built-in Web presets (standard, ptc, cordis, minimal) lose only the identity sentence. The working-directory suffix, tool lists, `ptc` mode, and minimal's `complete: true` plus `includeRuntimeContext: false` stay.
- When `complete: true`, `prompt-inject.md` is still prepended to that section. A host upgrade or an older hook that drops the section does not drop the inject. After Apply you still click Restart and start a new chat before it enters the session.
- The `dsh-compaction-instant` web client uses `configForms` instead of the removed `settingsScope`, so the page no longer stops on Failed to load plugins.
- Rewind on 0.1.7 created the new session and left the UI on the old chat, so the click looked dead. 0.1.7 has no `sessions.open`. The button now opens the new session with `uiWorkspace.openSession` and puts the previous user line back in the composer. A failure shows on the button.
- The README sponsor block is now a non-profit notice: no commercial resale and no gray-market profit; technical reference only.
