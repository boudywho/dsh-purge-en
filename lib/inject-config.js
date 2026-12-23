// Reading and writing the injection-layer config (through the official configEditor service).
//
// Why not write the profile file directly:
//   configEditor is the host-provided proper entry point; it owns "validate + persist + Loader
//   coordination". Bypassing it and editing JSON directly desynchronizes the Loader from the
//   real config and loses validation.
//
// Reload safety: the host contract for systemPrompt.section(section) is to return () => void (a
// disposer), and index.js's addPromptSection already registers those disposers through
// ctx.effect, so reloading the entry correctly retracts old sections instead of registering them
// twice.
import { createHash } from 'node:crypto';
import { presetScope, scopePatch } from './preset-scope.mjs';
import { excludedSessionIds } from './preset-injection.js';

/** Only these fields may be written; everything else is ignored so UI edits cannot overwrite other user-written configuration. */
const EDITABLE_LAYER_FIELDS = ['main', 'boost', 'protocol'];

function cleanList(value, { lower = false } = {}) {
  if (!Array.isArray(value)) return null;
  const out = [];
  for (const item of value) {
    if (typeof item !== 'string') continue;
    let s = item.trim();
    if (!s) continue;
    if (lower) s = s.toLowerCase();
    if (!out.includes(s)) out.push(s);
  }
  return out;
}

function cleanLayers(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const out = {};
  for (const key of EDITABLE_LAYER_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(value, key)) {
      out[key] = value[key] !== false;
    }
  }
  return out;
}

/**
 * Merge the patch submitted by the UI into the current config, whitelisted fields only.
 * Returns the new config; any invalid input keeps the old value as-is, never throws.
 */
export function mergeInjectConfig(current, patch) {
  const next = { ...(current && typeof current === 'object' ? current : {}) };
  if (!patch || typeof patch !== 'object') return next;

  if (Object.hasOwn(patch, 'enabled') && typeof patch.enabled === 'boolean') next.enabled = patch.enabled;
  const presets = cleanList(patch.excludePresets, { lower: true });
  if (presets) next.excludePresets = presets;

  const sessions = cleanList(patch.excludeSessions);
  if (sessions) next.excludeSessions = sessions;
  for (const field of ['excludeProviders', 'excludeModels']) {
    const ids = cleanList(patch[field]);
    if (ids && patch[field].every(id => typeof id === 'string')) next[field] = ids;
  }

  const layers = cleanLayers(patch.layers);
  if (layers) next.layers = { ...(next.layers && typeof next.layers === 'object' ? next.layers : {}), ...layers };

  return next;
}

/** The current injection config as returned by GET (normalized, unrelated fields dropped). */
export function describeInjectConfig(config, { preset } = {}) {
  const layers = config?.layers && typeof config.layers === 'object' ? config.layers : null;
  const form = {
    enabled: config?.enabled !== false,
    ...presetScope(config),
    excludeSessions: excludedSessionIds(config),
    excludeProviders: cleanList(config?.excludeProviders) || [],
    excludeModels: cleanList(config?.excludeModels) || [],
    // null means "no per-layer config", in which case all three layers follow enabled
    layers: layers
      ? {
          main: layers.main !== false,
          boost: layers.boost !== false,
          protocol: layers.protocol !== false,
        }
      : null,
    preset: typeof preset === 'string' ? preset : '',
    // what the current session actually resolves to
    layersActive: {
      main: config?.enabled !== false && (!layers || layers.main !== false),
      boost: config?.enabled !== false && (!layers || layers.boost !== false),
      protocol: config?.enabled !== false && (!layers || layers.protocol !== false),
    },
  };
  // Optimistic concurrency for this form only. Never hash or expose private
  // profile fields, and never persist a UI revision into Cordis overrides.
  const revision = createHash('sha256').update(JSON.stringify([
    form.enabled, form.layers, form.excludeSessions, form.excludeProviders, form.excludeModels,
  ])).digest('hex');
  return { ...form, revision };
}

/**
 * Locate this plugin's entry in the Loader.
 * Only searches the same root Include (consistent with profileOwnsPreset): no crossing
 * profiles, no guessing by display name.
 */
export function findPluginEntry(ctx, packageName = 'dsh-purge-community', addressable) {
  const loader = typeof ctx?.get === 'function' ? ctx.get('loader') : ctx?.loader;
  // New hosts expose the active profile via ConfigEditor. A loader may
  // enumerate other profiles, and need not be exposed by a future host.
  const entries = typeof loader?.entries === 'function' ? loader.entries() : addressable;
  if (!entries) return undefined;
  const names = new Set([packageName, 'dsh-purge']);
  const candidates = [...entries].filter(entry =>
    names.has(entry?.options?.name) && !entry.disabled);
  // Modern Cordis binds the route context to the exact loader entry.
  const owner = ctx?.fiber?.entry;
  if (owner) return candidates.includes(owner) ? owner : undefined;
  // A legacy host without an owner can only identify a unique active entry.
  return candidates.length === 1 ? candidates[0] : undefined;
}

/**
 * Write config through the official API.
 * When configEditor or the entry is unavailable we return { ok:false, error } and let the
 * caller decide how to present it — never fall back to hand-writing the file.
 */
export async function writeInjectConfig(ctx, patch, roster) {
  const editor = typeof ctx?.get === 'function' ? ctx.get('configEditor') : ctx?.configEditor;
  const edit = typeof editor?.edit === 'function' ? editor.edit : editor?.editRow;
  if (typeof edit !== 'function') {
    return { ok: false, error: 'host configEditor service unavailable' };
  }
  const addressable = typeof editor.entries === 'function' ? new Set(editor.entries()) : undefined;
  const entry = findPluginEntry(ctx, undefined, addressable);
  if (!entry) {
    return { ok: false, error: 'could not uniquely locate this plugin config, nothing saved' };
  }
  if (addressable && !addressable.has(entry)) {
    return { ok: false, error: 'loader entry is not addressable by configEditor' };
  }
  let result = null;
  await edit.call(editor, entry, (current) => {
    if (!roster && patch?.expectedRevision !== undefined &&
        patch.expectedRevision !== describeInjectConfig(current).revision) {
      throw Object.assign(Error('Configuration changed in another place; reload before saving.'), {code: 'PURGE_SETTINGS_CONFLICT'});
    }
    result = roster
      ? { ...current, ...scopePatch(current, patch, roster) }
      : mergeInjectConfig(current, patch);
    return result;
  });
  if (!result) return { ok: false, error: 'configEditor did not apply the edit' };
  return { ok: true, config: describeInjectConfig(result) };
}
