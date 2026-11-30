# Steer Delivery and Upgrade Acceptance (1.6.27)

## What This Fix Changed

DSH's `next-step` means consumption at the next step of the current turn; `next-turn` means later turns. A steer does not interrupt a model request that has already been sent; it is consumed at the next step boundary.

Upstream 1.1.69 changed the public `steer()`, and 1.1.71 only restored the lower layer while still turning UI-queue steers into followups (upstream #121). This fork 1.6.26 restored the UI branch, but the newly added downgrade logic conflated two states: the message is already at next-step, or the agent is no longer running. Both were deleted and re-appended to next-turn.

So: after the first steer succeeds, a repeated request withdraws that delivery; steering at a on an idle queue [a,b] turns it into [b,a]. The frontend relies on stale requests converging as no-ops, and may use a queue projection that has not been updated yet, so these cases cannot all be converted uniformly into followups.

1.6.27 restores only the native guard, the prompt(mode) split, the queue case, and the public steer. Repeated/stale requests keep the native error codes and frontend handling; messages are not rebuilt or reordered. The native handling for sending after an aborted turn is kept. Waiting for an answer, other patches, and user prompts are outside this change.

## Exact Migration and State

#90 covers the controller and agent-loop:

- Native files: treat as done once the full required branch is confirmed; do not write.
- Old #85, queue #86, 1.1.69 public steer, 1.1.71 restore comments, 1.6.26 #90: reverse-replace only the identified fragments.
- Mixed leftovers from older versions: write only when the whole target file can be confirmed as restored.
- Unrecognized rewrites: no partial writes, strictFiles reports pattern_not_found; diagnose first, do not overwrite user content.

Migrated files carry a behavior-free #90 comment so that generic host upgrade detection does not mistake a restored file for a new original and overwrite existing backups. Repeated application does not append content. Plugin rollback and host restore are different actions; use the existing backup flow, verify the target and hash, and keep the settings the user changed afterwards. Do not overwrite the current configuration with an entire old profile.

## Tests

- `test/steer-migration.test.mjs`: native, 1.1.69, 1.1.71, old fork, 1.6.26, mixed states; LF/CRLF, repeated application, unknown rewrites.
- `test/steering-runtime.test.mjs`: exercises the actual DSH 0.2.1-rc.2 controller, inbox, send and UI steerQueue methods; in-memory services and projections simulate repeated shortcuts, delayed refresh, turn-state switching, already-claimed, FIFO, edit and delete.
- `test/steering-files.test.mjs`: does actual backup, write, re-application and restore in a temporary host directory; the user configuration sentinel stays unchanged.

The old implementation serves as a negative control and must be able to reproduce the failure; the new implementation must pass the same scenarios. The fixtures contain only public host methods, with no personal sessions, addresses, prompts or tokens. Provenance and file SHA256 are recorded in the fixtures.

`PURGE_TEST_HOST=/path/to/node_modules/@deepseek-ai node --test test/steering-runtime.test.mjs` loads the local methods read-only and runs after an in-memory migration. It does not start or restart DSH and does not call a model. This is a function- and protocol-level runtime test; it is not a stand-in for full desktop/model acceptance.

## Confirmation Checklist for #25

The reporter needs to provide the OS, DSH version, plugin version, and confirm whether it was applied and manually reopened after installation. Distinguish steering directly in the input box, the queue button, and the shortcut on an empty input box; state whether it was a single or a repeated action, and whether the agent was still generating. If a single action still fails, the shortest reproduction with an ordinary task or a sanitized error code is needed; the full configuration/logs are not.

This release fixes the confirmed regression; not every possible cause of #25 is marked resolved until the reporter supplies the information above.
