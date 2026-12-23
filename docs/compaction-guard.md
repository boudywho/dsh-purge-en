# Context compaction

Off by default. DSH handles automatic compaction, manual compaction and retries. Purge does not record new compaction diagnostics and does not intercept summary requests. Everyday use needs no configuration.

| Need | Action |
| --- | --- |
| Continue in the original session as far as possible | Turn on "Auto fallback (local)" in "Status" |
| Investigate summaries being rejected repeatedly | Expand "Status → Advanced options" and tick "Record compaction failures only" |
| Restore native behavior | Turn off whichever option is currently on |

The two options exclude each other and take effect immediately once switched. Allowlist mode only handles the ticked presets. New, unticked and unidentified presets, plus explicitly excluded sessions and models, keep native behavior.

## Auto fallback in the original session

Only enabled when the user picks `fallback`. DSH itself chooses the range that needs compaction. When the native summary is explicitly rejected, exceeds the context window (`CONTEXT_WINDOW_EXCEEDED`) or hits the output limit (`MAX_TOKENS`), the plugin extracts from that range the opening and the most recent user request, the most recent assistant body text and excerpts from existing checkpoints. It does not call other models on its own, and it does not substitute a summary on timeout, rate limiting or cancellation.

Excerpts lose detail. They enter **DSH's session record and later model requests**; they are not written into the guard's state file or handoff file. The plugin does not excerpt system prompts, tool results or thinking blocks directly. DSH still checks whether the summary is smaller and whether the history range is stable, and it performs the commit. If no suitable body text exists, the host does not support this interface, or the commit fails, the panel does not report a successful recovery. The original events are still retained by DSH. A single compaction is not guaranteed to free enough space.

When DSH Web mounts the compaction service inside a preset, the plugin attaches to that preset's engine only when a matching session starts compacting. Concurrent sessions under the same preset are judged separately, and the temporary handling is removed after the last participating session finishes compacting. When no usable interface exists, native behavior continues.

When the host provides current-session usage, the panel shows the most recent estimate. With auto fallback on, it warns once usage reaches 90% of the window. The amount actually available depends on the output reserve and on what this turn adds.

## Advanced options

"Record compaction failures only" records explicit summary rejections, including `CONTENT_REFUSED` and a provider-returned `content_filter`. Timeouts, rate limits and ordinary network failures are not counted. Diagnostics do not produce a summary, replace native retries or switch sessions.

Diagnostic records are kept in `$DSH_HOME/dsh-purge/compaction-guard.json`. At most 64 entries are kept, holding an anonymous session identifier, failure class, time, count, turn and message-structure counts; no body text and no raw errors. A later successful compaction clears that session's records, and a single entry can also be cleared by hand. Turning the feature off does not delete an existing file.

## Compatibility with old settings

Saved `fallback` and `observe` values keep working. Missing, invalid, boolean values and the legacy `guard` are all treated as `off`. Reading does not rewrite the configuration. Old interception records are read only as diagnostic data, old handoff files stay in their original directory, and the plugin no longer generates or exports handoff files.
