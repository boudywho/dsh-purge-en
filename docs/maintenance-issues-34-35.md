# Panel rollback and update networking maintenance (1.6.29)

## #34: panel rollback was missing dependencies

`Maintenance.rollback()` used to unpack the snapshot and hand it straight to the DSH install directory; the package manager wrote `link:`, but the snapshot does not contain `node_modules`. So a successful install command did not mean the plugin could load. 1.6.28 fixed a different directory-recovery path in the old updater and does not cover panel rollback; its release notes cannot be read as this entry point having been verified.

Now the complete, snapshot-verified file tree is packed into a `.tgz` and installed through the current instance's DSH CLI. After installation, the package name, version, declared dependency resolution, and entry import are verified in a new process, so the host module cache cannot hide missing dependencies. This only imports the module: it does not call the plugin's apply, does not modify the host, and does not start or restart DSH.

Before installing, keep this round's profile dependency graph, package.json, and lock file; on failure, restore the installation as it was before this round started, and keep the faulted directory and the backup. If concurrent changes to other dependencies or to profile metadata are detected, stop auto-overwriting and explicitly report that recovery did not complete. On success, clean up the temporary dependency copy; rollback needs room for one extra copy of the current dependency graph. Old snapshots never overwrite the current prompts, rules, or other plugin settings.

Schema 1/2 snapshots are supported. "Link the yaml in from somewhere else" is not a substitute for dependency resolution, or dependencies from different old versions can still mismatch. On Windows Node 22, recursive `fs.cpSync` caused a native exit on a real machine's link tree; the temporary graph copy now walks explicitly and does not follow links recursively.

## #35: unify the two update request paths

The community release package and the old update channel share `lib/update-http.js`. TLS, the redirect allowlist, size limits, overall timeouts, authentication, and proxy selection are unified. The official package SHA256 and the old ZIP Git tree verification are still required.

- Token: read `GITHUB_TOKEN` from the **host process's existing environment**, then `GH_TOKEN`. It is sent only to HTTPS `api.github.com`, is recomputed on every hop, and is never sent to the download CDN, Atom pages, or a proxy CONNECT. Anonymous requests still work without a token.
- Proxy: `PURGE_HTTPS_PROXY` → `https_proxy` / `HTTPS_PROXY` → `http_proxy` / `HTTP_PROXY` → the Windows current-user static system proxy. `no_proxy` / `NO_PROXY` are respected. An explicitly empty `PURGE_HTTPS_PROXY` means this update request goes direct. HTTP/HTTPS CONNECT (including proxy authentication) is supported and certificate verification is kept.
- Windows `Internet Settings` are **read** only; the registry, Clash, the system proxy, the global Node Agent, SSH, user prompts, and permissions are not modified. macOS/Linux use the explicit environment proxy; this version adds no Linux install entry point.
- PAC/WPAD is not executed; when only PAC is set and there is no static proxy, the message explicitly says to use an environment proxy. SOCKS is not supported yet and errors explicitly when configured, rather than silently going direct.
- Environment variables must exist in the environment of the process that started DSH; setting them in another terminal does not change an already running desktop process. The user decides when to reopen manually; nothing restarts automatically. Do not write tokens into issues, screenshots, logs, or public config.
- 403 is not always rate limiting: use the rate-limit response headers to tell quota exhaustion apart from auth/permission, 404, connection errors, and timeouts. When the quota is exhausted, the reset time is shown. Atom fallback failure and use of the old list are both stated visibly, and the old list is not called "confirmed latest".
- The standalone bootstrap install script runs before the plugin loads and remains a self-contained downloader; the environment proxy compatibility layer in this section applies to in-plugin update requests, and the old host or every download tool cannot be claimed to have been reworked.

## Acceptance requirements

1. In a temporary DSH_HOME/profile, install the public 1.6.28 with the real DSH CLI; the old panel rollback creates the link and reproduces the missing dependency.
2. The new installer repairs the broken link; the new panel rolls back an old snapshot and re-upgrades; every step imports the entry in a new process.
3. After a real install completes, inject one verification failure and confirm that package.json, the lock file, the original version's dependencies, and the entry are restored.
4. Run the flows above and the automated tests on a Windows 4090 real machine; compare the pre-existing settings files and the proxy registry digest, and do not touch a running DSH.
5. A local temporary HTTPS service and CONNECT proxy verify real TLS, proxy authentication, cross-origin token isolation, response limits, and overall timeouts. The test CA is loaded only through the test child process environment and never enters the system certificate store.
6. Before release, save the real artifacts, test results, and verification records. Node/Electron import and service registration verification is not the same as full acceptance of the user's desktop GUI.

Reusable real-machine entry point: `scripts/verify-rollback-runtime.mjs`. Use only a freshly created isolated profile, explicitly set `PURGE_TEST_HOME`, `PURGE_TEST_PROFILE`, and `PURGE_DSH_CLI`, and pass in the old-version and candidate-version tgz files; never use a day-to-day user profile as the test fixture.
