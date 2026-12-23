# NEXT host family (`dsh-desktop-next`)

This document explains why the third-party desktop shell **DSH NEXT** needs its own host family, how
identity is determined, which path package swaps and recovery take, and where the boundary lies with the official `@deepseek-ai/dsh-desktop-host` family.

## 1. Why a separate family

DSH NEXT ships as `dsh-desktop-next` (currently observed version `2.0.19-next`), and it:

- has no `@deepseek-ai/dsh-desktop-host` package;
- puts the DSH components in the app root `node_modules/@deepseek-ai`, without the official `dsh/node_modules/` prefix;
- has no official `resources/runtime/cli/bin/dsh` CLI shim;
- has its entry points at the app root `lib/host.js` / `lib/main.js`, and `process.argv[1]` does not point at a script even in the packaged environment.

So it cannot simply be covered by "the official patch table + the official identity check": the official
`QUALIFIED_HOST_VERSIONS` per-item anchor regression and the failure semantics of `repairOfficialCliAfterUnpack` do not apply to this shell.

## 2. Identity determination (package evidence only)

`lib/next-host.js`:

| Input | Conclusion |
|---|---|
| `resources/app/package.json` has `name === "dsh-desktop-next"` and `main` exists | Recognized as `kind: "next"` |
| `resources/app.asar/package.json` same as above (readable through the asar-aware fs under Electron) | Same as above |
| Only an exe with a matching name, `resources` empty | Rejected |
| `resources/app` belongs to a different Electron app | Rejected |
| An archive exists but `package.json` is not NEXT | Rejected |

**The exe file name is never consulted.** The name list (`dsh next`, `deepseek harness`, etc.) is used
only for hints and ordering and does not take part in the validity decision — otherwise any exe with a matching name would be treated as "a host to purge".

## 3. Instance resolution (no more global `findAiBase` fallback)

`lib/instance.js#resolveInstance()` is the only entry point; resolution order:

1. `DSH_BASE` (explicit)
2. `PURGE_DSH_CLI` (explicit; throws immediately if the file does not exist or is not inside the `@deepseek-ai/dsh` package)
3. The current process's own entry points (`argv[1]` / `process.resourcesPath` / Electron `app.getAppPath()`)

It does **not** scan `DSH_HOME`, the npm prefix, shim directories, or other installations. When pointed
at the wrong instance it returns `{ resolved: false, host: "", reason: ... }`, and the panel faithfully shows "not located" instead of substituting another installation's state.

`/dsh-purge/status` and `/dsh-purge/selfcheck` both use this entry point; `gatherState({ aiBase: "" })`
is an "explicitly empty target" at the core layer and does not trigger discovery logic.

### Partial unpack

`diagnosticHost()` only reports when the candidate directory is **actually usable** (contains
`dsh-agent-instructions/lib`). The incomplete copies of a few packages inside `app.asar.unpacked` are
not treated as a host; instead the "expected path" of this installation `resources/app/node_modules/@deepseek-ai` is returned, and `compatibility()` reports `no-host`.

## 4. Package swap and recovery

NEXT shares the unpack/commit primitives with the official family, but the recovery semantics are verified separately inside the family:

```
extractAsarToSide(asar, resources/app)   → resources/app.dshpurge-next
overlayAsarUnpacked(asar, next)          → native .node overlays into the side directory
commitExtractedDir(app, next)            → app → app.dshpurge-prev; next → app
```

- A `.dshpurge-next` left over from an interrupted run is discarded before the next unpack and never pollutes the new directory;
- A failed commit (cross-volume `EXDEV`, in-use, etc.) will: keep the old `app`, keep the new directory, and write
  `app.dshpurge-recover.json` (containing `error` / `prev` / `prevRestored`), so it can be retried;
- When only `.dshpurge-prev` remains, `newestPreservedDir()` + `restoreSealedExtract()` can put the old directory back;
- The last step, `renameAsarAside()`, preserves the archive as `app.asar.bak`; on Windows the handoff
  helper renames it to `app.asar.purge-<uuid>.bak` and records `archive_sha256` (matching the backup hash).

## 5. CLI repair: `notApplicable` instead of `ok: true`

`repairOfficialCliAfterUnpack()` returns for NEXT:

```js
{ ok: false, notApplicable: true, status: "not_applicable", reason: "next_family_has_no_runtime_cli" }
```

`ok` stays `false`: we genuinely did not repair and did not verify anything. If a `runtime/cli/bin/dsh`
unexpectedly exists, it returns `status: "unsupported_family"` and is handled as a failure.

The gate decision converges in `lib/apply-gate.js#cliRepairBlocksApply()`:

| `cliRepair` | Behavior |
|---|---|
| `ok: true` | Allow |
| `notApplicable: true` | Allow (explicitly not applicable) |
| `ok: false`, anything else | Block, keep the archive |
| No conclusion | Block |

This keeps the official build's `not_official` rejection path as it is, and NEXT also does not buy a pass by faking success.

## 6. Relationship to the official patch table

- NEXT **does not enter** `QUALIFIED_HOST_VERSIONS`; `NEXT_FAMILY.qualified === false`.
- Patches still come from the same `ALL_PATCHES`, but each item's anchor hit/drift is reported item by item, and no "the whole family has been regressed" conclusion is drawn.
- Real-machine result (inside 0.2.1-rc.2): 61/69 written successfully; `#82/#83/#84` are `drifted` because NEXT's `lib/main.js`
  differs from the official one, which is expected.

## 7. Tests

`test/desktop-next-host.test.mjs` (`node --test test/desktop-next-host.test.mjs`, 12 cases) covers:

- Identity: NEXT package evidence is accepted; wrong name / missing `main` / bare exe / a different Electron app are rejected
- Official bundled-host identity regression (unaffected by this family)
- `resolveInstance`: explicit selectors win, a wrong target does not fall back, a missing `PURGE_DSH_CLI` throws
- `diagnosticHost`: returns the expected path on a partial unpack
- The CLI repair conclusion and the package-swap gate matrix
- Package swap: unpack/overlay/residual cleanup/commit keeping the old directory
- Failed commit: `recover.json`, the old directory untouched, the new directory kept
- Interrupted recovery: restore from `.dshpurge-prev`
- Archive renaming keeps a backup
- Patch write failure: the state fails explicitly, the original text and backup can be rolled back, and a retry works after recovery

## 8. Not covered

- NEXT regenerating `app.asar` after a self-update: another package swap is required (no automated regression yet)
- Sharing violations caused by real OS-level locking (antivirus/indexer): cross-volume `EXDEV` is used instead of injection
- macOS handoff

## 9. Compatibility commitments

1. The official build's identity determination, the `not_official` rejection path, and the `app.asar` preservation semantics stay unchanged;
2. No new channel that "identifies a host by file name alone" is added;
3. Panel state reflects **this process's instance** only; if it is not located, it shows not located.
