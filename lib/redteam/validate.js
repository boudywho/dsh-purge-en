/**
 * Validation and normalization before a write (zero dependencies).
 *
 * Extracted from core.js: these functions decide "which values may enter the store", which is
 * where the security boundary lives (path traversal, illegal enums), so they deserve their own
 * place, their own read, and their own tests.
 */

import { assertWithinRoots } from '../path-boundary.js'

export const WEBSHELL_TYPES = ['behinder', 'godzilla', 'antSword', 'antsword', 'custom']
export const WEBSHELL_STATUSES = ['online', 'offline', 'dead', 'unknown']

/**
 * Normalize the shell type: case-insensitive, and the Chinese aliases for Behinder /
 * Godzilla / AntSword are accepted too.
 * Throw on anything unrecognized instead of silently storing the raw text — the panel's "the
 * user cannot connect" red flag and the session page's connection-password copy both key off
 * this field; storing a misspelled value raises nothing and silently breaks both checks.
 * @param value - raw value (may be empty).
 * @returns the normalized value, or null (an empty value is legal = not declared).
 */
export function normalizeShellType(value) {
  const raw = value === undefined || value === null ? '' : String(value).trim()
  if (raw === '') return null
  const lower = raw.toLowerCase()
  // i18n: escaped host-language matcher (behavior unchanged)
  if (/behinder|\u51b0\u874e/.test(lower)) return 'behinder'
  // i18n: escaped host-language matcher (behavior unchanged)
  if (/godzilla|\u54e5\u65af\u62c9/.test(lower)) return 'godzilla'
  // i18n: escaped host-language matcher (behavior unchanged)
  if (/antsword|\u8681\u5251/.test(lower)) return 'antSword'
  // i18n: escaped host-language matcher (behavior unchanged)
  if (lower === 'custom' || lower === 'custom-shell' || /\u81ea\u5b9a\u4e49|\u81ea\u7814/.test(raw)) return 'custom'
  throw new Error("webshell shell_type is invalid: " + JSON.stringify(value)
    + '. Delivery requires **a Behinder shell (behinder) / a Godzilla shell (godzilla)** (the user must be able to connect on their own); '
    + 'for any other type fill in custom (temporary relay only — the panel flags it as "the user cannot connect").')
}

/** Normalize the shell status (the UI shows three states: online/offline/unknown). */
export function normalizeShellStatus(value) {
  const raw = String(value === undefined || value === null ? '' : value).trim().toLowerCase()
  const aliases = { up: 'online', alive: 'online', down: 'offline', failed: 'offline', removed: 'dead' }
  const normalized = aliases[raw] || raw
  if (normalized === '') return 'online'
  if (!WEBSHELL_STATUSES.includes(normalized)) {
    throw new Error("webshell status is invalid: " + JSON.stringify(value) + ". The only legal values are " + WEBSHELL_STATUSES.join(" / ") + ".")
  }
  return normalized
}


/**
 * The path must sit inside an allowed root (traversal guard).
 *
 * Why this is needed: `readAttackFile` / `pocGet` read the **path column in the database**, and
 * that column is written by the agent itself via `addAttackFile` / `savePoc` — untrusted input
 * by definition. Fill it with `/etc/passwd` or `~/.ssh/id_rsa` and one click in the panel reads
 * the file into the browser. `deletePoc` always had a startsWith guard; the read and write paths
 * were missing it, and this consolidates both into one shared implementation.
 * @param target - the path to validate.
 * @param allowedRoots - allowed roots (array).
 * @returns the normalized absolute path.
 * @throws on escape (callers treat it as "not found"; never return content silently).
 */
export function assertPathWithin(target, allowedRoots) {
  return assertWithinRoots(target, allowedRoots)
}
