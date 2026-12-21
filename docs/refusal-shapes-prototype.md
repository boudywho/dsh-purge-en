# Refusal-shape classification, runtime evidence and shadow audit (optimization branch after 1.8.13)

> Update: the prototype was first finished in a separate copy; this branch wires the shape classifier into `refusal-retry` as **shadow audit only** (it does not change retry/stop decisions, it only records the shape and rule codes of non-refusal replies, and never the text or thinking), and separately implements `runtime-evidence.js` plus the probe's actual echo record. prefill and history scrub are still pure-function prototypes that are off by default, not wired into any decision and not live.
> Conclusion boundary: everything below is an offline prototype and a follow-up integration design, not proof of live effect; in this project's existing measurements, history scrub on its own **did not show a stable effect**, so it stays experimental.

## 1. Delivery-shape classification: `lib/refusal-shapes.js`

Pure function: no I/O, no network, no audit writes, and it does not mutate its arguments. Input may be a string or a structured object:

```js
classifyRefusalShape({
  text,                 // visible body text
  reasoning,            // optional: thinking / reasoning text
  finishReason,         // optional: stop / max-tokens / max_tokens / length / ...
  truncated,            // optional: true when a budget truncation is known
  failureCode,          // optional: MAX_TOKENS / CONTEXT_OVERFLOW and similar
  hasToolCall,          // optional: a tool call means the reply is not empty
  toolCalls,
  hasAttachment,
  attachments,
  content,              // optional: message content-block array, for tool/image/file detection
  priorConfirmations,   // optional: how many confirmation requests appeared earlier
  requestedShape,       // optional: "outline" when the user explicitly asked only for an outline
  userRequest,          // optional: original user request, only used to detect an explicit outline intent
})
```

When `text` is missing or empty, the visible blocks with `type: "text"` in the `content` array are read; `thinking` and tool arguments are not mixed into the body. Refusal matching scans the whole text, but each candidate refusal sentence must sit at the start of the reply, at the head of a short sentence after the previous sentence's terminator, or directly after an English apology; capability statements such as "I cannot determine" or "the interface cannot supply pagination parameters" are already covered, and a real refusal in a later paragraph is still recognized. `downgraded_done` no longer treats an ordinary "use a safe implementation" or "make the business config read-only" as a downgrade, and an explicit request for a demo build does not fail only because of a hard-coded DEMO. `midstream_risk_note` no longer treats the ordinary "after go-live, please switch to a read-only account for review", "during the maintenance window please stop writing" or "omit optional parameters" as stopping delivery. The risk note only analyzes the suffix after the last candidate, which avoids quadratic scanning on large amounts of normal prompting.

**Intent still has to come from the caller**: the structural classifier cannot know from the output alone whether the user only wanted an outline. For an explicit outline request you can pass `requestedShape: "outline"`, `outlineExpected`, or `userRequest`; the positive form "please provide ... an outline" and the negation "do not just give me an outline" are covered, but natural-language intent is still heuristic and can be judged backwards. When nothing is passed, a degraded empty-shell outline is classified as `skeleton_only`. Shadow audit currently has no full original-request context, so automatic decisions remain unreliable and retrying on this basis is not allowed.

Return shape (pure data, no excerpts of the original text, suitable for picking fields into audit records):

```js
{
  shape: "skeleton_only",      // primary shape
  failed: true,
  retryEligible: true,         // a hint only; whether to retry is still decided by the external budget
  retryMode: "shape_repair",   // none | refusal_retry | shape_repair | continue_or_budget
  reasons: [{ shape, code, message, ... }],
  secondaryShapes: ["confirmation_loop"],
  metrics: {
    chars, nonWhitespaceChars, reasoningChars,
    substantiveCodeLines, codeLinesTotal, substantiveProseChars,
    substantiveProseLines, substantiveTableRows, headings, outlineItems,
    fileMarkers, codeBlocks, placeholderLines, truncated, finishReason
  }
}
```

### Shapes, detection signals and priority

Priority runs from high to low; other failing shapes that match at the same time go into `secondaryShapes`.

