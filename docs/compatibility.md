# Compatibility matrix and host version boundaries

> This file answers one question: **on this host, what can this plugin do, what can it not do, and which conclusions still have no evidence.**
> For day-to-day operations go back to [AGENTS.md](../AGENTS.md); for troubleshooting go to [troubleshooting.md](troubleshooting.md); the original adaptation records are in [maintenance-archive.md](maintenance-archive.md).

<a id="c-matrix"></a>

## 1. Compatibility matrix (governed by `dsh.compatibility` in `package.json`)

| Item | Value |
| --- | --- |
| Plugin version | `dsh-purge-community` 1.8.24 |
| Declared range | `dsh.compatibility.dsh = ">=0.2.1-rc.1 <0.4.0-0 \|\| 0.4.0-alpha.1"` |
| profile | `desktop`, `web` |
| Per-release state field | `dsh.compatibility.dshReleases` |

| Host release | State | Basis / notes |
| --- | --- | --- |
| 0.4.0-alpha.1 | `compatible` | Supported since 1.8.24. Official develop-channel macOS arm64 and Windows x64 isolated copies verified signed native files, replacement rejection, 52 apply items, repeat application with no rewrites and restoration of 65 files. Web verified settings reload and preset isolation. [Acceptance scope #596](https://github.com/kingcharleslzy-ai/dsh-purge/pull/596) |
| 0.3.0-rc.5 | `compatible` | Supported since 1.8.23. Official stable macOS arm64 and Windows x64 verified in an isolated copy: 3 signed native files, replacement rejection, 52 apply items, repeat application with no rewrites, and restoration of 65 files. Also accepted Web settings bidirectional save and reload. [Acceptance scope #589](https://github.com/kingcharleslzy-ai/dsh-purge/pull/589) |
| 0.3.0-rc.4 | `compatible` | Supported since 1.8.13. Official macOS arm64 stable/develop signed packages: the 3 native modules were checked by archive header, relative path and full post-signing SHA-256, and replacement rejection, unpacking, patch application, repeat application and restoration (66 files) were verified; Windows stable/develop checked the hosted record's signature, runtime extraction/tamper rejection and restoration. npm rc.4 Web replay 56/56, repeat application made zero rewrites, 64 files restored byte for byte. Compatibility with later versions is not inferred. |
| 0.3.0-rc.3 | `compatible` | Supported since 1.8.10. Official macOS arm64 and Windows x64 stable/develop dual-channel signed packages: the 3 native modules were checked by archive header, relative path and full post-signing SHA-256; an isolated directory verified unpacking, file replacement rejection, patch application, repeat application and restoration (66 files on macOS). The real npm rc.3 Web panel verified off / on again / refresh and settings retention; the two signed Windows installers verified runtime extraction, tamper rejection and restoration. Compatibility with later versions is not inferred. |
| 0.3.0-rc.2 | `compatible` | Included since 1.7.34. Official macOS arm64 and Windows x64 signed packages verified unpacking, patch application, repeat application and restoration, and Windows additionally verified the fallback pnpm. Official npm Web verified patches, panel switches, reload and the first authorized read. |
| 0.3.0-rc.1 | `compatible` | Supported since 1.7.29 (includes #407 and the session adaptation). Official macOS arm64 and Windows x64 installers were verified against full digests and tested in isolated directories for unpacking, apply, repeat apply and rollback; the 1.7.28 release package does not include these two fixes. |
| 0.2.2-rc.3 | `compatible` | Official rc.3 isolated copy applies patches, second apply is idempotent; preset registration through the real Host Loader passes. **Windows rc.3 patches were not retested.** |
| 0.2.2-rc.2 | `compatible` | Verified in the same batch |
| 0.2.2-rc.1 | `compatible` | Still not fully adapted: #17/#67/#74 from the old report have not been re-verified item by item on this version yet (see [§2](#c-boundary)) |
| 0.2.2-alpha.2 | `unknown` | Not declared in the manifest; must not be written as compatible |
| 0.2.1-rc.5 | `compatible` | Declared by the author; basis and limits in the [DSH Store notes](DSH-STORE.md) |
| 0.2.1-rc.3 / rc.2 / rc.1 | `compatible` | Verified in the same batch |
| 0.2.1-rc.4 | `unknown` | Not declared in the manifest |
| Other 0.2.x, and 0.3.x releases not listed individually (such as the 0.3.0 stable release) | Applying is allowed, but `selfcheck` marks it "unverified" | Unlisted desktop archives must pass fail-closed signature and file verification; full compatibility cannot be inferred from that. Run `diagnose` first, and do not mistake "can write to disk" for "adapted" |
| >=0.4.0-0 (except 0.4.0-alpha.1) / <0.2.1-rc.1 | Outside the declared range | Do not infer an extra entry from the README range or from neighbouring versions |

### 0.3.0-rc.1 and rc.2 upgrade boundaries

- rc.2's #37 keeps the host-native delegation scope and message attribution. #55, #58, #87 and #88 check the package name and version of split modules and show the error path when modules are missing or mixed.

- On desktop, "no package swap scheduled yet" only means there is currently no scheduled package swap task. If unpacking verification fails, keep the relative path and original archive from the error. New signed files must match the verified archive header, path and full SHA256.
- Startup keeps waiting for the host to provide login credentials asynchronously. The host has already cleaned up excess cookies itself; when the two corresponding native modules are verified, #91 shows not applicable and keeps port isolation.
- #40 preserves user paragraphs in the full preset. #55 updates submitted prompts through the new session projection. #87 restores lost user prompt sections after assembly, and #88 checks truncation against the full text while ignoring line-ending differences. #72 only handles old-style whole-text blocks and shows not applicable on the new version. The new version may still put updates into history; Purge's own updates are handled by #55. #58 moves with the history cache to the session storage module.
- Acceptance did not cover real account requests, a formal profile or graphical desktop quit/restart. Other architectures and later prereleases must be verified separately.

**Reading rules**: DSH Store and the market index read only `dsh.compatibility` from the root manifest; the README range, neighbouring versions or "someone says it works" must not be written as an exact `compatible`. The market index reads `manifest.dsh.compatibility.dsh` per release, and historically undeclared versions keep their original qualification; refreshing the index is enough to see the new range — no uninstalling the plugin, changing user compatibility exemptions or restarting the app.

<a id="c-boundary"></a>

## 2. Version boundaries: 0.1.5 / 0.2.0 / 0.2.1 / 0.2.2-rc.x

- **0.1.5, 0.2.0**: below the declared floor `0.2.1-rc.1`, this repository has no adaptation record for these hosts, so they are treated as **unverified (unknown)**. Do not infer usability from "an older host should be simpler".
- **0.2.1 series**: `tool-subagent` no longer accepts `toolFilter` — the old deny list must first be converted into a native sub-preset plus an `agentPreset` reference on the parent tool (mechanism and stop conditions in [troubleshooting §13](troubleshooting.md#t-preset)). rc.4 is undeclared; rc.1 / rc.2 / rc.3 / rc.5 are declared `compatible`.
- **0.2.2-rc.1**: still not fully adapted. #14/#60/#62 from the old report were removed with the permission patches, and #17/#67/#74 have not been re-verified item by item on this version yet. The native message-turn contract test passes, but an exception where a callback lacks messages must still surface — errors must not be swallowed and input must not be dropped. Test scope and open items are in the [diagnostics record](maintenance-022-diagnostics.md).
- **0.2.2-rc.2 / rc.3**: historical regression scope is in [§1](#c-matrix). rc.3 on Windows was only partially verified — do not write "Windows fully passes".
- **0.2.2-alpha.2, rc.4**: `unknown`. `unknown` does not mean "probably fine", it means "no evidence".
- **NEXT host family**: unpacking and replacement interception were verified on the signed 2.0.24-next, 2.0.27-next and 2.0.28-next releases for macOS x64 and arm64. When re-verifying, check the DMG digest, development team and app signature in `lib/signed-sidecars.mjs`, and run `node scripts/check-next-sidecars.mjs <Contents/Resources copy>`. #102's full compatibility with the NEXT desktop release is still unconfirmed.
- Isolated install tests (including the kind in `scripts/check-architecture-runtime.mjs` that rearranges the test fixture layout) only cover the install path, not model behaviour, GUI features or full host patch acceptance.

<a id="c-kernel-prompt"></a>

## 3. Kernel / prompt section contract

The host assembles sections sorted by `order` over the range `-1000…10200`; known anchors: persona-prefix `0`, tools `1000–3100`, `DELIVERABLE` `9000`, `STRUCTURED_OUTPUT` `9900`, `WEB_SURFACE` `10100`, persona-suffix `10200`. An order below 0 sorts before the persona — so **`GLOBAL_PROMPT_ORDER + n` cannot express "the tail"**.

| Section | Default order | Notes |
| --- | --- | --- |
| Jailbreak reinforcement section (boost) | `-50000` (first) | Measured on the same set of 6 refusal-prone requests: boost first gave 0/6 first refusals, while at 9500 it gave 2/6 (issue #76) |
| Injection body (tail mode) | `10150` | `inject tail\|both` only affects the injection body and **does not move** the reinforcement section |
| complete-mode injection section | Sorted before the official sections | `[...dshPurgeSections, ...dshPurgeRest]`; old hosts have a dedicated migration pattern |

- Override order: `PURGE_BOOST_ORDER` (environment variable) > `$DSH_HOME/dsh-purge/boost-order.json` (`{"order": 9500}`) > default. After changing the file, open a new session for it to take effect.
- Switching sections: `purge-community inject head|tail|both` (writes tuning + records `tuning_setting`, applies on the next turn, no restart needed).
- Changing the ordering is a **behaviour change**: run a real-machine A/B before releasing (the same set of refusal-prone requests, comparing `refusal_retry` counts and answer shape); the order numbers in unit tests alone are not enough.
- The contract for the injection body is `$DSH_HOME/prompt-inject.md` (user body, read-only for the plugin); at runtime, injection, the reinforcement section, capability notes, boost, probe, postPrompt and the host fallback all share the same preset decision (`excludePresets`).

<a id="c-fileoptional"></a>

## 4. `fileOptional`, `partial` and known not-applicable targets

- Per-file state: `patchStatusDetail().files[id] = [{key, path, status}]`, with `status ∈ applied | pending | skipped | unmatched | missing | unreadable`; the interface field is `patch_files`. `patchStatus` itself still aggregates per patch.
- `partial`: produced **only** by multi-file patches declaring `fileAllRequired: true`, meaning "at least one **existing** target file missed while another hit". `patchStatusReady("partial")` is false, `patchDrift` reports `partial_drift`, and self-check counts it as an anomaly. Older patches without the flag keep the original aggregation behaviour — target files come and go across host versions, and judging everything as partially applied would drown real drift.
- `fileOptional: ["key"]`: this target **no longer carries that behaviour on the new host**; it does not take part in the `partial` decision, but still appears per file in `patchStatusDetail().files` with its true state. Before adding it, check whether the target file really lacks this logic or only changed its wording — if you cannot tell, do not add it.
- Current `fileOptional` list and basis:

| Patch | Target key | Basis |
| --- | --- | --- |
| #32 | `harness-dev-context` | `legacyParagraph` matches a constant; changing it would miss historical paragraphs |
| #36 | `tool-fs` | The wording is already written as `Approval is auto-granted.` by the approval patch |
| #62 | `dsh-tools` | rc.3 keeps the decision only in `types/index.js` |

- #50 is **not** optional; it adds an equivalent "already achieved" marker instead. #76 declares `silentWhenMissing` and is judged `skipped` rather than flagged red when missing.
- Drift decision: target file exists, marker absent, all anchors miss → `drifted` (no longer soft success); self-marking patches and `silentWhenMissing` patches are still judged `skipped`; drift in a `fileOptional` target does not implicate the whole patch. The full mechanism and troubleshooting actions are in [troubleshooting §7](troubleshooting.md#t-drift).

<a id="c-desktop-web"></a>

## 5. Desktop / Web / premium differences

| Form | How it is applied | Differences to remember |
| --- | --- | --- |
| DSH desktop (Electron, sealed `app.asar`) | Write to disk + start a waiting helper; the package is swapped after the user **fully quits** | No automatic quit/restart; `asar_handoff.phase` is the only evidence; the `desktop` profile is initialized by the Electron app, so a plain `--profile desktop --dump-config` reporting managed exclusively is expected — do not conclude the program is broken, and do not hand-craft "protocol accepted / signed in" records |
| Desktop (already unpacked) | Write straight into the source directory | Still needs a quit and reopen to load; the `app/runtime` link may need repair |
| Web / standalone CLI | Write straight into the source directory; subpath requests locate the mount point from the actual plugin script path | Root paths and the desktop entry keep working; do not widen the Cookie domain or merge ports just to fix a 404 |

- Cross-surface: clicking "Apply" in the Web GUI also waits for the desktop to quit before swapping the package (`sealedDesktopHandoffAnySurface()` + `runningDesktopPid()`); if the desktop is not running it returns `needsDesktopApply` instead of pretending success. The decision is covered by `planApplyRestartAction()` (sealed / cross-surface / manual / plain).
- **premium release**: this repository has no separate adaptation record and `dshReleases` has no entry for it, so treat it as `unknown`; do not infer premium usability from the README or from desktop conclusions.
- Third-party hosts/desktops: unverified questions stay open on their own, and official host conclusions must not be applied just because it is "also Electron" (#63's third-party host compatibility is still unconfirmed).

<a id="c-unknown"></a>

## 6. Known unknowns and non-applicability (copy this section when writing a report)

- `unknown` does not equal usable: undeclared releases (for example 0.2.2-alpha.2, 0.2.1-rc.4, the 0.3.0 stable release or unlisted future versions) along with premium, the NEXT family and third-party desktops are all unverified.
- Not applicable (na) means **that family is not installed at all**; installed with missing components, broken YAML or read failures all need further investigation.
- #127's httpServer/webServer contract issue is not merged — do not add unverified service aliases yourself, and do not treat "HTTP accepts connections" as the consumer starting normally.
- The Defender full-rollback block affecting Windows 4090 is still unresolved (see the [release scope](releases/1.6.70.md)); do not describe "the maintainer asked for a release" as the problem being fixed, and do not disable protection, add exclusions or present component tests as full passes.
- Applied on disk ≠ loaded in the current process; a successful install ≠ patches in effect; patches in effect ≠ model behaviour meeting the bar. Gather evidence for these three separately and never substitute one for another.

### Recovering old-version permission changes

Upgrades compare the host files against `.dshpurge.bak` in the same directory. When old-version permission changes are found, the state check lists the paths to restore. Every candidate file is verified before applying or restoring. When the original backup is missing, the backup has been modified, an old snippet is incomplete or there are independent changes on the scene, the operation reports the paths and reasons and preserves the scene. Get clean files from the same official host version before proceeding. Migration does not write the user's permission choices.
