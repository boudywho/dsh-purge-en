# 1.6.65 Maintenance Record: #18/#19 Toggles

## Why They Are Not On by Default

Both patches cancel context protection rather than a gate:

| Patch | Effect | Benefit | Cost |
|---|---|---|---|
| #18 REPEAT_TOOL_REMINDER_DISABLED | Turns off the repeated-call reminder | Cleaner prompts in tool loops | The model may retry the same spot repeatedly |
| #19 TOOL_RESULT_PRUNER_DISABLED | Turns off 8192-character tool result pruning | The model sees the full output | Tool output occupies context over time, hitting the ceiling sooner / costing more |

## State Semantics

- `disabled`: not listed in `tuning.extraPatches`; `patchStatusReady("disabled") === true` (this is a choice, not a failure).
- Self-check `tallyPatchStatus.disabled` counts into `not_applicable` and does not enter the required denominator.
- `patchDrift` skips disabled and does not report drift.
- Apply summary: `disabled` counts as a soft pass in `ALWAYS_SOFT_STATUSES` and does not enter `failed`, so the panel no longer renders "turned off by choice" in red; genuine failures such as `write_failed` and anchor mismatch are still counted as before.

## Acceptance

- `test/opt-in-patches.test.mjs`: refuses to write by default, writes and flips state after an explicit enable, tuning dedup filtering; it also asserts that disabled is a soft pass in the apply summary while genuine failures such as `write_failed` still go to `failed`.
- Real-machine flow: `patches enable 19` → apply to the isolated rc.5 tree → status applied; `patches disable 19` → status disabled.
