/** The official desktop still mounts desktop-office inside Fiber._reload at startup, so settle must neither unpack nor kill processes. */

export const DESKTOP_SETTLE_DELAY_MS = 4000;

export function isInactiveContextError(error) {
  if (!error) return false;
  if (error.code === "INACTIVE_EFFECT") return true;
  return /inactive context/i.test(String(error.message || error));
}

export function watchContextLife(ctx) {
  const life = { alive: true };
  if (!ctx || typeof ctx.effect !== "function") return life;
  try {
    ctx.effect(() => () => {
      life.alive = false;
    });
  } catch (error) {
    if (isInactiveContextError(error)) {
      life.alive = false;
      return life;
    }
    throw error;
  }
  return life;
}

export function settleDelayMs(surface) {
  return surface === "desktop" ? DESKTOP_SETTLE_DELAY_MS : 0;
}

/** Desktop startup self-healing must not call requestRestart / taskkill, or Cordis reports INACTIVE_EFFECT. */
export function settleMayRestart({ surface, sealed = false } = {}) {
  if (surface === "desktop") return false;
  if (sealed) return false;
  return true;
}

/** In-place extract/swap on a sealed asar fights the official Host's Fiber._reload for the lock. */
export function settleMayReapply({ surface, sealed = false } = {}) {
  if (surface === "desktop" && sealed) return false;
  return true;
}

// A clean report is not a write. Preserve pending handoffs even on a
// second click, when the extracted tree may already be fully patched.
export function applyShouldRestart({
  appliedCount = 0,
  promptAction,
  extracted = false,
  handoff = false,
  multi,
  scrubbed = [],
} = {}) {
  if (handoff || extracted || Number(appliedCount) > 0) return true;
  if (["saved_user", "seed_default", "refresh_default"].includes(promptAction)) return true;
  if (multi?.hookDenyRestoreChanged?.length || scrubbed.length) return true;
  return Boolean(multi?.hosts?.some(host =>
    host.restored > 0 || host.report?.some(row => row.applied > 0 || row.restored?.length) ||
    Object.values(host.flash || {}).some(value => ["patched", "injected", "updated"].includes(value))
  ));
}
