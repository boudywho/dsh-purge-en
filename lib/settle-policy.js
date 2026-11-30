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

/**
 * Whether to restart after "Apply" is clicked. The web and desktop paths share one rule:
 * restart when the prompt has already been written, or when this run wrote patches. Code patches
 * that do not match the current version do not cancel the restart.
 * On a sealed package the only extra step is the package swap, so it gets no separate decision.
 * Cooldown does not live here — otherwise a first restart that failed to swap the asar would make
 * the second Apply read as a cancel.
 */
export function applyShouldRestart({
  complete = false,
  sealed = false,
  appliedCount = 0,
  promptReady = false,
} = {}) {
  // Sealed desktop: after clicking "Apply" the app must quit completely to swap the asar / load resources/app, regardless of whether patches are marked applied.
  if (sealed) return true;
  if (complete || promptReady) return true;
  return Number(appliedCount) > 0;
}
