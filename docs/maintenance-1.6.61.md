# 1.6.61 Maintenance Record

This batch handles only general maintenance chores, update networking, Web routing, and skill directory discovery. No host patch definitions, default prompts, permission policies, or auto-restart behavior were changed.

## #92: Lock Publishing, Release, and Cleanup

- The old version wrote metadata only after `open(wx)`, so a process exiting between the two steps left an empty lock. The new version writes the complete unique owner record first, then atomically publishes the compatible lock via a same-filesystem hard link. The directory gate continues to coordinate new-version processes, and old versions can still see `maintenance.lock`.
- Both lock names must map to the same inode; arbitrary extra hard links are not accepted. When the filesystem does not support this, stop and report instead of falling back to an implementation with an empty-file window.
- A failed release no longer loses the directory gate. After limited retries it reports a warning; only the original release closure already recorded by this process may be retried before the next acquisition. Other live processes, unknown hosts, and invalid content are not preempted because of age.
- `LOCK_UNREADABLE` and `LOCK_LOST` both stop writing, but they mean a read fault versus a definite record change/absence. Recovery actions must also re-confirm ownership.
- Cleanup errors after a verification commit completes keep the recovery directory and return a clear warning instead of falsely triggering a rollback. Failures before commit still follow the original transaction recovery.
- An existing empty/corrupt lock cannot prove the owner is dead; it keeps reporting busy. No automatic lock-deletion button was added.
- Official 1.6.59 has no 30-minute lock preemption logic; a heartbeat system is not added for this unproven assumption.

## #106: Subpath Deployment

The panel identifies the mount point from the plugin script path that was actually loaded; when that evidence is unusable it uses the same-origin page/base path. Requests such as API, refresh, and environment query share URL resolution, external links are not rewritten, and credentials are not sent to a cross-origin base. The root path and desktop entry points remain compatible.

## PR #99: Update Channel

Keep the update-channel UI and separate settings file proposed by the contributor, and reimplement request isolation and the SOCKS5 handshake:

- A single async request holds its own environment snapshot; multiple instances do not cross-contaminate, and neither `process.env` nor the system proxy is written.
- Filling in only a token still inherits the existing HTTP(S)_PROXY/NO_PROXY; leaving it blank means inherit, not force a direct connection.
- The GitHub token is sent only to the API host; cross-host redirects regenerate the request headers. The public status does not echo the token or proxy authentication information.
- The local credential file is written atomically with POSIX permissions 0600. A corrupt read reports an error instead of silently ignoring configuration.
- SOCKS5 uses proxy-side DNS resolution and supports optional username/password authentication; it validates the negotiation version, auth method, and length, limits the response cache, and preserves TLS verification, download source restrictions, and SHA256 verification.

## PR #103: Skill Discovery

Built-in presets use the host's default skill directories and do not re-register the user's DSH directories. The actual host provider verifies the five directory kinds — user DSH/agents, project DSH/agents, and bundled — and preserves `disable-model-invocation`. User-modified presets still go through the original protection and are not force-overwritten.

## Installation and Boundaries

The default installer confirms that the CLI can be located before creating a recovery transaction, so a failure does not move profile dependencies first. This diagnostic does not replace an actual compatibility verification of a third-party release.

The precise root cause of #95's lost/corrupt office-skills has not yet been obtained. This batch keeps the real link-target protection tests, but does not treat it as fixed on the reporter's machine. #89, PR #102, and PR #113 continue to be handled separately; third-party package-swap gate bypasses, Cookie port merging, and a higher HTTP header limit were not enabled, and rc.5/alpha hosts are not automatically marked verified.

## Acceptance

Acceptance of the local final candidate package:

- macOS Node full suite: 405 items, 393 passed, 12 skipped by platform/runtime, 0 failed.
- Windows 11 / 4090 Node full suite: 405 items, 380 passed, 25 skipped, 0 failed. The lock and link-deletion tests on real Electron on Mac and Windows each passed 32 items (explicitly waiting for the child process, checking the exit code and a non-empty result).
- Panel regression: 25 items passed, and real HTTP subpath requests were executed; the CJS bundle, formatting, docs, and TGZ smoke checks passed.
- Mac ran the actual official CLI + pnpm in an isolated directory: first install, upgrade, rollback, re-upgrade, install failure, and recovery from a rollback failure; file/link dependencies and external target-file sentinels were preserved. Old install alias migration was also verified with the actual CLI, with settings and prompt sentinels preserved.
- The real host skill provider on both platforms verified all five directory kinds, no duplicates, and the no-model-invocation marker.
- Real local TLS transported over HTTP CONNECT / SOCKS5 verified authentication isolation, cross-host redirects, certificate-mismatch rejection, timeouts, and the archive SHA256; system trust and the user proxy were not changed.

Skipped items do not count as passed; the supplementary Electron tests on Windows/macOS and the Node counts are reported separately. Nothing here claims that the affected user's third-party release, the on-site office-skills corruption, or a full GUI session has been recovered. The official DSH, the user profile, and the proxy were not involved in the test modifications. Cloud checks and release artifacts still have to be verified after merge/release.


### Known Limitation of the Windows 4090 Full Flow

After explicitly waiting for Electron, the actual install flow failed while backing up the old version's files: Defender quarantined `skills/redteam/unauth-exploit.md`, and the read returned `UNKNOWN`. The path, time, and exception in the local protection record agree; the detection name is `Backdoor:PHP/Chopper.E!dha`; the record shows the quarantine succeeded and nothing executed. A scan result alone cannot establish whether it is a false positive.

A byte-by-byte comparison of that file in released 1.6.60 and in this candidate package gives 8298 bytes in both, with SHA256 `d70e456d4c0ae0a2b4c2e767dc5c3d0a3131af3be1dc4f3cdc6ed21a8dcd7129`; this batch did not modify that content. This evidence does not replace an on-site reproduction by the #95 reporter.

Defender was not disabled, no exclusion was set, no quarantined file was restored, and no skills were trimmed to obtain a pass. The Windows Node tests and the Electron lock tests passed, but **the full upgrade/rollback acceptance on the 4090 did not pass**. The initial PowerShell-driven empty log and exit code do not count as evidence; the GitHub three-platform install and real runtime checks then all passed. The maintainer explicitly requested the release after learning of the above limitations, so this release is scoped accordingly, with the 4090 block kept as a known issue and no claim of on-site recovery.
