# #52: standalone installer download fails

## Evidence and root-cause boundary

The reporter can download the raw install script with curl, but after `Downloading Purge Community 1.6.38...` all they see is `fetch failed`. The 1.6.38 Release, the archive, and the SHA256 manifest all exist; on the maintenance side the download actually succeeded, the SHA256 checked out, and the Electron dry-run passed. So there is no evidence that the release attachment is missing, and this one error line alone does not prove that the reporter is behind a proxy, has a certificate problem, or is hitting a timeout.

The confirmed code defect is: the standalone bootstrap uses a one-shot Node fetch with no fallback transport; the top level only prints error.message and drops cause/aggregated connection errors. curl and Node/Electron fetch can handle proxies and certificates differently. The update-http fix inside the plugin never covered the standalone entry point.

## Fixes in 1.6.39

- Keep the bootstrap self-contained: Node built-in modules only, no dependency on packages that are not installed yet.
- At most two fetches per download, then one system curl; retry only on recognized transient network errors or HTTP 408/429/500/502/503/504. Each attempt restarts from the original official address and never reuses a stale signed redirect.
- metadata/checksum budgets are 60 seconds each; the archive defaults to 180 seconds within the existing 30000–900000 range of `PURGE_DOWNLOAD_TIMEOUT_MS`. Each fetch hop is capped at 20 seconds, and all retries share the total budget.
- The system curl uses a fixed path, never goes through a shell, does not read curlrc, and does not follow redirects automatically. Every hop checks HTTPS, port 443, absence of URL credentials, and the official domain allowlist; both response headers and bodies have size caps. curl stdout is split into HTTP headers and binary body, interim responses are supported, and partially failed content is never reused.
- Every transport keeps TLS verification. An explicit `CURL_CA_BUNDLE` is passed to curl as `--cacert`, which works with Windows Schannel; no certificate is installed and the system trust store is not touched. When fetch explicitly reports a certificate error, it stops there and does not route around that error with the fallback transport.
- Source, certificate, size, permanent HTTP errors, and SHA256 mismatch all still count as failure. A completed download still has to pass the SHA256, archive path, and package name/version/repository identity checks before it reaches the original migrator.
- Logs emit stage/host/transport/attempt/code and recursively expand cause and AggregateError error codes. The raw error/stderr, proxy URL, signed URL, and tokens are never output.

## Network and settings boundary

This fix does not modify the system proxy, Clash, DSH settings, profiles, user prompts, presets, or existing features; it does not auto-apply or auto-restart. curl only inherits the process environment and the system default trust store, so it is not guaranteed to pick up Windows/macOS GUI proxies, PAC, or the plugin-specific `PURGE_HTTPS_PROXY`, and it adds no mirrors. If neither transport is reachable in the current environment, it fails with an explicit error instead of changing the network on its own.

A missing system curl is reported as CURL_UNAVAILABLE. A failed download or verification has not entered migration yet, so no install rollback, lock-file cleanup, or config deletion is needed. `--dry-run`/`-DryRun` still only verifies the download and does not install.

## Retest and what the reporter needs to supply

1. Re-download install.sh/install.ps1 from master so you are not on the old entry point; run the dry-run.
2. If it succeeds, drop the dry-run and install as you prefer; to load the new version, reopen DSH manually.
3. If it fails, provide the OS/DSH versions, the failing `[download]` / `Release download failed` lines, whether the same release attachment can be downloaded in a browser, and whether the terminal inherits the proxy (answer yes/no only; do not paste addresses or credentials).
4. Watch `stage=metadata` (API), `archive` (GitHub/CDN), `checksum` (checksum manifest); a 403/404 should not be lumped in as a timeout. The new logs are for pinning down this reporter's actual network root cause; they are not a claim that the failure was reproduced on his machine.

## Tests

- `test/bootstrap-download.test.mjs`: retry counts, fallback transport, source/port/credential rejection, error layering and redaction, truncation and size limits, budgets, SHA256 failure without installing, and settings staying unchanged.
- `test/bootstrap-curl.test.mjs`: a local real TLS + CONNECT proxy, binary download through the real system curl, interim responses, per-hop source interception, curlrc not being loaded, oversized responses, timeouts, and rejection of invalid certificates. The test proxy is injected into the test child process only; it never writes the system proxy or the certificate store.
- `scripts/check-bootstrap-download-runtime.mjs [version]`: download the real official Release in the selected Node/Electron and verify the digest; run the default path and also the path where only fetch is injected with network errors and the real curl finishes the archive and manifest downloads. It uses a throwaway profile and must not enter installation.
- The remaining install, permission, backup, rollback, and host-feature regressions are retained. A real download test cannot stand in for a full DSH GUI or model-capability test.

Local acceptance (2026-10-21): macOS full suite of 269 items, 257 passed, 12 skipped for environment/platform; Windows 11 real machine full suite of 269 items, 246 passed, 23 skipped for environment/platform. The new real curl/TLS cases ran and passed on both ends with no skips. Both ends used Electron 44.7.0 to really download the 1.6.38 official archive and manifest; both the default path and the curl path after injected fetch failures passed SHA256; the isolated profile settings kept their original bytes. The existing Electron diagnostics passed, and on macOS the manual exit / package-swap rollback regression was done on a throwaway Electron copy without restarting the user's DSH. The full three-platform official npm host install/rollback is run separately by PR CI and is not mixed into the download acceptance above.
