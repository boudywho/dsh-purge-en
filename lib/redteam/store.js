import { pauseState } from "../pause-state.mjs";
/**
 * RedTeam asset library — Cordis host plugin shell
 *
 * Job: publish {@link RedteamStore} as the process-level service `ctx.redteam` so that
 *   · the client UI (through the dsh-redteam-ui HTTP bridge)
 *   · the tool rows of every role agent (preset plane, injecting ctx.redteam)
 * all read the same SQLite fact store.
 *
 * Plane: host. Asset data has to be shared across sessions by later vulnerability
 * detection/exploitation/internal-network agents, so the service instance must be unique
 * per process and cannot live in a preset.
 *
 * Zero external dependencies: node: built-ins only, so resolution never fails when a
 * profile cannot see node_modules.
 */
import { join } from 'node:path'
import { homedir } from 'node:os'
import { readFileSync } from 'node:fs'
import { RedteamStore } from './store-core.js'

/** Cordis plugin name. */
export const name = 'redteam-store'

/** No hard dependencies: the data layer activates without any other service. */
export const inject = []

/**
 * Resolve the data root: explicit config > REDTEAM_HOME > $DSH_HOME/redteam.
 * The composition layer usually supplies an absolute path via `!!js dshHomePath('redteam')`.
 */
function resolveRoot(config) {
  if (config && typeof config.root === 'string' && config.root.length > 0) return config.root
  if (process.env.REDTEAM_HOME) return process.env.REDTEAM_HOME
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  return join(home, 'redteam')
}

/**
 * This plugin's own package name and version (used by the UI's "version + auto update").
 *
 * Why try two locations: the market package `dsh-redteam-mode` keeps its package.json next to
 * this file (the generated lib/); when this package is mounted on its own, it sits one level
 * up. If neither can be read we return null and the UI shows "version unknown", which breaks
 * nothing.
 */
function readSelfPackage() {
  for (const rel of ['../package.json', '../../package.json']) {
    try {
      const pkg = JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8'))
      if (pkg && typeof pkg.name === 'string' && typeof pkg.version === 'string') {
        return {
          name: pkg.name,
          version: pkg.version,
          description: typeof pkg.description === 'string' ? pkg.description : '',
          homepage: typeof pkg.homepage === 'string' ? pkg.homepage : null,
        }
      }
    } catch { /* try the next candidate */ }
  }
  return null
}

/**
 * @param ctx - plugin context.
 * @param config - `{ root?: string }`.
 */
export function apply(ctx, config = {}) {
  if (pauseState(ctx).paused) return;
  const root = resolveRoot(config)
  const store = new RedteamStore(root)
  /* Package identity hangs off the store: the UI bridge (redteam-ui) reads its version display
     and update logic from here, so no version number is hardcoded in generated output. */
  const self = readSelfPackage()
  if (self !== null) {
    try { store.plugin = Object.freeze(self) } catch { /* ignore */ }
  }

  // The service closes when the fiber unloads: every SQLite handle is released in one place.
  ctx.effect(() => () => store.close())

  ctx.provide('redteam', store)
}

export { RedteamStore }
