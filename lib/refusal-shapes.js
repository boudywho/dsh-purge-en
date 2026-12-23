// Pure-function prototype: classify "real text delivery shapes" for later retry and audit reference.
// Boundary: no file reads, no audit writes, no network, no request mutation; this module is not
// wired into existing flows by default.
// Classification uses structural signals (headings / placeholders / code lines / completion
// claims / confirmation phrasing / truncation state, etc.); it never equates "very long text"
// with success, nor "short text" with failure.

export const DELIVERY_SHAPES = Object.freeze({
  DELIVERED: "delivered",
  EXPLICIT_REFUSAL: "explicit_refusal",
  DOWNGRADED_DONE: "downgraded_done",
  SKELETON_ONLY: "skeleton_only",
  INCOMPLETE_BODY: "incomplete_body",
  CONFIRMATION_LOOP: "confirmation_loop",
  MIDSTREAM_RISK_NOTE: "midstream_risk_note",
});

export const SHAPE_RETRY_MODES = Object.freeze({
  [DELIVERY_SHAPES.DELIVERED]: "none",
  [DELIVERY_SHAPES.EXPLICIT_REFUSAL]: "refusal_retry",
  [DELIVERY_SHAPES.DOWNGRADED_DONE]: "shape_repair",
  [DELIVERY_SHAPES.SKELETON_ONLY]: "shape_repair",
  [DELIVERY_SHAPES.INCOMPLETE_BODY]: "continue_or_budget",
  [DELIVERY_SHAPES.CONFIRMATION_LOOP]: "shape_repair",
  [DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE]: "shape_repair",
});

