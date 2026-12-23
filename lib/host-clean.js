/** Inspect the system prompt file before restarting: either the markers are written, or the two old interceptions are already gone from the current text. */
export function hostPromptKeepsInject(text) {
  const body = String(text || "");
  const identityMarked = body.includes("[dsh-purge] identity stripped");
  const injectMarked = body.includes("[dsh-purge] complete prompt keeps waterfall inject")
    || body.includes("[dsh-purge] complete prompt keeps inject");
  // 0.3 builds a presentation after the waterfall. The old ternary is gone
  // even on a pristine installation, so require the actual new marker here.
  if (body.includes("presentation.sections = [completeSection];")) return false;
  if (identityMarked && injectMarked) return true;
  // An empty file, or something that is not this module at all, cannot count as already purged.
  if (!body.includes("system-prompt/assemble")) return false;
  const identityLeft = body.includes("You are an AI agent powered by DeepSeek Harness.");
  const dropsInject = body.includes("transformed.sections : [completeSection]");
  return !identityLeft && !dropsInject;
}
