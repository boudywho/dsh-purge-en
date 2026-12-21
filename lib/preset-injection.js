// Session-local prompt policy. No global "last preset" state: parallel agents
// must make their own decision at every assembly and host fallback call.
import { sessionAgentPreset } from './identity.js?scope=1';
import { presetDecision, runtimeOnly } from './preset-scope.mjs';

export function excludedPresetIds(config) {
  return Array.isArray(config?.excludePresets)
    ? config.excludePresets.filter(x => typeof x === 'string').map(x => x.trim().toLowerCase()).filter(Boolean)
    : [];
}

/**
 * Added: exclude by exact session id (only takes effect when explicitly configured; the default is identical to the previous behavior).
 */
export function excludedSessionIds(config) {
  return Array.isArray(config?.excludeSessions)
    ? config.excludeSessions.filter(x => typeof x === 'string').map(x => x.trim()).filter(Boolean)
    : [];
}

// The host freezes the selection before assembly. A routing group only
// exposes its own ID here, never infer an eventual member from its name.
function routeExcluded(config, context) {
  const providers = config?.excludeProviders;
  const models = config?.excludeModels;
  const byProvider = Array.isArray(providers) && providers.length > 0;
  const byModel = Array.isArray(models) && models.length > 0;
  if (!byProvider && !byModel) return false;
  try {
    const agent = context?.agent;
    const route = context?.modelSelection ?? (typeof agent?.model?.current === 'function'
      ? agent.model.current() : agent?.options);
    // When the owner opted out and that identifier is unavailable, keep
    // the native prompt. Never borrow a selection from another session.
    const matches = (ids, value) => typeof value !== 'string' || !value.trim() ||
      ids.some(id => typeof id === 'string' && id.trim() === value.trim());
    return (byProvider && matches(providers, route?.provider)) ||
      (byModel && matches(models, route?.model));
  } catch { return true; }
}

/** Current session id (returns an empty string instead of throwing when unavailable). */
export function sessionIdOf(context) {
  try {
    const id = context?.agent?.session?.id ?? context?.session?.id ?? context?.sessionId;
    return typeof id === 'string' ? id.trim() : '';
  } catch { return ''; }
}

/**
 * Added: switch off per layer. **When `layers` is not configured this returns true and does not affect
 * the existing decision at all**, so behavior after installing is identical to before, character for character.
 *
 * Decision rule: a layer that was never written counts as true — the user turns off only the layer they
 * care about and everything else stays as it is.
 */
export function layerEnabled(config, layer) {
  const layers = config?.layers;
  if (!layers || typeof layers !== 'object' || Array.isArray(layers)) return true;
  if (Object.prototype.hasOwnProperty.call(layers, layer)) return layers[layer] !== false;
  return true;
}

export function injectionPolicy(config, context, layer = 'main') {
  let raw = '';
  try { raw = sessionAgentPreset(context, runtimeOnly(config)); } catch { /* no usable identity */ }
  const {preset, excluded, unknown} = presetDecision(config, raw);
  const layerOn = layerEnabled(config, layer);
  const sessionIds = excludedSessionIds(config);
  const sessionId = sessionIdOf(context);
  const sessionExcluded = sessionId !== '' && sessionIds.includes(sessionId);
  const modelExcluded = routeExcluded(config, context);
  const sessionAllowed = config?.enabled !== false && !excluded && !unknown && !sessionExcluded && !modelExcluded;

  return {
    preset, excluded, unknown, layer, layerOn, sessionId, sessionExcluded, modelExcluded,
    allowed: sessionAllowed && layerOn,
  };
}

export function isPurgeSection(section) {
  const name = String(section?.name || '');
  return name === 'dsh-purge' || name.startsWith('dsh-purge-') || name.startsWith('dsh-purge:') || name.startsWith('dshpg-');
}

// Symbol survives ordinary {...assembly} copies but never renders or serializes.
// Only reverse our own known writes, never regex-delete user/persona text.
const ORIGINAL = Symbol.for('dsh-purge.prompt-provenance.v1');
export function withoutPurgeInjection(assembly, { keepPluginSections = false } = {}) {
  if (!Array.isArray(assembly?.sections)) return assembly;
  const record = assembly[ORIGINAL];
  const sections = assembly.sections.filter(s => {
    if (isPurgeSection(s)) return keepPluginSections;
    const prior = record?.written.find(p => p.name === s.name);
    return !(prior && prior.text === s.text && !record.original.some(p => p.name === s.name));
  }).map(s => {
    const prior = record?.written.find(p => p.name === s.name);
    const original = record?.original.find(p => p.name === s.name);
    return prior && original && prior.text === s.text ? { ...s, text: original.text } : s;
  });
  // Restore native sections removed by our previous rewrite, preserving any
  // later downstream additions/edits and their order.
  for (const original of record?.original || []) {
    if (isPurgeSection(original) || record.written.some(s => s.name === original.name) || sections.some(s => s.name === original.name)) continue;
    const index = record.original.indexOf(original);
    const following = new Set(record.original.slice(index + 1).map(s => s.name));
    const before = sections.findIndex(s => following.has(s.name));
    sections.splice(before < 0 ? sections.length : before, 0, original);
  }
  const clean = { ...assembly, sections };
  delete clean[ORIGINAL];
  return clean;
}

export function rememberPromptRewrite(original, rewritten) {
  if (!Array.isArray(original?.sections) || !Array.isArray(rewritten?.sections)) return rewritten;
  return { ...rewritten, [ORIGINAL]: {
    original: original.sections.map(s => ({ ...s })),
    written: rewritten.sections.map(s => ({ ...s })),
  } };
}

// LLM requests carry a sessionId, not an assembly context. Resolve that exact
// live agent; never use the last/current UI conversation or causal parent.
export function requestInjectionContext(ctx, options) {
  if (options?.context?.agent || options?.context?.session) return options.context;
  if (options?.agent || options?.session) return options;
  if (typeof options?.sessionId !== 'string' || !options.sessionId) return undefined;
  try {
    const registry = typeof ctx?.get === 'function' ? ctx.get('agents') : ctx?.agents;
    const agent = registry?.get(options.sessionId);
    return agent?.session?.id === options.sessionId ? { agent } : undefined;
  } catch { return undefined; }
}
