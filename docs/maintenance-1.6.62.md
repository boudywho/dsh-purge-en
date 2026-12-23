# 1.6.62 Maintenance Record

## rc.5 Evidence

- Source: `https://download.deepseek.com/dsh-desk/bin/mac-arm64/deepseek-harness-0.2.1-rc.5-mac-arm64.zip` (nightly feed, 2026-10-29).
- Method: extract `app.asar` + `app.asar.unpacked` and run `patchDrift` over the whole `@deepseek-ai` tree: `checked 82 / drifted 0`; `optionalDrift` only #76 (the preset body needs no handling); `missing` only third-party targets.
- Desktop shell: after placing the app directory as `Resources/app`, #45/#46/#82/#83/#84 are all appliable.
- Boundary: source-level zero drift + real replacement verification; runtime behavior still requires the user to run `selfcheck`/`diagnose` after updating.

## Basis for the #107 Decision

- `lib/identity.js` keeps only `<|im_start|>system:`; `<|im_end|>` appears only in the delete branch of `stripChatmlTags`.
- Host tree `@deepseek-ai/*` search: `im_start`, `im_end`, `project_instructions` all appear 0 times.
- The reporter's log `anchorApplied=false 653/653`, `policy=fallback` is consistent with "the host has no ChatML anchors".
- Rules: paired envelopes are kept; a one-sided open tag is deleted; the `<project_instructions>` close stays unchanged.

## #91 / #92 Source

Taken from two patches in `lib/core.js` and the `client-connection` target of PR #113; that PR's duplicate release and rewritten release notes were not adopted.
