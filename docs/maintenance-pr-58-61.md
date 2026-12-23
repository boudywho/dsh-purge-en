# PR #58–#61: reliability fixes and what was kept in scope

## The original PRs stay open

This version ships independent fix commits; it does not close the original PRs and does not claim that the four proposals were fully implemented.

| PR | Handling here | Parts not adopted |
| --- | --- | --- |
| #58 | Kept the original implementation | Prompt reordering was not merged |
| #59 | Tightened old-marker detection, protecting ordinary body text, quotes, and code samples | Broadened case-insensitive matching was not merged |
| #60 | Dropped propagation upstream; only records transfer completion, failure, and cancellation | Broadened refusal detection and reworded retry text were not merged |
| #61 | Unified settings auditing; corrected the description of when retry takes effect | The new inject CLI write entry point was not merged; rewind still needs a UI reload |

Issues found in review: #58's default boost section is also affected by the ordering change, so compatibility cannot be proven by a test that merely copies host constants; #59's non-anchored matching hits ordinary body text; #60's added terms hit normal technical discussion; #61's claim that rewind takes effect immediately does not match the frontend cache. The original PRs stay open so discussion of these unresolved items can continue.

Thanks to loLollipop for the proposals and the problem reports. This change does not modify the existing detection patterns, the retry prompt, the default toggles, or the host patch table.

## Reproducible problems

In an isolated 1.6.41 source copy, an old marker appearing in an ordinary sentence truncated the text after it; when a consumer cancelled ordinary output, the upstream generator's finally never ran; writing settings directly produced no audit entry. With the same inputs, the new regression requires the body to stay intact, upstream to be closed, and an actual settings change to be recorded only once.

The old segmentation behavior still uses structural markers as its boundary; what this change protects is non-structural body text and examples, and it does not claim to automatically understand arbitrary user documents. A marker must still be old uppercase text outside a code fence, unindented, and occupying a whole line.

## State and log semantics

- `tuning_setting` records only valid changes to known toggles and enums; an invalid type is shown as `invalid`, and arbitrary strings or objects are not copied into the audit. Unknown fields stay in the config as they are.
- A failed write produces no success record. Audit failures keep the existing warning and do not change the outcome of saving settings or of the output stream.
- `refusal_retry_outcome` records the transfer type after the source stream ends and must not be used as a criterion for a correct answer, a successful task, or model behavior.
- `text`, `tool_call`, `reasoning_only`, `empty` distinguish output shapes; `error`, `cancelled` distinguish failures from consumer cancellation. A late-arriving error is not recorded as a success beforehand.
- The new stream diagnostics record no body text, reasoning content, tool arguments, raw error text, or URLs.
- retry reads the setting on the next request; rewind's frontend visibility cache still requires a reload. The plugin never restarts automatically.

## How it was verified

`test/review-integrity.test.mjs` covers chunk-by-chunk preservation of an ordinary technical answer, no extra requests being issued, protection of ordinary body text/quotes/code fences, consumer cancellation, late errors, synchronous creation errors, tool-call streams, reasoning-only streams, no output, audit failure, a real CLI subprocess, repeated saves, write failures, and preservation of unknown config.

In particular, the HTTP case actually starts a server listening only on 127.0.0.1, cancels after consuming the first chunk, and asserts that the server-side connection closes. The test makes no requests to an external model and does not touch the user's profile.

The full regression and the three-platform install/rollback workflows keep running. An automated stream test is not a real model-quality evaluation, and npm host install acceptance is not the same as acceptance of every UI feature on three platforms.
