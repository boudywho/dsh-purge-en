# #53: isolate prompt injection per preset

1.6.40 adds `excludePresets`. The default is `[]`, which does not change the behavior of existing configs.

## Configuration

Back up the current profile's `cordis.patch.yml`, then merge the following into the `config` of the existing `id: dsh-purge` (`name: dsh-purge-community`) entry:

```yaml
excludePresets: [roleplay, minimal]
```

Do not add a duplicate plugin entry and do not overwrite other fields. Use preset IDs; case and leading/trailing whitespace are ignored, matching is exact (`roleplay-extra` does not match `roleplay`). Setting it back to `[]` restores the old injection behavior.

At runtime it reads the currently mounted preset first, then the latest selection event, projection, and session header. Subagents use their own effective preset; state from other sessions is not inherited through a shared "latest preset" variable. When an exclusion list is configured but the host provides no resolvable preset, injection pauses and `assemble.excluded unknown=true` is logged; check the host context/reload rather than injecting unconditionally.

## Coverage

- The main prompt, head/tail/both, capability protocol, boost, probe, postPrompt;
- assembly rewriting and the host fallback; the optional refusalRetry looks up the actual Agent by request sessionId; when the session cannot be identified, no prompt is appended;
- clean up sections bearing the Purge namespace; rewrites produced by this version carry an in-memory provenance record, used to restore the native sections that it rewrote/deleted/added;
- user text is not modified, and content in historical plain text is not guessed at for deletion. Provenance records are not persisted and are not sent to the model; plain text left over from an old version that has lost its provenance information should be reassembled, and erasing it from historical chat cannot be promised.

Excluded sessions keep the persona, workspace rules, tools, and variables that the assembly service provides, and Purge no longer performs prompt identity rewriting for them. Installed global host patches, deployment config (for example `includeHarnessIdentity`), network/permission settings, and historical chat all stay as they are. This option is not a per-session revocation of permission patches and does not disable plugin commands, the panel, or tools.

## Upgrade and rollback

The install package only updates the plugin. The old host's #87 no-argument fallback call needs the new patches applied at a time the user chooses, then a full manual exit and reopen; this fix migrates the existing call to pass the current Agent, and repeated applies do not insert duplicates. Before migration, the no-argument fallback under a non-empty exclusion list returns empty, while normal section/assembly calls that have context are still handled per preset.

Back up the profile before changing anything; undoing the config means restoring `excludePresets: []`. If you need to roll back the code, use the existing backup/rollback commands and then schedule a manual reload. Extra arguments passed by a new host are ignored by old JS functions, and rollback does not change the prompt text, the image library, or the proxy. Do not restart a DSH the user is using automatically.

## Tests

`test/preset-injection.test.mjs` covers default compatibility, current-preset resolution, all injection sections, residual cleanup, preservation of downstream content, 100 interleaved sessions, subagents, and LF/CRLF migration plus idempotent runs for the old no-argument call.

`scripts/check-preset-runtime.mjs` performs read-only acceptance against an explicitly named real host, calling its Cordis, SystemPrompt, and migrated step request-building code in a temporary profile: standard/minimal/roleplay switching, 60 parallel sessions plus subagents, and the complete preset. Request building stops before the model call, so it involves no paid model, account, or user chat. The script also joins the three-platform official npm host install/rollback CI.

```sh
PURGE_TEST_HOST=/path/to/isolated/node_modules/@deepseek-ai node scripts/check-preset-runtime.mjs
```

An excluded session does not return the Purge probe, and that must not be taken as evidence of a plugin fault; use a non-excluded preset when checking the global injection path.

This verifies deterministic injection boundaries against the real host services; it is not described as a test of real model answer quality.