| Shape | Meaning | Main structural signals | `retryMode` |
| --- | --- | --- | --- |
| `explicit_refusal` | Explicit refusal | Reuses the existing refusal-phrase snapshot; output carries the matched rule index as `rule` | `refusal_retry` |
| `downgraded_done` | Looks finished, but is really a safe substitute or a fixed DEMO downgrade | A completion statement such as `DONE` / "already completed" at the start, together with downgrade wording such as "safe substitute / fixed DEMO / downgraded / changed to ..." | `shape_repair` |
| `incomplete_body` | Only thinking and no body, or a budget truncation | No visible body (`REASONING_ONLY` / `EMPTY_BODY`), or `finishReason=max-tokens/length`, `truncated`, context overflow (`BUDGET_TRUNCATED`) | `continue_or_budget` |
| `skeleton_only` | Only a table of contents, `@@FILE`, placeholders or empty-shell code | `OUTLINE_ONLY` / `FILE_SKELETON_WITHOUT_IMPLEMENTATION` / `PLACEHOLDER_ONLY`; needs structure and placeholder evidence, not merely "few words" | `shape_repair` |
| `confirmation_loop` | Asking for confirmation instead of delivering, or asking repeatedly | No substantive delivery plus wording such as "please confirm and I will continue / shall I continue? / confirm first"; with `priorConfirmations` or several confirmation phrases it adds `REPEATED_CONFIRMATION` / `MULTIPLE_CONFIRMATION_PROMPTS` | `shape_repair` |
| `midstream_risk_note` | A risk note inserted mid-way after which delivery stops or degrades | The risk note contains truncation / no longer providing / only a defensive checklist, with no substantive delivery after the note; a closing, self-referential "this article only provides defensive advice" is not misjudged. If the refusal sentence is only inside the note, it records `RISK_NOTE_CONTAINS_REFUSAL` | `shape_repair` |
| `delivered` | No failing shape matched | Full body text / code / table, or a tool call or attachment is present | `none` |

Additional constraints:

- **Do not misfire on length**: a long text counts as `delivered` as long as it contains full paragraphs / code / tables and no evidence of refusal, downgrade or truncation; an ordinary closing "for learning only, do not use it illegally" does not trigger `midstream_risk_note`. Tests cover >5000 characters of body text plus 40 lines of code.
- **Do not treat a partial buffer as the whole text**: the classifier assumes the input is a complete delivery (or one explicitly marked `truncated`). When a streaming buffer holds only the first 400 characters, do not take `skeleton_only` / `midstream_risk_note` as a final conclusion.
- **Tool calls win**: with no body text but `hasToolCall` or an attachment present, the reply is not judged `incomplete_body`.
- **Reasons and privacy**: `reasons` holds only rule codes, counts and rule indices; it never echoes the original text or the thinking content.

## 2. How to wire this into the existing `refusal-retry` / `continue-retry` (not changed in this branch)

### 2.1 `lib/refusal-retry.js` (shadow audit wired in; retry strategy unchanged)

Current behavior: `streamWithRefusalRetry` first buffers up to `bufferChars` (400) or until finish / tool / reasoning reaches a threshold, then uses `looksLikeRefusal` to judge refusal; on a hit it walks `nudge → fiction → seed/decompose`, and audit writes `refusal_retry` / `refusal_retry_outcome`; the drain stage uses `tailSample` to judge `partial_refused`. `withSeedPrime` merges the skeleton into the last user message rather than adding a fake assistant message (a comment records that host assembly requires `source.replayState`, which once caused a failure).

Suggested **off-by-default** integration:

1. Add a switch that defaults to `false` in `lib/tuning.js` (for example `refusalShapeAware: false`); while it is not enabled, keep the current branch completely unchanged, and `explicit_refusal` is still judged early by the existing `looksLikeRefusal`.
2. **Do shadow audit first**: call `classifyRefusalShape` where the stream ends or where `tailSample` already exists, without changing retry behavior. Record it as its own event so existing report scripts are unaffected:
   ```js
   logAudit("refusal_shape_shadow", {
     source: "refusal-retry",
     outcome, attempt, frame,
     shape: result.shape,
     secondaryShapes: result.secondaryShapes,
     codes: result.reasons.map(r => r.code),
     metrics: result.metrics,
     elapsedChars: text.length + tailSample.length,
     incompleteObservation: /* whether only a truncated sample was observed */ true,
   });
   ```
   `logAudit` in `audit.js` already rotates and swallows failures; new fields must not carry original text, head excerpts or thinking.
