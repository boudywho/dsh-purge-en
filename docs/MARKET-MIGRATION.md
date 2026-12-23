# Installing or migrating Purge from a plugin market

For a first install, open DSH "Plugins → Discover → Add index source" and enter `https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json`, search for `dsh-purge-community`, and check that the author credits `boudywho` and the upstream projects. If you enter through a third-party market, verify the version and install source shown on the card first. If the card is stale or the search finds nothing, add the index above directly. You can also install the pinned TGZ straight from "Plugins → Add plugin" without a market index. [Example of filling in the install window](INSTALLATION.md#install-addresses)

## Where the community index is hosted

The canonical index lives on the `market-index` branch (`refs/heads/market-index`) of `boudywho/dsh-purge-en` and is served through raw.githubusercontent.com:

```text
https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json
```

- On DSH 0.3.0+, "Plugins → Discover → Add index source" also accepts the Git form `git+https://github.com/boudywho/dsh-purge-en.git?ref=market-index`, which resolves the same branch.
- An optional GitHub Pages mirror may be enabled for convenience, but the raw.githubusercontent.com URL above is the canonical address and the one to use when a card is stale or missing.
- The `market-index` branch is generated from stable releases; the branch tip is updated to point at a fixed commit whose package includes the Windows package-swap helper and its SHA-256 manifest.

## How a third-party market tracks stable releases

- **Wire it to the DSH index**: on every refresh, match against `plugins` in the index above by the full package name `dsh-purge-community` and `repository.url`. Pick the stable version compatible with the target host and keep the `source.url`, full `source.commit` and `engines` of **the same** version record. The catalog contains other plugins, so the first entry must not be taken as the community edition.
- **Show a TGZ install button**: on refresh, read the tag from [the latest stable GitHub release](https://github.com/boudywho/dsh-purge-en/releases/latest), select the TGZ in that release whose name contains the same version number, and hand its full download URL to DSH. When the user names a version, use the corresponding tag. For long-term listings, link to the release page or re-resolve on refresh; copying the command for one version out of the README as a permanent entry installs an old package.
- **Keep the install source reproducible**: pass a pinned-version TGZ or a pinned commit to DSH. Writing `releases/latest/download/…` straight into the profile leaves a floating dependency behind, and pnpm may re-request it when other plugins are installed offline later. [Migration notes for an existing floating dependency](INSTALLATION.md#floating-download-url-in-an-old-profile-blocks-other-plugins-164)
- **Leave the npm registry at its working value**: the "Install source" field only downloads npm dependencies such as `yaml`. Keep the official npm registry or the user's working private registry; do not point it at a GitHub repository.

## Old version already installed: migrate directly, do not uninstall first

When the market says "already installed as dsh-purge", that does not mean the community edition is in place. Both packages share the same entry ID, and forcing them to be enabled at the same time conflicts. Use the [macOS / Windows install entry points in the README](../README.md); they verify the source and SHA256, back up first, then migrate to the current profile. **Do not uninstall first, do not delete DSH_HOME, and do not clear the prompts.**

1. Confirm the target DSH, data directory and profile. Run the installer's `--dry-run` (Windows `-DryRun`) to check; name the path explicitly when it is not unique. Do not copy another user's directory.
2. Drop the dry-run to perform the migration. Other install operations have to finish first; there is no need to stop chatting or to restart DSH automatically.
3. The installer keeps prompts, rules, update preferences, permissions, other plugins and the old package files. Only the Purge bundle and the recognized old package `name` references are switched; configuration values and comments are preserved.
4. On success, record the `backup_id`. Let the user quit and reopen manually when convenient, then confirm the loaded version; installing, applying host patches and restarting are three separate actions, and the last two are never performed automatically.

### What agents must watch out for

- The official host CLI has consistent install rules, but a third-party market may add directory filtering, duplicate-install protection, source conversion and load verification. A market page listing the plugin does not mean its `index.json` contains the plugin.
- No npm publication does not mean there is no install package. The standalone index is <https://raw.githubusercontent.com/boudywho/dsh-purge-en/market-index/index.json>, and Git versions pin the full commit SHA. A missing third-party index entry should be fixed in the generator; npm metadata must not be fabricated and integrity checks must not be weakened.
- Migration only recognizes the standard entries for `dsh-purge`, redteam, presets, store, ui. Manual `insert`, unknown IDs, dynamic package names and invalid YAML keep failing and restoring dependencies; report the specific entry conflict instead of deleting parameters or blindly disabling entries to make the error go away.
- `migrated_references` is the number of package references actually rewritten. 0 does not mean failure: without an explicit old-package override there is nothing to rewrite. After success, also check that the enabled list holds only the community package, that the configuration composes without duplicate IDs, and that the user's configuration values are still there.
- Roll back with `purge-community rollback <backup_id>`, which restores the old package entry and keeps the current configuration values. Concurrent configuration edits, a corrupted migration record and a failed restore must be reported explicitly with the recovery directory retained; a backup existing is not the same as a successful rollback.
- On failure, ask only for the redacted market name/version, DSH version, system, install source and error code; do not collect full prompts, keys, configuration or backups.

## Testing and boundaries

`scripts/check-market-migration-runtime.mjs <official CLI> <old tgz> <candidate tgz>` creates a brand-new isolated home, performs a real install, configuration composition, rollback, re-upgrade and failure recovery, and checks private-content sentinels. It does not start the host or run plugin apply, and it is not a full model-behavior test. It has to be run on both Mac and Windows.

The migration hints in the third-party dsh-market and the community index generator have to be merged and shipped by their maintainers. Our new standalone installer can be used for migration first; it cannot be claimed that updating Purge changes market interception logic that has not yet loaded Purge.
