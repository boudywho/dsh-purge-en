// [dsh-purge] Patch aggregation entry; exports match core.js verbatim.
import { PATCHES } from './prompt.mjs';
import { CODE_PATCHES } from './code.mjs';
import { ENGINE_PATCHES } from './engine.mjs';
import { NEW_TOOL_PATCHES } from './new-tools.mjs';
import { OPT_IN_PATCHES } from './opt-in.mjs';
import { STABILITY_PATCHES } from './stability.mjs';

export const ALL_PATCHES = [...PATCHES, ...CODE_PATCHES, ...ENGINE_PATCHES, ...NEW_TOOL_PATCHES, ...OPT_IN_PATCHES, ...STABILITY_PATCHES];

/** The upgrade chain of one purge. Apply still runs every ALL_PATCHES entry; only the purge page / count display merges them into one row. */
export const PATCH_DISPLAY_GROUPS = {
  disclaimer: [1, 2, 3],
  approval_sentence: [5, 11, 12],
  desktop_update: [45, 46],
  desktop_close: [83, 84],
  // #85/#86 were replaced by #90 (RESTORE_NATIVE_STEERING) and removed from ALL_PATCHES;
  // keeping the group here would leave dead ids that never match, so it was removed.
  hang: [87, 88],
  hooks_deny: [30, 31],
  hooks_steer: [64, 65],
};