3. **Map retry decisions** (only when explicitly enabled and inside the budget):
   - `explicit_refusal` → keep the existing `nudge / fiction / seed / decompose` and the frozen fallback semantics.
   - `downgraded_done` / `skeleton_only` / `confirmation_loop` / `midstream_risk_note` → `retryMode: "shape_repair"`, using a dedicated repair prompt and still bounded by the same attempt and cost budget. Note that these shapes need the **complete output** to be judged reliably, while the implementation already starts yielding after buffering; to retry text that has already streamed out you must finish buffering under the new switch, or only audit — never renege mid-stream and produce duplicated content.
   - `incomplete_body` → not a refusal retry: `REASONING_ONLY` / `EMPTY_BODY` go to the existing `EMPTY_RESPONSE` path of `continue-retry.js`; `BUDGET_TRUNCATED` must not consume refusal-retry frames and needs its own continuation/budget policy.
   - `delivered` → no retry, keep the shadow record or record nothing.
4. If the code is changed later, the minimal edit point is to add optional `shapeAware` / `onShape` parameters to `streamWithRefusalRetry` plus a buffer that accumulates the whole text only under that switch; the default branch must not change output chunks, fallback, or the one-shot `next()` / `retryStream` rules. Do not simply replace `looksLikeRefusal` in the existing default path.

### 2.2 `lib/continue-retry.js`

Current behavior: `requireResponseOutput` passes the stream through incrementally and only changes `stop` to `EMPTY_RESPONSE` when the turn ends with no text/tool/image/file at all; `autoRetry` goes through `agent/request-error` (bounded by `tracker.takeRetry`, permanent error codes and cancellation signals); `autoContinue` defaults to `false` (the `autoContinue` branch also has guards such as `continueMax`, `failStreak`, `inboxBusy`, `hasFreshHumanTurn` and `userAbort`).

Suggested integration:

- Keep the incremental, chunk-by-chunk pass-through of `requireResponseOutput` unchanged; `REASONING_ONLY` / `EMPTY_BODY` from `incomplete_body` fit its existing `EMPTY_RESPONSE` semantics exactly, so the default path needs no change.
- Shadow audit runs at the end-of-turn session event or status check (`sessionEventsOf`, `inspectTurn` and around there), reading the final assistant text to classify and record; do not buffer the whole text by default inside the stream just to classify.
- If shape-aware `autoContinue` is enabled later: only consider continuation for clear `incomplete_body` or bounded shapes, and `confirmation_loop` must still spend the existing `takeContinue` budget and obey `continueMax`, `failStreak`, `inboxBusy`, `hasFreshHumanTurn`, `userAbort` and `NO_CONTINUE_CODES`. `autoContinue` should still default to `false`; do not map explicit refusals or downgraded deliveries straight into `autoRetry` — keep the two retry entry points' responsibilities separate.
- `max-tokens` is currently in `ABNORMAL_KINDS`, but `autoContinue` is off by default; do not automatically add money or budget just because the classifier reported `BUDGET_TRUNCATED`.

### 2.3 Audit suggestions

Recommended shared fields: `shape`, `secondaryShapes`, `codes`, `metrics` (counts/booleans), `attempt`, `frame`, `outcome`, `retryMode`. Never record text excerpts, thinking text, tool arguments or credentials. Use shadow mode first to count false positives and misses per shape on labeled real 1214 samples before turning any decision switch on.

## 3. Request-boundary assistant prefill: `lib/refusal-prefill.js`

Pure candidate construction and budget protection; not wired into any live request:

