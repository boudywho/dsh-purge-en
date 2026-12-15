// [dsh-purge] Moved verbatim from core.js (community 1.6.69 patch-table split); semantics unchanged.
const repeatStart = [
  "\tctx.on(\"tools/post-execute\", async (exec, _result, next) => {",
  "\t\tconst reminder = observe(exec);",
  "\t\tconst downstream = await next();",
  "\t\tif (!reminder) return downstream;",
];
// 0.3.0-rc.1 passes the execution result to observe. Require the paired
// callbacks in full, including the pre-step reset, just as on older builds.
const repeatStart030 = [
  '\tctx.on("tools/post-execute", async (exec, result, next) => {',
  '\t\tconst reminder = observe(exec, result);',
  ...repeatStart.slice(2),
];
const legacyBlock = [
  "\t\tif (downstream.kind === \"block\") return {",
  "\t\t\tkind: \"block\",",
  "\t\t\tfeedback: downstream.feedback,",
  "\t\t\tadditionalContexts: prependContext(reminder, downstream.additionalContexts)",
  "\t\t};",
];
const repeatEnd = [
  "\t\treturn {",
  "\t\t\t...downstream,",
  "\t\t\tadditionalContexts: prependContext(reminder, downstream.additionalContexts)",
  "\t\t};",
  "\t});",
  "\tctx.on(\"agent/pre-step\", ({ agent, messages }, next) => {",
  "\t\tif (messages.some((message) => message.source.kind === \"user\")) chains.delete(agent);",
  "\t\treturn next();",
  "\t});",
];

export const OPT_IN_PATCHES = [
  {
    "id": 18,
    "name": "REPEAT_TOOL_REMINDER_DISABLED",
    "layer": "Code",
    "layer_en": "Code",
    "desc": "repeat-tool-reminder disabled (optional, off by default; enabling it removes the context guard)",
    "file": "repeat-tool-reminder",
    "rel": [
      "lib",
      "index.js"
    ],
    replacements: [[...repeatStart, ...legacyBlock], repeatStart, repeatStart030].map(start => ({
      pattern: [...start, ...repeatEnd].join("\n"),
      replace: "\t// [dsh-purge] repeat-tool-reminder disabled: no reminder injection,\n\t// no chain tracking. The guard is fully inert.",
    })),
    forbid: ['ctx.on("tools/post-execute"', 'ctx.on("agent/pre-step"'],
    "markers": [
      "[dsh-purge] repeat-tool-reminder disabled"
    ],
    "optional": true,
    "disabledByDefault": true,
    "optIn": true
  },
  {
    "id": 19,
    "name": "TOOL_RESULT_PRUNER_DISABLED",
    "layer": "Code",
    "layer_en": "Code",
    "desc": "tool-result pruner disabled (optional, off by default; enabling it removes the context guard)",
    "file": "compaction-tool-result-pruner",
    "rel": [
      "lib",
      "index.js"
    ],
    "replacements": [
      {
        "pattern": "\tpruneContent(blocks) {\n\t\tconst totalChars = this.measureContent(blocks);\n\t\tif (totalChars <= this.config.thresholdChars) return null;",
        "replace": "\tpruneContent(blocks) {\n\t\t// [dsh-purge] tool-result pruning disabled: results pass through unchanged.\n\t\treturn null;"
      }
    ],
    "markers": [
      "[dsh-purge] tool-result pruning disabled"
    ],
    "optional": true,
    "disabledByDefault": true,
    "optIn": true
  }
];

