# 1.6.64 Maintenance Record: Capability Audit and the expect Contract

## Audit Basis

- The patch table was checked entry by entry against real-machine 0.2.1-rc.5 via `patchStatusDetail`; layered counts are in the release notes.
- Aligned with upstream 1.1.83 by **name**: 82 vs 82, with 72 replacements matching verbatim; the 6 differences (WEB_SURFACE_IDENTITY_NEUTRAL, COMPLETE_PROMPT_KEEP_INJECT, WEB_SURFACE_PROHIBITION, REWIND_DROP_SENT_ON_APPEND, DEEPSEEK_SYSTEM_ROLE, HUNG_PROMPT_LF_NEEDLE) are all migrations or rc fixes added on our side.
- 4 entries are upstream-only: #18/#19 (context protection, not gates), #85/#86 (steering, already covered by #90).

## expect Contract

- Declaration: `{ pattern, replace, expect: 1 }`; both literals and regexes are checked; 0 occurrences also counts as a mismatch.
- Apply path: `hitMismatch` → `notFound += 1`, `lastError = hit_mismatch:expected!=actual`, no disk write.
- Real-machine probe: prefer reading `.dshpurge.bak` (the unpatched original) and count occurrences of the literal anchor; >1 means failure.

## Why #18/#19 Are Still Not Enabled

They are not gate patches but turn off the host's quality protections: the repeated-call reminder and tool result pruning (8192-character threshold). Enabling them makes long-session context grow linearly, which is a stability regression; upstream itself keeps them in 1.1.83. They can be added back individually when needed, but they do not go into the default table.
