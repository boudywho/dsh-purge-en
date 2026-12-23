# Slow-network Updates, Configuration Composition, and Audit Permissions (#44 / PR #45–47)

## Operation Order for Update Agents

First establish whether the failure is in version lookup, download, verification, or installation. Being able to reach the official API does not mean the release-assets domain is also reachable. The official TGZ previously used a 30-second download budget; not every failure can be attributed to another path's default of 12 seconds.

1. No configuration needed by default: the official archive download budget is 180 seconds, including redirects and the response body; metadata still uses the original request budget.
2. On a slow network you can set `PURGE_DOWNLOAD_TIMEOUT_MS=300000` (milliseconds, range 30000–900000); it affects only official release archives.
3. Without a CONNECT proxy but with a trusted URL-prefix service, the user may explicitly set `PURGE_GH_MIRROR=https://mirror.example/`. That is a sample address; the project ships no built-in or automatically selected public mirror. Only prefixes with HTTPS on the default port and no username, password, query string, or fragment are allowed; prefixes with a path are also supported.
4. The mirror carries only community official TGZs. The API, checksum manifests, README, branches, and source ZIP are not rewritten through this entry point; the source channel keeps the 1.6.37 fix that points at this repository. In mirror mode the SHA256 of that release asset is re-fetched from the official GitHub API; for older releases without a digest, SHA256SUMS is fetched from the official original address. Stop when the official digest cannot be obtained, the version/asset does not match, or byte verification fails — the mirror must never supply both the package and the basis for trust.
5. The variables should be inherited by the process that starts DSH; containers set them in their own service configuration. Do not put a URL-prefix mirror into `HTTPS_PROXY`: the latter requires HTTP CONNECT. Do not automatically change the user proxy, disable TLS verification, or restart DSH. If the existing process has not inherited the new environment, let the user restart at their own convenience.
6. Backup and installation are entered only after download, digest, and archive identity checks complete; a network failure does not run an install rollback. A failure in the install stage still uses the existing backup/recovery flow, and rollback must not be disabled because of it. A cached file does not mean installed.

Resumable downloads are not supported yet. A connection making no progress is still bounded by the overall time limit. A dead mirror must report an error clearly, without automatically trying a string of third-party sites. The GitHub token is sent only to api.github.com, never to the mirror.

## Configuration Composition

Remove the duplicate `dsh-purge` inject modification that precedes insert, keeping the complete definition inside insert. New installs no longer produce that warning about a target not being found; existing customizations are not overwritten by this redundant block. User post-overrides still take precedence; the old red-team package migration block is not deleted and other warnings are not suppressed. The test uses the real host `composeEntries`, not just string assertions on YAML.

## Audit Directory and Running User

Log paths are not migrated, chown is not recursive, and private directories are not loosened to 755. New directories stay 700, new logs stay 600, and existing permissions stay as they are. Only when invoked as root does it handle the known audit directory and root ownership of `audit.jsonl`, `.1`, `.2`; the files must be regular files without hard links, and symlinks are refused. On Linux, open directory and file descriptors constrain the modification target, and logs created after rotation are handed back to the target user.

- DSH_HOME owned by an ordinary user: that UID/GID becomes the audit running user.
- A container's DSH_HOME itself owned by root: the user after `gosu` cannot be known automatically. First confirm the service's numeric UID/GID in a read-only way, then have the user explicitly provide `PURGE_AUDIT_UID` and `PURGE_AUDIT_GID`. They must be provided as a pair; if a non-root home conflicts with the specified UID, the repair stops. Do not guess usernames or recursively modify the whole data directory.
- An ordinary user has no chown permission: the plugin does not attempt privilege escalation; old root files require an administrator to act in the explicit user context described above. There is no POSIX ownership repair on Windows; cross-user directory repair on macOS is not performed automatically.
- A failed audit write still returns false and warns, without blocking the main task; a read that hits a permission error fails clearly instead of masquerading as an empty record.

These fixes do not promise to repair other root-owned backup or configuration files. Those paths need separate diagnosis and must not be folded into this audit fix.

## Verification and Rollback

Regression covers slow sustained transfer, stall timeout, mirror redirects, official digest unavailable, tampered packages, download failure without install/rollback, and a post-install failure preserving the original recovery semantics. Linux CI uses real root and an unprivileged child process to cover new directories, old root logs, historical rotation, explicit container UID/GID, and symlink-escape negative cases.

Three-platform official npm host acceptance uses separate directories: install 1.6.36 → install the candidate package → rollback → re-upgrade → inject a rollback verification failure and recover; verify that configuration and prompt bytes are unchanged. The existing macOS/Windows Electron manual-exit package-swap tests keep running. The user's DSH is not started or restarted, and no model is called.

Windows official npm host acceptance reproduced an ENOENT caused by mixing an 8.3 temporary directory alias with long paths, which made the pnpm store index filename too long. The install entry point resolves only archives that actually exist to native real paths; it does not modify the global pnpm configuration, clear the cache, or change backup identity.

A rolled-back install package uses the existing Maintenance snapshot. The fixed audit ownership does not automatically revert to root, since that would again leave ordinary users unable to write; the original log contents and permissions were not deleted or loosened.

This release keeps the 1.6.37 source fix: the beta / source ZIP channel and the official release channel both point at this repository, and the old constant name is kept as a compatibility alias. The source ZIP does not go through the TGZ mirror entry above. An unreachable historical upstream does not block community official version updates.
