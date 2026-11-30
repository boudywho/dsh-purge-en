# #122: update networking and key-file permissions

This change only touches the update channel and credential-file handling; it does not modify host patches, prompts, permission choices or the auto-update switches. It never restarts DSH automatically, and does not change the system proxy, TUN, Defender or allow lists.

## Behavior

- On Windows, the static WinINET configuration is read read-only through the system `reg.exe` first; when that fails or the encoding/format is unclear, it is read as UTF-8 with the system Windows PowerShell 5.1. Successful results are cached for 30 seconds, failures are not cached, and PAC/WPAD is never executed. The two Windows helpers use the Windows PowerShell 5.1 system modules only inside their own child process, so they do not inherit the PowerShell 7 module path and fail to load commands such as Get-Acl; the parent process and the system environment stay unchanged.
- The existing precedence of an explicit update proxy, environment variables and `NO_PROXY` is preserved. A failed proxy probe is explicitly marked as "HTTP not sent yet" instead of silently switching to a direct connection; release-list downgrades keep their original reason too and are no longer lumped together as "GitHub API unavailable".
- `ECONNRESET`, `ECONNREFUSED`, `EPIPE`, `ETIMEDOUT`, `EAI_AGAIN`, `ENETUNREACH` and `EHOSTUNREACH` are retried at most twice, with a 150/300 ms backoff. Redirects share the retry budget; probing, transfer and backoff are all bounded by the original request's total timeout. When a retry follows an incomplete body, that body is discarded.
- HTTP errors, authentication failures, certificate errors, proxy configuration errors, origin restrictions, oversized files and SHA256 mismatches are not masked by this retry layer. The existing Atom/cache/archive fallback-channel strategy is unchanged; the token is still sent only to the GitHub API.
- On Windows, `update-channel.json` has the DACL of an existing file tightened on first read, without changing its contents; a new file is first created in a protected staging directory with a protected DACL, then written with the plaintext and atomically replaced. Only the current process user, SYSTEM and Administrators are allowed, and ordinary Users permissions are not inherited. Credentials pass through the child process's stdin and never enter command arguments, environment variables or error output.
- macOS/Linux keep the file at `0600` with atomic replacement. Behavioral preferences and credentials are stored separately; changing only the check interval does not rewrite the token. An empty token means "keep", and only an explicit clear deletes it. Malformed JSON reports a format error only and never prints the original text.
- A locked file, a read-only file and a failing protection helper all fail explicitly and keep the old credentials. Only this round's exact staging files and directories are cleaned up; symlink targets are not cleaned recursively.

## Test entry points

```sh
node --test test/update-http.test.mjs test/update-resilience.test.mjs test/update-secrets.test.mjs test/update-policy.test.mjs test/update-proxy-runtime.test.mjs
# Electron downloaded separately, must not point at the real DSH
PURGE_ELECTRON_EXEC=/path/to/isolated/Electron node scripts/check-update-runtime.mjs
# Reads the real WinINET and public GitHub release info read-only, never prints proxy or key values
node scripts/check-update-channel-runtime.mjs
```

On Windows, run the same Node script after setting `PURGE_ELECTRON_EXEC` in the current test process. The TLS tests use a temporary self-signed CA trusted only through `NODE_EXTRA_CA_CERTS` in the child process; TLS verification is never disabled and system certificates are not modified. Without OpenSSL, supply `PURGE_TEST_TLS_DIR` containing `key.pem` / `cert.pem`; otherwise that item is explicitly skipped and must not be claimed as accepted.

## Measured scope and boundaries

- macOS and the local Windows 11 4090 machine: real public GitHub requests returned HTTP 200; on the 4090, three real `reg.exe` probes took about 9–11 ms and the actual PowerShell fallback read matched that. This is not a performance guarantee for every machine.
- Isolated Electron 44.7.0 on both platforms: real HTTPS → CONNECT / SOCKS, connection reset, mid-transfer cutoff, timeouts, credential isolation across redirects and download SHA256 verification; on Windows, real ACL inheritance, migration of an existing file, read-only file failure, locked-file failure and recovery after release. Fake tokens and every modification stayed inside temporary directories.
- On the 4090 the actual PowerShell 7.6.5 module path was used to reproduce it as well: Get-Acl failed to load in the old helper and succeeded once the child process's module path was fixed; automated regression also covers real 8.3 short paths and incompatible modules.
- This time the reporter's Windows 10 19041 / specific Clash TUN fakeIP environment was not re-tested on real hardware; the reporter should confirm after updating whether the original failure is gone. Do not announce on that basis that their proxy, DNS or all network faults are solved.
- An ACL is local access control, not encryption; it cannot protect credentials from another process of the same user, from SYSTEM or from an administrator. Services that share a profile must use the correct run account; do not widen the ACL just to pass a test. The read-permission check works from file identity and the metadata cache and is not continuous file monitoring.