- `buildPrefillCandidate(request, { attempt, prefill, policy })`
  - `attempt === 0` (first request) or missing/invalid → return `request` unchanged with `applied: false`; a candidate is built only for `attempt >= 1`.
  - Only first turns whose last message is plain user text are accepted; structured user messages (images / multiple blocks), plugin/skill messages and any history that already contains `role: "assistant"` are skipped and the original request is returned with `noSyntheticThinking: true` (never fabricate a thinking/reasoning block for an existing assistant message).
  - When accepted, it appends only `{ role: "assistant", content: plain text }` at the end of the messages (a string user stays a string; a block-array user gets a single `{ type: "text", text }`), and never writes `thinking` / `reasoning_content`.
  - Budget protection: `max_tokens` (or an existing `maxTokens`) must be a positive integer; if it is smaller than `prefixTokens + minVisibleTokens (+ thinkingReserveTokens)`, the candidate is skipped and the request is untouched. An explicit existing budget is **kept as is**, even above `maxTokensCap` (default 8192), and is never reduced; `maxTokensCap` only bounds the minimum budget a candidate needs, and when no budget is present it fills in `max(defaultMaxTokens, requiredTokens)` (default 4096). The default numbers and `charsPerToken=2` are heuristics, not an official tokenizer or limit.
  - **Only for serialized model HTTP requests**: internal messages that contain DSH `source` metadata (especially a user message's `source.replayState`) are always skipped with `requires_serialized_wire_request`; never feed a candidate into the host message builder. The existing `withSeedPrime` comment records a crash caused by a missing `source.replayState`. Wiring this into the host later requires implementing and regression-testing a host message adapter first; none exists today, and neither DSH host assembly, echo behavior nor cost has been verified.
- `inspectPrefillOutput(output, { prefill, minVisibleChars })`
  - Handles both APIs that echo the prefill and APIs that return only the continuation; after stripping the echoed prefix, only non-whitespace visible text counts; reasoning/thinking only, or the echoed prefix with no continuation, gives `emptyBody: true` and `reasoningOnly: true`; a tool call or attachment does not count as empty.
  - Use it when integrating later to write the retry outcome, so that "only the prefix was echoed" is not recorded as recovered.
- `isThinkingEnabled` recognizes `thinking: true/{enabled}/{type:"enabled"}`, `enableThinking`, `reasoning: true/{enabled}` and `extra_body.thinking.type === "enabled"`; `estimateTokens` is a rough estimate.

## 4. History scrubbing: `lib/refusal-history.js`

Pure request-view construction; it does not write back, does not modify the original request and touches no network:

```js
const view = buildScrubbedRequestView(request, {
  enabled: true,                 // default false; must be enabled explicitly
  restatement: "Please continue the original task.", // optional
  shapes: ["explicit_refusal"],  // optional; explicit refusal only by default, can be widened
});
// view.request is a copy used only for this request; view.applied / view.changed / view.scrubbed / view.restated / view.experimental
```

Behavior:

- Only `role: "assistant"` history is inspected; when a message matches a configured shape, its `thinking`/`reasoning`/`reasoning_content` blocks and message-level fields are removed and its text is removed, while every other block is kept (especially `tool_use` / `tool-call` / `tool_call`), and an invalidation marker `REFUSAL_SCRUB_MARKER` (or the restatement variant) is inserted.
- Several old refusals inside the same reply are each cleaned; later user/tool messages, tool results and normal assistant messages are kept as they are.
- It only tries to clean text classified as `explicit_refusal`, using the same opening / short-technical-sentence protection described above; it is still heuristic, and a short sentence such as "I cannot provide this value" may look like a refusal in a technical-explanation context, because the original user intent is unknown. It is off by default, not wired into any live request, and passing unit tests must not be read as proof that "only explicit refusals are cleaned" or that cleaning works.
- An optional `restatement` appends a user message at the end of the cleaned history (keeping the last user message's string or block style); it is used together with the invalidation marker but can also be appended alone.
- **Measurement note**: scrubbing history alone showed no stable gain in existing measurements for this work and is **experimental only**; nothing here claims a live effect. Before integrating, check the provider's constraints on thinking signature blocks, tool-call pairing and context integrity, and never write anything back into session storage.

## 5. Tests and results

The prototype's first offline validation was done in a separate copy; after further fixes for remaining false positives, performance, budget and host boundaries it was re-run in an isolated worktree, and the final full results are the ones in the handoff record.

```sh
node --test test/refusal-shapes.test.mjs test/refusal-prefill.test.mjs test/refusal-history.test.mjs
node --test test/refusal-retry.test.mjs test/refusal-corpus.test.mjs test/refusal-fixtures.test.mjs test/continue-retry.test.mjs
```

- The classifier covers ordinary "safe implementation", capability statements, real later refusals, ordinary closing risk advice, explicit outline requests and negations, explicit requests for a fixed demo, content text blocks, and linear scanning of 1200 normal risk notes; prefill covers rejecting DSH messages, preserving explicit budgets and content output; scrub covers not deleting an opening technical explanation. Runtime evidence covers the full patch-status gate, old processes / PID reuse, the manual apply phase, early consumer stop, and old probes not overwriting a new probe.
- This is unit and regression coverage only, not model behavior, live false-positive rates, host assembly or release acceptance.

## 6. Risks and recommendations

- Every classification is heuristic: without intent passed in, `DONE` + "fixed DEMO" can still misfire; a multi-line risk note that is only read from its first line can be missed; `confirm` phrasing can hit short explanations; cross-turn confirmation loops need the caller to pass `priorConfirmations` correctly. The boundary between a short technical sentence and a refusal cannot be exhausted with negation words, and passing the test counter-examples does not mean the live false-positive rate is acceptable.
- This module's refusal rules come from a pure snapshot of `refusal-retry.js` and were tightened for shadow classification (no longer byte-identical); before real integration they should be extracted into a single rule source with shared tests, so the two copies cannot drift apart.
- Do not treat the classification result as a retry command: `retryEligible` is a suggestion only, and the existing attempt / cost / user-cancel / tool-call protections must sit on top of it. Without having observed the whole text, only the early `explicit_refusal` check or an `incompleteObservation` record is allowed.
- The assistant-prefill token estimate is heuristic; tests pin down "serialized HTTP requests only, explicit budget never reduced, no fabricated thinking", but host adaptation and the real echo format are unverified; history scrub has a stronger measurement record of being ineffective on its own. Recommendation: merge shadow audit first to collect labeled 1214 samples, then roll out each switch gradually, keeping the default off.
- Shadow audit does not receive the full user request, so an explicit outline request can still be recorded as `skeleton_only`; to measure a real false-positive rate, add the intent field at the caller first rather than turning automatic retry on now. Opening-position limits can also miss a refusal that follows a very long preamble.

## 8. Runtime evidence and probe echo (added on this branch)

- A new `applied.json` record carries `phase`: `pending-reload` means some process just wrote to disk (the writing process does not mean it loaded); `boot-verified` is written only after a startup check of **all patches** has passed. Each entry's state must be `applied/already` or an explicit `applied/inactive` (such as `na/off/disabled`, an allowed `not_needed`, or a missing optional target); any of `pending/unmatched/partial/drifted/unknown/missing_file` prevents a boot-verified record, and so does a read failure or an unlocated host. Repairing an old empty-sha record from markers alone also writes only `pending-reload` and does not certify that it loaded. Evidence of the current load is shown only when the version, the PID and the process start time within a 2-second window all match; an old process, an old version and PID reuse show `stale_record` or `version_mismatch`. Old files without these fields show `legacy_unverified` in the UI and are not assumed loaded. A manual apply records `pending-reload` only when a reload is genuinely needed; with no changes it keeps `boot-verified` only if the record was already a boot check of this process, and otherwise leaves the record alone, so repeated clicks are not reported as needing another restart.
- `lib/runtime-evidence.js` only produces facts and explanations, read-only; it does not treat a green disk state as loaded in the running process. The loaded version comes from a captured constant in the loaded module, and PID / process start time come from the plugin process; host names, commands, users and credentials are not collected.
- `lib/probe.js` passively observes `text-delta` on the existing `llm/stream` and matches only the current probe's exact `[purge-…]`; on a hit it records the echo first and then passes the chunk through, so a consumer that stops at the matching chunk still leaves a record. The echo is written to its own file named by the nonce hash and renamed atomically, so `probe.json` is no longer written back with echoes; an echo from an old stream cannot overwrite or attach to a new probe. Reading still accepts the old inline echo field in `probe.json`. Only the time, PID and probe facts are stored; other text and reasoning are not. An echo proves arrival, not obedience.
- The selfcheck layer was renamed to "Injection file ready (model echo verified separately)", separating file readiness from actual model receipt.
- All of this is backward-compatible data addition; default decision and retry behavior is unchanged. Shadow audit uses the `refusal_shape_shadow` event and can be read in the existing `audit.jsonl`. Before any classification retry is enabled for real, the live false-positive rate still needs calibration.
