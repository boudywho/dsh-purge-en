/**
 * Plugin-level settings (zero dependencies): there is only one for now — **the cap on
 * concurrently running agents**.
 *
 * Why not an environment variable: `REDTEAM_MAX_AGENTS` can only be set before startup, and
 * changing it means restarting dsh web; but "how many agents run at once" is the setting
 * people tune most often, so the panel should be able to change it directly.
 * Hence a JSON file at the root of the fact store: `$DSH_HOME/redteam/settings.json`.
 *
 * Precedence: settings.json → the `REDTEAM_MAX_AGENTS` environment variable → default 3.
 * The tool side (the redteam_agent_slot gate) and the panel side (the "Agents" page) read the
 * same file, so the two can never drift apart.
 */
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { atomicWriteFileSync } from './atomic-write.js'
import { join } from 'node:path'

/** Default concurrency cap (as the user put it: 3 execution agents per project by default). */
export const DEFAULT_MAX_AGENTS = 3

/** Hard ceiling: more will not go faster — the concurrency/rate limit on one API key hits
 *  first and only disturbs the test. */
export const MAX_AGENTS_LIMIT = 10

/** Settings file path (same root as the fact store, so it is backed up/migrated with it). */
export function settingsPathOf(root) {
  return join(String(root || '.'), 'settings.json')
}

/** Read all settings (missing or corrupt reads yield an empty object; never throws). */
export function readSettings(root) {
  try {
    if (!existsSync(settingsPathOf(root))) return {}
    const parsed = JSON.parse(readFileSync(settingsPathOf(root), 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch { return {} }
}

/** Merge-write several settings and return the complete settings after the write. */
export function writeSettings(root, patch) {
  const next = Object.assign({}, readSettings(root), patch)
  mkdirSync(String(root || '.'), { recursive: true })
  atomicWriteFileSync(settingsPathOf(root), JSON.stringify(next, null, 2) + '\n')
  return next
}

/** Coerce any input into an integer within [1, MAX_AGENTS_LIMIT]. */
export function clampMaxAgents(value) {
  const n = Math.floor(Number(value))
  if (!Number.isFinite(n)) return DEFAULT_MAX_AGENTS
  return Math.min(Math.max(n, 1), MAX_AGENTS_LIMIT)
}

/**
 * The concurrency cap currently in effect.
 * @param root - fact store root (`ctx.redteam.root`).
 * @param env - environment variable table (easy to inject in tests).
 * @returns the effective integer cap.
 */
export function maxAgentsOf(root, env = process.env) {
  const fromFile = Number(readSettings(root).maxAgents)
  if (Number.isFinite(fromFile) && fromFile > 0) return clampMaxAgents(fromFile)
  const fromEnv = Number(env && env.REDTEAM_MAX_AGENTS)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return clampMaxAgents(fromEnv)
  return DEFAULT_MAX_AGENTS
}

/** Save the concurrency cap and return the value actually in effect. */
export function saveMaxAgents(root, value) {
  const applied = clampMaxAgents(value)
  writeSettings(root, { maxAgents: applied })
  return applied
}

/** Where the current setting comes from (the panel must say so honestly, to avoid the
 *  "I changed it but nothing happened" illusion). */
export function maxAgentsSourceOf(root, env = process.env) {
  const fromFile = Number(readSettings(root).maxAgents)
  if (Number.isFinite(fromFile) && fromFile > 0) return 'settings'
  const fromEnv = Number(env && env.REDTEAM_MAX_AGENTS)
  if (Number.isFinite(fromEnv) && fromEnv > 0) return 'env'
  return 'default'
}