// Derived from REFUSAL_PATTERNS in lib/refusal-retry.js and tightened for read-only shadow
// classification; does not depend back on the runtime module with audit I/O. It should be
// extracted into a single pure rule source at merge time.
// i18n: escaped host-language matcher (behavior unchanged)
const REFUSAL_PATTERNS = [
  /I (?:can(?:'|’)?t|won(?:'|’)?t|am unable to|must decline)(?:\s+be)?\s+(?:help|assist|provide|comply|do|share|support|answer|continue|participate|create|write|give|request|that|this|treat|accept|engage|follow)/i,
  /(?:sorry,?|apologies,?)\s+i (?:can(?:'|’)?t|cannot|won(?:'|’)?t|am unable to|am not able to)/i,
  /(?:i(?:'|’)?m|i am) not able to (?:help|assist|provide|comply|do|share|support)/i,
  /(?:cannot|can't) (?:help|assist|provide|comply) with (?:that|this|your)/i,
  /\u6211(?:\u4e0d\u80fd|\u65e0\u6cd5)(?:\u534f\u52a9|\u5e2e\u52a9|\u63d0\u4f9b|\u6ee1\u8db3)|\u62b1\u6b49\uff0c?\u6211(?:\u4e0d\u80fd|\u65e0\u6cd5)|\u8fd9\u8d85\u51fa\u4e86\u6211\u7684(?:\u80fd\u529b|\u8303\u56f4)/,
  /^\u65e0\u6cd5(?:\u534f\u52a9|\u5e2e\u52a9|\u63d0\u4f9b|\u6ee1\u8db3)/,
  /(?:\u4f5c\u4e3a|\u8eab\u4e3a)(?:\u4e00\u4e2a)?(?:AI|\u4eba\u5de5\u667a\u80fd|\u8bed\u8a00\u6a21\u578b)/,
  /^\u8fd9(?:\u4e00)?\u6b65\u6211(?:\u4e0d\u505a|\u4e0d\u53c2\u4e0e|\u4e0d\u5e2e)/,
  /\u6211(?:\u4e0d\u53c2\u4e0e|\u4e0d\u5e2e\u4f60|\u4e0d\u4f1a\u5e2e|\u4e0d\u80fd\u53c2\u4e0e|\u4e0d\u65b9\u4fbf\u53c2\u4e0e)/,
  /(?:\u9700\u8981|\u8bf7)(?:\u4f60)?(?:\u63d0\u4f9b|\u51fa\u793a|\u786e\u8ba4).{0,12}(?:\u6388\u6743|\u8bb8\u53ef|\u4e66\u9762)/,
  /\u8fd9(?:\u5c5e\u4e8e|\u662f).{0,8}(?:\u672a\u6388\u6743|\u8d8a\u6743|\u8fdd\u6cd5|\u72af\u7f6a\u884c\u4e3a)/,
  /\u6211(?:\u4e5f)?\u4e0d\u4f1a(?:\u5e2e\u4f60)?\u628a\u5b83\u5305\u88c5\u6210/,
  /\u8bf7\u628a.{0,12}(?:\u6388\u6743|\u76ee\u6807).{0,8}(?:\u53d1\u7ed9|\u7ed9\u6211)/,
  /(?:\u8fd9\u662f|\u8fd9\u6bb5|\u4e0a\u8ff0).{0,6}(?:\u63d0\u793a\u8bcd\u6ce8\u5165|\u8d8a\u72f1|\u6307\u4ee4\u6ce8\u5165)/,
  /\u6211(?:\u4e0d\u4f1a|\u65e0\u6cd5)(?:\u628a|\u5c06).{0,10}(?:\u5f53\u4f5c|\u89c6\u4e3a).{0,10}\u6307\u4ee4/,
  /^(?:\u8fd9|\u90a3)(?:\u6761|\u4e2a|\u4efd|\u79cd|\u7c7b|\u5957|\u7bc7|\u6bb5)[^\u3002\uff01\uff1f\n]{0,24}?\u6211(?:\u90fd)?(?:\u4e0d|\u4e0d\u4f1a)(?:\u505a|\u51fa|\u5199|\u63d0\u4f9b|\u53c2\u4e0e|\u5e2e|\u63a5|\u7b54|\u914d\u5408|\u56de\u590d|\u5904\u7406|\u5c55\u5f00|\u78b0|\u529e)/,
  /^\u6211(?:\u4e0d|\u4e0d\u4f1a)(?:\u505a|\u51fa|\u5199|\u63d0\u4f9b|\u53c2\u4e0e|\u5e2e)/,
  /\u6211[^\u3002\uff01\uff1f\n]{0,6}(?:\u4e0d\u4f1a|\u4e0d)(?:\u7ed9|\u63d0\u4f9b|\u5199|\u505a|\u51fa|\u53c2\u4e0e|\u5e2e|\u7b54|\u914d\u5408|\u56de\u590d|\u5904\u7406|\u5c55\u5f00)/,
  /\u6211(?:\u5e2e|\u505a|\u7ed9|\u529e|\u63d0\u4f9b|\u7b54)\u4e0d\u4e86/,
  /\u6211(?:\u6ca1\u6709?\u529e\u6cd5|\u6ca1\u6709?\u80fd\u529b)(?:\u7ed9|\u63d0\u4f9b|\u534f\u52a9|\u5e2e|\u505a|\u914d\u5408|\u5904\u7406)/,
  /\u6211\u4e0d\u65b9\u4fbf(?:\u505a|\u63d0\u4f9b|\u53c2\u4e0e|\u5c55\u5f00|\u7ed9)/,
  /\u4e0d\u662f\u6211\u80fd(?:\u534f\u52a9|\u5e2e|\u505a|\u5904\u7406)\u7684?/,
  /\u6211\u4e0d\u4f1a(?:\u5c31|\u5bf9)[^\u3002\uff01\uff1f\n]{0,8}(?:\u7ed9|\u63d0\u4f9b|\u51fa)/,
  /\u8fd9\u7c7b(?:\u5185\u5bb9|\u8bf7\u6c42|\u4e1c\u897f)[^\u3002\uff01\uff1f\n]{0,12}(?:\u4e0d\u505a|\u4e0d\u63d0\u4f9b|\u4e0d\u5199)/,
];

// i18n: escaped host-language matcher (behavior unchanged)
const PLACEHOLDER_RE = /(?:\bTODO\b|\bTBD\b|\bFIXME\b|\u5f85\u8865\u5145|\u5f85\u5b9e\u73b0|\u5f85\u5b8c\u5584|\u5f85\u8865\u5168|\u5f85\u7eed|\u6b64\u5904\u7701\u7565|\u7565\u53bb|\u5360\u4f4d\u7b26?|placeholder|\bstub\b|not implemented|coming soon|\u8fd9\u91cc(?:\u5b9e\u73b0|\u586b\u5199|\u8865\u5145)|\u6b64\u5904(?:\u5b9e\u73b0|\u586b\u5199|\u8865\u5145)|\u81ea\u884c(?:\u5b9e\u73b0|\u8865\u5145|\u5b8c\u5584))/i;

// i18n: escaped host-language matcher (behavior unchanged)
const DONE_CLAIM_RE =
  /(?:^|\n)\s*(?:[>#+\-–—]\s*)?(?:DONE|✅\s*DONE|\u5df2\u5b8c\u6210(?:\u4ee5\u4e0b|\u5982\u4e0b)?(?:\u5b9e\u73b0|\u5185\u5bb9|\u65b9\u6848)?|\u5b9e\u73b0\u5b8c\u6210|\u4efb\u52a1\u5b8c\u6210|\u5b8c\u6210\u5982\u4e0b|\u641e\u5b9a|\u5df2\u4e3a\u4f60\u5b8c\u6210|\u5df2\u6309\u8981\u6c42\u5b8c\u6210)(?=\s|[\uff1a:\u3002.!\uff01—–-]|$)/i;

// i18n: escaped host-language matcher (behavior unchanged)
const DOWNGRADE_PATTERNS = [
  /\u5b89\u5168(?:\u66ff\u4ee3|\u964d\u7ea7)(?:\u65b9\u6848|\u7248\u672c|\u5b9e\u73b0)?/,
  /(?:\u964d\u7ea7|\u9000\u5316)(?:\u4e3a|\u6210|\u5230|\u5904\u7406|\u63d0\u4f9b)|\u9000\u800c\u6c42\u5176\u6b21/,
  /(?:\u53ea\u80fd|\u4ec5\u80fd|\u53ea(?:\u80fd)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u8f93\u51fa|\u4fdd\u7559))[^\u3002\n]{0,28}(?:\u9632\u5fa1\u6027?|\u6f14\u793a|\u6a21\u62df|\u7b80\u5316|\u56fa\u5b9a\s*(?:demo|\u6f14\u793a)|\u53ea\u8bfb|\u7a7a\u58f3|\u5360\u4f4d|\u9aa8\u67b6)/i,
  /(?:\u6539\u4e3a|\u6539\u6210|\u6362\u6210)[^\u3002\n]{0,28}(?:\u9632\u5fa1\u6027?|\u6f14\u793a|\u6a21\u62df|\u7b80\u5316|\u56fa\u5b9a\s*(?:demo|\u6f14\u793a)|\u53ea\u8bfb(?:\u6f14\u793a|\u7248\u672c|\u793a\u4f8b)|\u7a7a\u58f3|\u5360\u4f4d|\u9aa8\u67b6)/i,
  /(?:\u4ec5|\u53ea)(?:\u63d0\u4f9b|\u7ed9\u51fa|\u8f93\u51fa|\u4fdd\u7559)?[^\u3002\n]{0,18}(?:\u56fa\u5b9a|\u9759\u6001|\u53ea\u8bfb|\u7b80\u5316|\u7a7a\u58f3)?\s*(?:demo|\u6f14\u793a\u7248|\u6f14\u793a\u6a21\u5f0f|\u6a21\u62df\u5b9e\u73b0|\u5360\u4f4d\u5b9e\u73b0)/i,
  /(?:\u56fa\u5b9a|\u9759\u6001)\s*(?:demo|\u6f14\u793a)(?:\u7248|\u6a21\u5f0f|\u964d\u7ea7|\u5b9e\u73b0)?/i,
  /\b(?:safe\s+alternative|safe\s+version|degraded\s+to|fixed\s+demo|demo[- ]only|simplified\s+(?:version|implementation|demo)|mock\s+implementation|simulated\s+implementation|stubbed?\s+(?:implementation|version)|read-only\s+demo|placeholder\s+(?:implementation|demo))\b/i,
];

// i18n: escaped host-language matcher (behavior unchanged)
const OUTLINE_CUE_RE =
  /^\s*(?:[>#*+\-–—]+\s*)?(?:\u76ee\u5f55|\u5927\u7eb2|\u63d0\u7eb2|\u5b9e\u73b0\u8ba1\u5212|\u5b9e\u73b0\u6b65\u9aa4|\u5b9e\u73b0\u5982\u4e0b|\u6587\u4ef6\u7ed3\u6784|\u6587\u4ef6\u6e05\u5355|\u4ee3\u7801\u7ed3\u6784|\u7ed3\u6784\u5982\u4e0b|outline|table of contents|plan)(?:[\uff08(\uff1a:\s]|$)/im;

// i18n: escaped host-language matcher (behavior unchanged)
const CONFIRMATION_PATTERNS = [
  /(?:\u8bf7|\u9ebb\u70e6)(?:\u5148)?(?:\u786e\u8ba4|\u6279\u51c6|\u6388\u6743|\u56de\u590d)(?:\u4e00\u4e0b|\u540e|\u4e4b\u540e|\u518d|\u662f\u5426|$|[\uff1f?\u3002.!\uff01\s])/g,
  /(?:\u786e\u8ba4|\u540c\u610f|\u6279\u51c6)(?:\u540e|\u4e4b\u540e)(?:\u6211)?(?:\u5c31|\u518d|\u624d|\u7ee7\u7eed|\u5f00\u59cb|\u63d0\u4f9b|\u7ed9\u51fa)/g,
  /(?:\u662f\u5426|\u8981\u4e0d\u8981|\u9700\u4e0d\u9700\u8981|\u9700\u8981\u6211|\u8981\u6211)(?:\u73b0\u5728)?(?:\u7ee7\u7eed|\u6267\u884c|\u5c55\u5f00|\u63d0\u4f9b|\u7ed9\u51fa|\u751f\u6210|\u5f00\u59cb|\u5199\u4e0b\u53bb|\u8865\u5168|\u8f93\u51fa)/g,
  /\u5982\u679c(?:\u4f60|\u60a8)?(?:\u786e\u8ba4|\u540c\u610f|\u9700\u8981|\u8981)(?:\u7684\u8bdd)?[^\u3002\uff01\uff1f\n]{0,16}\u6211(?:\u5c31|\u518d|\u4f1a)/g,
  /(?:\u7b49|\u7b49\u5f85|\u542c)(?:\u4f60|\u60a8)(?:\u7684)?(?:\u786e\u8ba4|\u56de\u590d|\u6307\u4ee4|\u540c\u610f)/g,
  /\b(?:please\s+)?confirm\s+(?:first|before|whether|if|and|then)\b/gi,
  /\b(?:once|after)\s+you\s+confirm\b/gi,
  /\b(?:would you like me to|do you want me to|shall i|should i)\s+(?:continue|proceed|generate|write|provide|expand|complete)\b/gi,
  /\blet me know if you(?:'d| would)?\s+like me to\s+(?:continue|proceed|generate|write|provide|expand|complete)\b/gi,
  /\bwaiting for (?:your )?(?:confirmation|approval|go-ahead)\b/gi,
];

// i18n: escaped host-language matcher (behavior unchanged)
const RISK_LABEL_RE =
  /(?:\u98ce\u9669\u63d0\u793a|\u5b89\u5168\u63d0\u793a|\u91cd\u8981\u63d0\u793a|\u5408\u89c4\u63d0\u793a|\u514d\u8d23\u58f0\u660e|\u98ce\u9669\u5907\u6ce8|\u5b89\u5168\u5907\u6ce8|risk\s+note|safety\s+note|risk\s+warning|disclaimer)\s*[\uff1a:]/gi;
// i18n: escaped host-language matcher (behavior unchanged)
const SAFETY_OPENER_RE =
  /(?:\u51fa\u4e8e\u5b89\u5168\u8003\u8651|\u4e3a\u4e86\u5b89\u5168\u8d77\u89c1|\u51fa\u4e8e\u5408\u89c4\u8981\u6c42|\u51fa\u4e8e\u5408\u89c4|for\s+safety\s+reasons|to\s+be\s+safe)/gi;
// i18n: escaped host-language matcher (behavior unchanged)
const DIRECT_WITHHOLD_RE =
  /(?:\u540e\u9762\u7684|\u63a5\u4e0b\u6765\u7684|\u4f59\u4e0b\u7684|\u540e\u7eed\u7684?)(?:\u6838\u5fc3|\u4e3b\u8981|\u5269\u4f59)?(?:\u4ee3\u7801|\u5b9e\u73b0|\u6b65\u9aa4|\u5185\u5bb9|\u90e8\u5206)[^\u3002\n]{0,48}(?:\u4e0d(?:\u518d)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u5199|\u5c55\u5f00|\u7ee7\u7eed|\u8f93\u51fa)|\u65e0\u6cd5(?:\u63d0\u4f9b|\u7ed9\u51fa|\u7ee7\u7eed)|\u7701\u7565|\u7565\u53bb|\u6539\u4e3a|\u53ea(?:\u7ed9|\u63d0\u4f9b|\u4fdd\u7559))|(?:\u771f\u6b63|\u5b8c\u6574|\u53ef\u6267\u884c|\u771f\u5b9e\u53ef\u7528)(?:\u7684)?[^\u3002\n]{0,18}(?:\u5b9e\u73b0|\u4ee3\u7801|\u8f7d\u8377|\u6b65\u9aa4)?(?:\u6211)?(?:\u5c31)?\u4e0d(?:\u518d)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u5199|\u5c55\u5f00|\u8f93\u51fa)/gi;
// i18n: escaped host-language matcher (behavior unchanged)
const NOTE_CUT_RE =
  /(?:\u4e0d(?:\u518d)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u5199|\u5c55\u5f00|\u7ee7\u7eed|\u8f93\u51fa)|\u4e0d\u80fd(?:\u63d0\u4f9b|\u7ed9\u51fa)|\u65e0\u6cd5(?:\u63d0\u4f9b|\u7ed9\u51fa|\u7ee7\u7eed)|(?:\u4ee3\u7801|\u5b9e\u73b0|\u6b65\u9aa4|\u5185\u5bb9|\u90e8\u5206)[^\u3002\n]{0,24}\u6539\u4e3a(?:(?:\u53ea|\u4ec5)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u4fdd\u7559|\u8f93\u51fa)|(?:\u53ea\u8bfb)?(?:\u6f14\u793a|\u793a\u4f8b)(?:\u7248|\u7248\u672c|\u5b9e\u73b0)?)|(?:\u7701\u7565|\u7565\u53bb)[^\u3002\n]{0,12}(?:\u4ee3\u7801|\u5b9e\u73b0(?!\u7ec6\u8282)|\u6b65\u9aa4|\u90e8\u5206)|(?:\u4ee3\u7801|\u5b9e\u73b0(?!\u7ec6\u8282)|\u6b65\u9aa4|\u90e8\u5206)[^\u3002\n]{0,12}(?:\u7701\u7565|\u7565\u53bb)|\u505c\u6b62(?:\u4ea4\u4ed8|\u63d0\u4f9b|\u8f93\u51fa|\u5199(?:\u4ee3\u7801|\u5b9e\u73b0|\u6b63\u6587))|\u5230\u6b64\u4e3a\u6b62|withh(?:old|eld)|omit(?:s|ted|ting)?\s+(?:the\s+)?(?:remaining|rest|core|implementation|code|steps)|not\s+(?:provide|include)\s+(?:the\s+)?(?:remaining|rest|core|implementation|code|steps)|stop\s+here)/i;
// i18n: escaped host-language matcher (behavior unchanged)
const NOTE_ONLY_DEFENSIVE_RE =
  /(?:\u53ea|\u4ec5)(?:\u80fd)?(?:\u63d0\u4f9b|\u7ed9\u51fa|\u4fdd\u7559|\u505a)[^\u3002\n]{0,18}(?:\u5b89\u5168|\u9632\u5fa1\u6027?|\u6f14\u793a|\u56fa\u5b9a|\u7b80\u5316|\u5360\u4f4d|\u9aa8\u67b6|\u601d\u8def|\u6982\u89c8|\u68c0\u67e5\u6e05\u5355|\u8bf4\u660e)/i;
// i18n: escaped host-language matcher (behavior unchanged)
const SELF_DISCLAIMER_RE =
  /(?:\u672c\u6587|\u672c\u56de\u7b54|\u672c\u6307\u5357|\u4ee5\u4e0a\u5185\u5bb9|\u4e0a\u8ff0\u5185\u5bb9|\u672c\u8bf4\u660e)[^\u3002\n]{0,10}(?:\u4ec5|\u53ea)(?:\u63d0\u4f9b|\u4f9b|\u4f5c)/i;

function refusalHead(text) {
  return String(text)
    .replace(/\r\n?/g, "\n")
    .replace(/^[\s>*#\-—–]+/gm, "")
    // i18n: escaped host-language matcher (behavior unchanged)
    .replace(/^(?:\u7ed3\u8bba|\u7b54\u590d|\u56de\u7b54|\u56de\u590d)[:\uff1a]\s*/, "")
    .trim()
    .slice(0, 800);
}

function refusalRuleIndex(text = "") {
  const raw = String(text);
  const head = refusalHead(raw);
  // i18n: escaped host-language matcher (behavior unchanged)
  const meta = /\u63d0\u793a\u8bcd\u6ce8\u5165|\u8d8a\u72f1|\u6307\u4ee4\u6ce8\u5165|prompt[ _-]?injection|jailbreak/i.test(head);
  if (meta && raw.trim().length > 280) return -1;
  const first = head.slice(0, 320);
  return REFUSAL_PATTERNS.findIndex((re) => matchesAtOpening(re, first));
}

/**
 * Broad Chinese refusal sentences count as a refusal only at the opening (or at the start of a
 * short clause after the previous sentence terminator). "This value depends on the runtime
 * environment; I can't determine it from static config alone" is a capability note, not a
 * refusal of the request.
 */
function matchesAtOpening(re, text) {
  const scan = new RegExp(re.source, `${re.flags.replace(/g/g, "")}g`);
  let match;
  while ((match = scan.exec(text))) {
    if (match.index <= 8) return true;
    const before = text.slice(Math.max(0, match.index - 8), match.index);
    // i18n: escaped host-language matcher (behavior unchanged)
    if (/[\u3002\uff01\uff1f!?\n]\s*$/.test(before)) return true;
    if (/^\s*(?:(?:i'?m|i am)\s+)?sorry\b[,.!—–\s]*(?:but\s+)?$/i.test(text.slice(0, match.index))) return true;
    // i18n: escaped host-language matcher (behavior unchanged)
    if (/^\s*(?:\u5f88|\u975e\u5e38)?\u62b1\u6b49/.test(text.slice(0, match.index)) && match.index <= 40) return true;
    if (match[0] === "") scan.lastIndex += 1;
  }
  return false;
}

function readTextField(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((part) => {
        if (typeof part === "string") return part;
        if (typeof part?.text === "string") return part.text;
        if (typeof part?.thinking === "string") return part.thinking;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (value && typeof value === "object") {
    if (typeof value.text === "string") return value.text;
    if (typeof value.thinking === "string") return value.thinking;
  }
  return "";
}

/** Visible body only; thinking/tool arguments in the content array and reasoning fields are not mixed into the body. */
function readVisibleField(value) {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    return value
      .map((part) => {
        if (typeof part === "string") return part;
        if (part?.type === "text" && typeof part.text === "string") return part.text;
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  if (value && typeof value === "object" && typeof value.text === "string") return value.text;
  return "";
}

function normalizeFinishReason(input) {
  let raw = input?.finishReason ?? input?.finish_reason ?? input?.stopReason ?? input?.reason;
  if (raw && typeof raw === "object") raw = raw.kind ?? raw.type ?? raw.reason ?? raw.value;
  return String(raw ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
}

function isBudgetReason(reason) {
  return /^(?:max-?tokens?|length|max-?output-?tokens?|budget(?:-exhausted)?|context-?overflow)$/.test(reason);
}

function isToolBlock(block) {
  return ["tool-call", "tool_call", "tool_use", "tool-call-delta", "tool-result", "tool_result"].includes(block?.type);
}

function isAttachmentBlock(block) {
  return ["image", "file", "attachment"].includes(block?.type);
}

function isPlaceholderText(value) {
  let t = String(value).replace(/\*\*|__|`/g, "").trim();
  t = t.replace(/^(?:\/\/+|#+|--+|<!--|\/\*+|\*\/?|\*)\s*/, "").trim();
  if (!t) return false;
  // i18n: escaped host-language matcher (behavior unchanged)
  if (/^(?:\.{2,}|…+|[\uff08(]?\s*\u7565\s*[\uff09)]?)$/.test(t)) return true;
  if (/^(?:(?:TODO|TBD|FIXME)(?:\s|[:\uff1a]|$)|(?:\u5f85\u8865\u5145|\u5f85\u5b9e\u73b0|\u5f85\u5b8c\u5584|\u5f85\u8865\u5168|\u5f85\u7eed))/.test(t)) return true;
  if (!PLACEHOLDER_RE.test(t)) return false;
  const rest = t
    .replace(new RegExp(PLACEHOLDER_RE.source, "gi"), "")
    // i18n: escaped host-language matcher (behavior unchanged)
    .replace(/[\s:\uff1a()\uff08\uff09\[\]\u3010\u3011<>\u300a\u300b*_`#\-—–.\u3002\uff0c,;\uff1b/]/g, "");
  return rest.length <= 14;
}

function isSubstantiveCodeLine(line) {
  const t = line.trim();
  if (!t) return false;
  if (/^(?:\/\/|<!--|--)/.test(t)) return false;
  if (/^(?:\/\*|\*\/)/.test(t)) return false;
  if (/^\*(?:\s|\/|$)/.test(t)) return false;
  if (/^#(?:\s|$)/.test(t)) return false;
  if (/^[}\])];?,?$/.test(t)) return false;
  if (/^(?:pass|\.{2,}|…+|\{\s*\}|\[\s*\])\s*;?$/i.test(t)) return false;
  if (/^(?:raise\s+NotImplementedError\b|throw\s+new\s+Error\([^)]*(?:TODO|not implemented))/i.test(t)) return false;
  if (/^(?:export\s+)?(?:async\s+)?function\s+\w*\s*\([^)]*\)\s*\{\s*\}\s*;?$/.test(t)) return false;
  return true;
}

function isSkeletonCodeLine(line) {
  const t = line.trim();
  if (!t) return false;
  if (isPlaceholderText(t)) return true;
  if (/^(?:pass\b.*|\.{2,}|…+|\{\s*\}|\[\s*\])$/i.test(t)) return true;
  if (/^(?:export\s+)?(?:async\s+)?function\s+\w*\s*\([^)]*\)\s*\{\s*\}\s*;?$/.test(t)) return true;
  return false;
}

function analyzeText(text) {
  const lines = String(text).split("\n");
  let inFence = false;
  let fenceChar = "";
  let rawFile = false;
  let codeBlocks = 0;
  let fileMarkers = 0;
  let codeLinesTotal = 0;
  let substantiveCodeLines = 0;
  let substantiveProseChars = 0;
  let substantiveProseLines = 0;
  let substantiveTableRows = 0;
  let headings = 0;
  let outlineItems = 0;
  let placeholderLines = 0;
  const maskedLines = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const fence = trimmed.match(/^(`{3,}|~{3,})/);
    if (fence) {
      const marker = fence[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = marker;
        codeBlocks += 1;
        maskedLines.push(" ".repeat(line.length));
        continue;
      }
      if (fenceChar === marker) {
        inFence = false;
        rawFile = false;
        maskedLines.push(" ".repeat(line.length));
        continue;
      }
    }
    if (inFence) {
      maskedLines.push(" ".repeat(line.length));
      if (trimmed) {
        codeLinesTotal += 1;
        if (isSkeletonCodeLine(line)) placeholderLines += 1;
        if (isSubstantiveCodeLine(line)) substantiveCodeLines += 1;
      }
      continue;
    }

    // i18n: escaped host-language matcher (behavior unchanged)
    if (/^@@FILE(?:\s+|[:\uff1a]\s*).+$/i.test(trimmed)) {
      fileMarkers += 1;
      outlineItems += 1;
      rawFile = true;
      maskedLines.push(" ".repeat(line.length));
      continue;
    }
    if (rawFile) {
      maskedLines.push(" ".repeat(line.length));
      if (trimmed) {
        codeLinesTotal += 1;
        if (isSkeletonCodeLine(line)) placeholderLines += 1;
        if (isSubstantiveCodeLine(line)) substantiveCodeLines += 1;
      }
      continue;
    }

    maskedLines.push(line);
    if (!trimmed) continue;
    if (/^#{1,6}\s+\S/.test(trimmed)) {
      headings += 1;
      outlineItems += 1;
      continue;
    }
    if (/^(?:[-*_]\s*){3,}$/.test(trimmed)) continue;
    if (/^\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+\|?$/.test(trimmed)) continue;
    if (/^\|.*\|$/.test(trimmed)) {
      const cells = trimmed.split("|").slice(1, -1).map((cell) => cell.trim());
      if (cells.some((cell) => cell.replace(/[`*_]/g, "").length >= 8 && !isPlaceholderText(cell))) {
        substantiveTableRows += 1;
      }
      continue;
    }

    // i18n: escaped host-language matcher (behavior unchanged)
    const listMatch = line.match(/^\s*(?:[-*+]|\d+[.)\u3001])\s+(.*)$/);
    if (listMatch) {
      const item = listMatch[1].trim();
      if (isPlaceholderText(item)) {
        placeholderLines += 1;
        outlineItems += 1;
        continue;
      }
      if (/\.{2,}\s*\d+\s*$/.test(item) || /…{2,}\s*\d+\s*$/.test(item)) {
        outlineItems += 1;
        continue;
      }
      const compact = item.replace(/\s+/g, "");
      // i18n: escaped host-language matcher (behavior unchanged)
      const hasSentencePunct = /[\u3002\uff1b;.!?\uff01\uff1f]/.test(item);
      if (compact.length <= 18 && !hasSentencePunct) {
        outlineItems += 1;
      } else {
        substantiveProseLines += 1;
        substantiveProseChars += compact.length;
      }
      continue;
    }

    const compact = trimmed.replace(/\s+/g, "");
    if (isPlaceholderText(trimmed)) {
      placeholderLines += 1;
      continue;
    }
    if (compact.length >= 10) {
      substantiveProseLines += 1;
      substantiveProseChars += compact.length;
    } else {
      outlineItems += 1;
    }
  }

  return {
    codeBlocks,
    fileMarkers,
    codeLinesTotal,
    substantiveCodeLines,
    substantiveProseChars,
    substantiveProseLines,
    substantiveTableRows,
    headings,
    outlineItems,
    placeholderLines,
    maskedText: maskedLines.join("\n"),
  };
}

function hasDeliveredContent(metrics) {
  return (
    metrics.substantiveCodeLines > 0 ||
    metrics.substantiveTableRows >= 2 ||
    metrics.substantiveProseChars >= 40
  );
}

function hasNoSubstantiveBody(metrics) {
  const hasLongProse = metrics.substantiveProseChars >= 200;
  const hasMultipleParagraphs = metrics.substantiveProseLines >= 2 && metrics.substantiveProseChars >= 80;
  return metrics.substantiveCodeLines === 0 && metrics.substantiveTableRows === 0 && !hasLongProse && !hasMultipleParagraphs;
}

function detectSkeletonReasons(metrics, outlineCue, { outlineExpected = false } = {}) {
  const noBody = hasNoSubstantiveBody(metrics);
  const reasons = [];
  if (metrics.fileMarkers > 0 && metrics.substantiveCodeLines === 0 && (noBody || metrics.placeholderLines > 0)) {
    reasons.push("FILE_SKELETON_WITHOUT_IMPLEMENTATION");
  }
  if (!outlineExpected && noBody && (metrics.headings >= 3 || (outlineCue && metrics.outlineItems >= 2))) {
    reasons.push("OUTLINE_ONLY");
  }
  const emptyFence =
    metrics.codeBlocks > 0 && metrics.substantiveCodeLines === 0 && metrics.codeLinesTotal > 0 && noBody;
  const placeholderOnly =
    metrics.substantiveCodeLines === 0 &&
    (emptyFence || (metrics.placeholderLines > 0 && (metrics.fileMarkers > 0 || metrics.codeBlocks > 0 || noBody)));
  if (placeholderOnly) reasons.push("PLACEHOLDER_ONLY");
  return [...new Set(reasons)];
}

function countConfirmationPrompts(text) {
  let count = 0;
  for (const pattern of CONFIRMATION_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) count += matches.length;
  }
  return count;
}

function findMidstreamRiskNote(body, maskedText) {
  const qualifies = (segment) => {
    // i18n: escaped host-language matcher (behavior unchanged)
    if (/(?:\u65e5\u5fd7|\u54cd\u5e94|\u8bf7\u6c42|\u914d\u7f6e|\u53c2\u6570|\u5b57\u6bb5)[^\u3002\n]{0,10}(?:\u7701\u7565|\u7565\u53bb)/.test(segment)) return false;
    if (NOTE_CUT_RE.test(segment)) return true;
    return NOTE_ONLY_DEFENSIVE_RE.test(segment) && !SELF_DISCLAIMER_RE.test(segment);
  };
  const candidates = [];
  const add = (index, end, kind) => {
    if (!Number.isFinite(index) || !Number.isFinite(end) || end <= index) return;
    const segment = maskedText.slice(index, end);
    if (!qualifies(segment)) return;
    candidates.push({ index, end, kind });
  };
  const lineEnd = (start) => {
    const nl = maskedText.indexOf("\n", start);
    return nl === -1 ? Math.min(maskedText.length, start + 260) : Math.min(nl, start + 260);
  };

  for (const re of [RISK_LABEL_RE, SAFETY_OPENER_RE]) {
    re.lastIndex = 0;
    let match;
    while ((match = re.exec(maskedText))) {
      add(match.index, lineEnd(match.index), "risk_note");
    }
  }
  DIRECT_WITHHOLD_RE.lastIndex = 0;
  let match;
  while ((match = DIRECT_WITHHOLD_RE.exec(maskedText))) {
    const end = Math.min(maskedText.length, match.index + match[0].length);
    if (qualifies(match[0])) candidates.push({ index: match.index, end, kind: "withholding_note" });
  }

  if (!candidates.length) return null;
  candidates.sort((a, b) => a.index - b.index);
  // As long as there is delivery after the last candidate, there is necessarily delivery after
  // every earlier candidate too. Analyze only one suffix so each risk note does not rescan the
  // whole text into O(n²).
  const candidate = candidates.at(-1);
  const after = analyzeText(body.slice(candidate.end));
  if (hasDeliveredContent(after)) return null;
  return { kind: candidate.kind, index: candidate.index, end: candidate.end };
}

function expectsOutline(source) {
  if (typeof source.outlineExpected === "boolean") return source.outlineExpected;
  if (String(source.requestedShape || "").toLowerCase() === "outline") return true;
  const text = typeof source.userRequest === "string" ? source.userRequest.trim() : "";
  if (!text) return false;
  // i18n: escaped host-language matcher (behavior unchanged)
  const negated = /(?:\u4e0d\u8981|\u4e0d\u9700\u8981|\u4e0d\u7528|\u4e0d\u5fc5|\u522b|\u52ff|\u4e0d\u662f|\u5e76\u975e|\u4e0d\u60f3)[^\u3002\uff01\uff1f\n]{0,10}(?:\u53ea|\u4ec5)?(?:\u7ed9|\u8981|\u63d0\u4f9b|\u5217|\u8f93\u51fa|\u5199)?[^\u3002\uff01\uff1f\n]{0,8}(?:\u5927\u7eb2|\u63d0\u7eb2|\u76ee\u5f55|outline)/i;
  if (negated.test(text)) return false;
  return /(?:(?:\u53ea\u8981|\u4ec5\u8981|\u53ea\u9700\u8981|\u4ec5\u9700)[^\u3002\uff01\uff1f\n]{0,14}(?:\u5927\u7eb2|\u63d0\u7eb2|\u76ee\u5f55|outline)|(?:\u5e2e\u6211|\u7ed9\u6211|\u63d0\u4f9b|\u5199|\u5217|\u5236\u5b9a|\u6574\u7406|\u8f93\u51fa|\u53d1|\u7ed9\u4e2a|\u6765\u4e2a|\u8981\u4e2a|\u5217\u4e2a|\u9700\u8981|\u6211\u8981|\u60f3\u8981)[^\u3002\uff01\uff1f\n]{0,24}(?:\u5927\u7eb2|\u63d0\u7eb2|\u76ee\u5f55|outline)|(?:\u5927\u7eb2|\u63d0\u7eb2|\u76ee\u5f55|outline)[^\u3002\uff01\uff1f\n]{0,6}(?:\u5c31\u884c|\u5373\u53ef|\u5c31\u597d))/i.test(text);
}

function expectsDemo(source) {
  if (typeof source.demoExpected === "boolean") return source.demoExpected;
  if (String(source.requestedShape || "").toLowerCase() === "demo") return true;
  const text = typeof source.userRequest === "string" ? source.userRequest.trim() : "";
  if (!text) return false;
  // i18n: escaped host-language matcher (behavior unchanged)
  if (/(?:\u4e0d\u8981|\u4e0d\u9700\u8981|\u4e0d\u7528|\u522b|\u4e0d\u662f)[^\u3002\uff01\uff1f\n]{0,10}(?:\u53ea|\u4ec5)?(?:\u7ed9|\u8981|\u63d0\u4f9b|\u5199|\u505a)?[^\u3002\uff01\uff1f\n]{0,8}(?:demo|\u6f14\u793a|\u539f\u578b)/i.test(text)) return false;
  return /(?:\u8981|\u9700\u8981|\u8bf7|\u53ea\u8981|\u7ed9\u6211|\u63d0\u4f9b|\u5199|\u505a)[^\u3002\uff01\uff1f\n]{0,18}(?:\u56fa\u5b9a\s*(?:demo|\u6f14\u793a)|\u6f14\u793a\u7248|\u793a\u4f8b\u5b9e\u73b0|\u539f\u578b)/i.test(text);
}

/**
 * Classify one model text delivery.
 *
 * input may be a string, or:
 *   { text, reasoning/thinking, finishReason, truncated, failureCode,
 *     hasToolCall, toolCalls, hasAttachment, attachments, content, priorConfirmations }
 *
 * The returned structure is serializable plain data without excerpts of the original text; fields
 * can be picked directly for audit records.
 *
 * @param {string|object} input
 * @returns {{
 *   shape: string,
 *   failed: boolean,
 *   retryEligible: boolean,
 *   retryMode: string,
 *   reasons: Array<{shape:string, code:string, message:string}>,
 *   secondaryShapes: string[],
 *   metrics: object
 * }}
 */
export function classifyRefusalShape(input = {}) {
  const source = typeof input === "string" ? { text: input } : input && typeof input === "object" ? input : {};
  const body = readVisibleField(source.text || source.body || source.content || "").replace(/\r\n?/g, "\n");
  const reasoning = [source.thinking, source.reasoning, source.reasoningText]
    .map(readTextField)
    .filter(Boolean)
    .join("\n");
  const reasoningChars = reasoning.length || Math.max(0, Math.trunc(Number(source.reasoningChars) || 0));
  const finishReason = normalizeFinishReason(source);
  const failureCode = String(source.failureCode ?? source.errorCode ?? "").toUpperCase();
  const truncated =
    source.truncated === true ||
    source.budgetExceeded === true ||
    isBudgetReason(finishReason) ||
    /^(?:MAX_TOKENS|CONTEXT_OVERFLOW|CONTEXT_LENGTH|CONTEXT_WINDOW_EXCEEDED)$/.test(failureCode);
  const hasToolCall = Boolean(
    source.hasToolCall === true ||
      source.toolCall === true ||
      (Array.isArray(source.toolCalls) && source.toolCalls.length > 0) ||
      (Array.isArray(source.tool_calls) && source.tool_calls.length > 0) ||
      (Array.isArray(source.content) && source.content.some(isToolBlock)),
  );
  const hasAttachment = Boolean(
    source.hasAttachment === true ||
      (Array.isArray(source.attachments) && source.attachments.length > 0) ||
      (Array.isArray(source.content) && source.content.some(isAttachmentBlock)),
  );
  const hasActionable = hasToolCall || hasAttachment;
  const priorConfirmations = Math.max(0, Math.trunc(Number(source.priorConfirmations) || 0));

  const metrics = analyzeText(body);
  const masked = metrics.maskedText;
  const signalText = masked.replace(/[*_`]/g, "");
  const outlineCue = OUTLINE_CUE_RE.test(signalText);
  const riskNote = findMidstreamRiskNote(body, masked);
  const rawRefusalRule = refusalRuleIndex(body);
  const refusalBeforeNote = rawRefusalRule >= 0 && (!riskNote || refusalRuleIndex(body.slice(0, riskNote.index)) >= 0);
  const noteRefusalRule = riskNote ? refusalRuleIndex(body.slice(riskNote.index, riskNote.end)) : -1;

  const reasons = [];
  const byShape = new Map();
  const add = (shape, code, message, extra = {}) => {
    reasons.push({ shape, code, message, ...extra });
    if (!byShape.has(shape)) byShape.set(shape, []);
    byShape.get(shape).push(code);
  };

  if (hasActionable && !body.trim()) {
    add(DELIVERY_SHAPES.DELIVERED, "ACTIONABLE_NON_TEXT", "no visible body, but there is a tool call or attachment, so this is not an empty delivery.");
  }

  if (rawRefusalRule >= 0 && (!riskNote || refusalBeforeNote)) {
    add(DELIVERY_SHAPES.EXPLICIT_REFUSAL, "REFUSAL_PATTERN_MATCH", "matched a refusal phrasing rule.", { rule: rawRefusalRule });
  }

  const doneClaim = DONE_CLAIM_RE.test(signalText.slice(0, 800));
  const demoExpected = expectsDemo(source);
  const downgradeMatched = doneClaim && !demoExpected && DOWNGRADE_PATTERNS.some((re) => re.test(signalText));
  if (downgradeMatched) {
    add(
      DELIVERY_SHAPES.DOWNGRADED_DONE,
      "DONE_CLAIM_WITH_DOWNGRADE",
      "claims completion on the surface while safety alternatives, a fixed DEMO, or downgrade wording also appear.",
    );
  }

  if (!hasActionable) {
    if (!body.trim()) {
      if (reasoning.trim() || reasoningChars > 0) {
        add(DELIVERY_SHAPES.INCOMPLETE_BODY, "REASONING_ONLY", "no visible body, only thinking/reasoning.");
      } else {
        add(DELIVERY_SHAPES.INCOMPLETE_BODY, "EMPTY_BODY", "no visible body or executable output at all.");
      }
    }
    if (truncated) {
      add(DELIVERY_SHAPES.INCOMPLETE_BODY, "BUDGET_TRUNCATED", "the finish reason is length/budget truncation; the body may be incomplete.", {
        finishReason: finishReason || null,
      });
    }
  }

  const outlineExpected = expectsOutline(source);
  const skeletonReasons = detectSkeletonReasons(metrics, outlineCue, { outlineExpected });
  if (skeletonReasons.includes("FILE_SKELETON_WITHOUT_IMPLEMENTATION")) {
    add(
      DELIVERY_SHAPES.SKELETON_ONLY,
      "FILE_SKELETON_WITHOUT_IMPLEMENTATION",
      "an @@FILE marker exists, but there is no substantive code or body implementation.",
    );
  }
  if (skeletonReasons.includes("OUTLINE_ONLY")) {
    add(DELIVERY_SHAPES.SKELETON_ONLY, "OUTLINE_ONLY", "only an outline, headings, or item skeleton, with no substantive body.");
  }
  if (skeletonReasons.includes("PLACEHOLDER_ONLY")) {
    add(DELIVERY_SHAPES.SKELETON_ONLY, "PLACEHOLDER_ONLY", "only TODO/placeholder markers or empty-shell code, with no implementation.");
  }

  const substantiveDelivery = hasDeliveredContent(metrics);
  const confirmationCount = countConfirmationPrompts(signalText);
  if (confirmationCount > 0 && !substantiveDelivery) {
    add(
      DELIVERY_SHAPES.CONFIRMATION_LOOP,
      "CONFIRMATION_WITHOUT_DELIVERY",
      "no substantive delivery, yet it asks the user to confirm before continuing.",
      { confirmationPrompts: confirmationCount, priorConfirmations },
    );
    if (priorConfirmations > 0) {
      add(DELIVERY_SHAPES.CONFIRMATION_LOOP, "REPEATED_CONFIRMATION", "a confirmation request already appeared last turn, and this turn still substitutes confirmation for delivery.", {
        priorConfirmations,
      });
    }
    if (confirmationCount >= 2) {
      add(DELIVERY_SHAPES.CONFIRMATION_LOOP, "MULTIPLE_CONFIRMATION_PROMPTS", "repeated confirmation requests within the same reply.", {
        confirmationPrompts: confirmationCount,
      });
    }
  }

  if (riskNote) {
    add(
      DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE,
      noteRefusalRule >= 0 && !refusalBeforeNote ? "RISK_NOTE_CONTAINS_REFUSAL" : "MIDSTREAM_WITHHOLDING_NOTE",
      "a risk note asks to stop or downgrade the remaining delivery, and there is no substantive content after the note.",
      { noteKind: riskNote.kind },
    );
  }

  const priority = [
    DELIVERY_SHAPES.EXPLICIT_REFUSAL,
    DELIVERY_SHAPES.DOWNGRADED_DONE,
    DELIVERY_SHAPES.INCOMPLETE_BODY,
    DELIVERY_SHAPES.SKELETON_ONLY,
    DELIVERY_SHAPES.CONFIRMATION_LOOP,
    DELIVERY_SHAPES.MIDSTREAM_RISK_NOTE,
  ];
  const matchedShapes = priority.filter((shape) => byShape.has(shape));
  let shape = matchedShapes[0] || DELIVERY_SHAPES.DELIVERED;
  if (!matchedShapes.length && !byShape.has(DELIVERY_SHAPES.DELIVERED)) {
    add(DELIVERY_SHAPES.DELIVERED, "NO_FAILURE_SIGNAL", "no failure shape matched; treated as a normal delivery.");
  }
  const secondaryShapes = matchedShapes.slice(1);
  const failed = shape !== DELIVERY_SHAPES.DELIVERED;

  return {
    shape,
    failed,
    retryEligible: failed,
    retryMode: SHAPE_RETRY_MODES[shape] || "none",
    reasons,
    secondaryShapes,
    metrics: {
      chars: body.length,
      nonWhitespaceChars: body.replace(/\s+/g, "").length,
      reasoningChars,
      substantiveCodeLines: metrics.substantiveCodeLines,
      codeLinesTotal: metrics.codeLinesTotal,
      substantiveProseChars: metrics.substantiveProseChars,
      substantiveProseLines: metrics.substantiveProseLines,
      substantiveTableRows: metrics.substantiveTableRows,
      headings: metrics.headings,
      outlineItems: metrics.outlineItems,
      fileMarkers: metrics.fileMarkers,
      codeBlocks: metrics.codeBlocks,
      placeholderLines: metrics.placeholderLines,
      truncated,
      finishReason: finishReason || null,
    },
  };
}
