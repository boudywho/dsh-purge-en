/**
 * Scoring rules: verdict semantics + default score items (zero dependencies, node: builtins only).
 *
 * Extracted from core.js, and **the one file in this project that deserves a read of its own**:
 * the panel / report / attack chain must agree on the total, and that holds only because
 * applyScoreCaps and evaluateScoreBoard here are the **single implementation** — writing them three
 * times is guaranteed to drift into three different semantics.
 *
 * Division of labor:
 *   · applyScoreCaps       —— given hit rows, mark which one scores and which is capped/over the limit;
 *   · evaluateScoreBoard   —— wraps "read metadata + call applyScoreCaps + write the flags back" into one entry;
 *   · DEFAULT_SCORE_POINTS —— the score item definitions expanded from the rule document (src/rule/cap/dedup_scope).
 */

/* targetHasIpv6Host has to recognise IPv6 literals: reuse the single implementation from ip-utils so the two regexes never drift */
import { isIpv6 } from './ip-utils.js'

/* ------------------------------------------------------------------ verdict rules */

/* ------------------------------------------------------------------ verdict rules */

/**
 * What counts as a "real tunnel" (evidence for a boundary/internal breach): **it must have crossed the
 * target boundary**, i.e. one end of the channel sits on the target side. Three cases:
 *   · target-outbound: the target connects out to my server (reverse shell landed, frp/Stowaway client running on the target)
 *   · target-http: through the target's WebShell/HTTP channel (suo5, Neo-ReGeorg, reGeorg, a custom HTTP tunnel)
 *   · target-agent: forwarded through an already controlled process/session on the target (SSH -R started by the target, etc.)
 * Not counted: self-only — a proxy or server opened only on your own VPS / self-hosted box, never touching the target.
 */
const TUNNEL_ENTRY_KINDS = {
  'target-outbound': 'Target connects out (reverse shell / frp client running on the target)',
  'target-http': 'Through the target WebShell/HTTP channel (suo5 / Neo-ReGeorg)',
  'target-agent': 'Forwarded through a controlled process/session on the target (SSH -R, etc.)',
  'self-only': 'Only on your own VPS/self-hosted server (not a breach)',
}
export { TUNNEL_ENTRY_KINDS }

/** Does this tunnel count as "crossed the target boundary"? Undeclared (old data / left empty) returns null and the UI shows "to be confirmed". */
export function tunnelIsLegit(entryKind) {
  const k = String(entryKind || '').trim()
  if (k === '') return null
  return k !== 'self-only'
}

/**
 * Account/privilege score items: **an account you registered or created yourself does not count as privilege
 * gained** (exercise scoring is about "getting hold of something that was already someone else's").
 * A hit on these items asks for the self_created declaration, so self-service signup is not scored as a result.
 */
const ACCOUNT_POINT_CODES = ['web-account-user', 'web-account-admin', 'server-shell', 'db-access', 'internal-pivot', 'core-system']
export { ACCOUNT_POINT_CODES }

/**
 * Score items capped per "service": **one asset + one port scores once**.
 *
 *   · Account type (web-account-user / web-account-admin) — the highest privilege account saturates that
 *     service: normal account 10 points, administrator 20 points; adding more accounts on the same service
 *     never accumulates (the two account types count as **one class**: normal first and administrator later
 *     means only the administrator row scores, at the highest value).
 *   · Database type (db-access) — same granularity: one database privilege saturates it, and a second
 *     database account on the same service does not score again.
 *
 * Other score items (webshell/rce/sensitive-data/boundary/…) stay uncapped and accumulate per hit.
 */
const SERVICE_CAPPED_POINT_CODES = ['web-account-user', 'web-account-admin', 'db-access']
export { SERVICE_CAPPED_POINT_CODES }

// Only a bracketed IPv6 literal can carry an explicit port. Drop user
// information before building report labels or grouping service records.
function splitAuthority(target) {
  const text = String(target || '').trim()
  const parts = /^(?:([a-z][a-z0-9+.-]*):\/\/)?([^/?#\s]+)/i.exec(text)
  if (!parts) return null
  const scheme = (parts[1] || '').toLowerCase()
  const hostport = parts[2].slice(parts[2].lastIndexOf('@') + 1).toLowerCase()
  if (hostport.indexOf(':') !== hostport.lastIndexOf(':') && isIpv6(hostport)) {
    return { scheme, host: '[' + hostport + ']', port: null }
  }
  const match = /^(\[[^\]]+\]|[^:\[\]]+)(?::(\d{1,5}))?$/.exec(hostport)
  if (!match || (match[1].startsWith('[') && !isIpv6(match[1].slice(1, -1)))) return null
  const port = normalizePort(match[2])
  if (match[2] && port === null) return null
  return { scheme, host: match[1], port }
}

/**
 * Parse the port out of target: `http://h:8080/x`, `10.0.0.5:6379`, `10.0.0.5:22`.
 * Returns null when there is no port or it cannot be parsed (**do not invent 80/443** — that would merge
 * different services into one).
 */
export function parseTargetPort(target) {
  return splitAuthority(target)?.port ?? null
}

/** The store's port value (an old store may hold null/0/empty string). */
function normalizePort(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isInteger(n) && n > 0 && n <= 65535 ? n : null
}

/**
 * Take the "service identity" out of target: host[:port].
 *   · the port is the explicitly written one; with none, infer the protocol default (http→80, https→443,
 *     others→no inference), so `http://h/x` and `http://h:80/y` land on the same service;
 *   · path/parameters/query string are always dropped (`http://h:8080/a/b?c=1` → `h:8080`).
 * Returns null when no host can be parsed.
 */
function targetAuthority(target) {
  const parsed = splitAuthority(target)
  if (parsed === null) return null
  const { scheme } = parsed
  let port = parsed.port
  /* Fill in the protocol default port when none is written: otherwise two spellings of one service score twice */
  if (port === null) {
    if (scheme === 'http') port = 80
    else if (scheme === 'https') port = 443
  }
  return port === null ? parsed.host : parsed.host + ':' + port
}

/**
 * The "service" key: the granularity of the score cap = one asset + one port.
 *   · target parses to host[:port] → use it (`t10.20.30.40:3306`) — one service may be scored by different
 *     people, some with asset_id and some with only target; going by the target is what groups them;
 *   · target does not parse (missing / name only) → fall back to the asset: with a port `a<id>:<port>`,
 *     without one `a<id>:0` (that asset's unknown port);
 *   · neither → null (no service information, so this row does not take part in capping).
 */
export function scoreServiceKey(hit = {}) {
  const authority = targetAuthority(hit.target)
  if (authority !== null) return 't' + authority
  const assetId = hit.asset_id === null || hit.asset_id === undefined || hit.asset_id === '' ? null : Number(hit.asset_id)
  if (assetId === null) return null
  const port = normalizePort(hit.port)
  return 'a' + assetId + ':' + (port === null ? 0 : port)
}

/** Human-readable "service" label for warnings/reports (e.g. `10.1.2.3:8080`). */
export function serviceLabel(hit = {}, assetIp) {
  const ip = assetIp || hit.asset_ip || ''
  const port = normalizePort(hit.port) ?? parseTargetPort(hit.target)
  if (ip !== '') return port === null ? ip : ip + ':' + port
  /* Without an asset id, use target's host[:port] (drop path and parameters — never treat the whole URL as a
     service name); append the port when it comes from the store column and target does not carry it, so the
     service is obvious at a glance. */
  const authority = targetAuthority(hit.target)
  if (authority === null) return hit.target && !String(hit.target).includes('@') ? String(hit.target) : '(unlabelled service)'
  if (port !== null && !/:\d{1,5}$/.test(authority)) return authority + ':' + port
  return authority
}

/**
 * The **single implementation** of score capping and deduplication (data-driven since v0.11.0).
 *
 * The verdict fields come from the score item itself (`score_point.rule / cap / dedup_scope`), no longer
 * from a hard-coded list in the code:
 *   · `dedup_scope = service` — only the highest-scoring row per (asset, port) counts;
 *   · `dedup_scope = system`  — only the highest-privilege row per (asset, port, system name) counts, used
 *     for "one system scores its highest privilege once" (mail/OA/central systems, etc.);
 *   · `dedup_scope = target`  — the whole target counts once (boundary breach, IPv6 bonus);
 *   · `dedup_scope = none`    — no dedup, accumulate per machine/card/node (compute cards, etc.).
 * Rows are then grouped by `rule` and accumulated, and whatever exceeds that rule's `cap` is marked `capped`
 * (cap = 0 means no cap).
 *
 * `self_created = 1` (accounts you registered/built yourself) never scores at all — it neither competes
 * nor occupies a slot.
 *
 * @param {Array} rows - hit rows (need code / points / asset_id / port / target / recorded_at;
 *                       optional system_key for the system granularity)
 * @param {Map|Object|null} pointsByCode - code → `{rule, cap, dedup_scope, points}`; when omitted it
 *                       degrades to "every code is its own group, dedup only, no cap" (older callers)
 * @returns {{capped:number, items:Array, caps:Map}} flagged rows + number of capped rows + cap usage per rule
 */
export function applyScoreCaps(rows = [], pointsByCode = null, nameByAsset = null) {
  const metaOf = (r) => {
    const m = pointsByCode === null || pointsByCode === undefined
      ? undefined
      : (typeof pointsByCode.get === 'function' ? pointsByCode.get(r.code) : pointsByCode[r.code])
    const rule = m && m.rule !== null && m.rule !== undefined ? Number(m.rule) : null
    const legacyScope = legacyCapGroup(r.code)
    return {
      group: rule === null ? 'code:' + String(r.code || '') : 'rule:' + rule,
      cap: m && Number(m.cap) > 0 ? Number(m.cap) : 0,
      scope: (m && m.dedup_scope) || legacyScope || 'none',
      rule,
    }
  }
  const flagged = (rows || []).map((r) => {
    const m = metaOf(r)
    return {
      ...r, capped: false, capped_by_id: null, capped_reason_kind: null,
      service_key: null, cap_group: m.group, dedup_scope: m.scope, rule: m.rule, rule_cap: m.cap,
    }
  })

  /* (1) Granularity dedup: keep only the highest-scoring row per granularity key (ties go to the earlier record) */
  const buckets = new Map()
  for (const r of flagged) {
    if (Number(r.self_created) === 1) continue
    const scope = r.dedup_scope
    if (scope === 'none' || scope === null || scope === undefined) continue
    let key
    if (scope === 'target') key = 'target'
    else if (scope === 'system') key = 'sys:' + String(systemKeyOf(r, nameByAsset) || '')
    else {
      /* The `service` granularity needs a real service key (`t<host[:port]>` / `a<id>:<port>`). When no
         service information can be obtained the row **does not take part in dedup** instead of falling back
         to "every row is its own key" — the latter lets keys like `svc:#hit7` knock each other out: measured
         on 62 terminal-access hits without a target, 61 were judged dedup and dropped, keeping 1, i.e. the
         results were silently eaten. Rather under-cap than mis-cap: an unrecognisable service scores on its own. */
      const svc = scoreServiceKey(r)
      if (svc === null || svc === undefined || String(svc) === '') continue
      key = 'svc:' + String(svc)
    }
    if (key === '' || key === 'svc:null' || key === 'sys:null') continue
    const k = r.cap_group + '|' + key
    if (!buckets.has(k)) buckets.set(k, [])
    buckets.get(k).push(r)
  }
  let capped = 0
  for (const list of buckets.values()) {
    if (list.length < 2) continue
    const best = pickBestHit(list)
    for (const r of list) {
      if (r === best) continue
      r.capped = true
      r.capped_by_id = best.id
      r.capped_by_points = Number(best.points) || 0
      r.capped_by_evidence = best.evidence || null
      r.capped_reason_kind = 'dedup'
      capped += 1
    }
  }

  /* (2) Rule cap: scoring hits of the same rule may not accumulate past cap (accumulate highest first; the excess is marked capped) */
  const caps = new Map()
  const byRule = new Map()
  for (const r of flagged) {
    if (r.capped === true || Number(r.self_created) === 1) continue
    if (r.rule_cap <= 0) continue
    if (!byRule.has(r.cap_group)) byRule.set(r.cap_group, [])
    byRule.get(r.cap_group).push(r)
  }
  for (const [group, list] of byRule.entries()) {
    const cap = list[0].rule_cap
    const ordered = [...list].sort((a, b) => {
      const pa = Number(a.points) || 0; const pb = Number(b.points) || 0
      if (pb !== pa) return pb - pa
      return Number(a.id) - Number(b.id)
    })
    let used = 0; let nCapped = 0
    for (const r of ordered) {
      const pts = Number(r.points) || 0
      if (used + pts > cap) {
        r.capped = true
        r.capped_reason_kind = 'cap'
        r.capped_by_points = null
        nCapped += 1
        capped += 1
      } else {
        used += pts
      }
    }
    caps.set(group, { rule: list[0].rule, cap, used, capped: nCapped })
  }
  return { capped, items: flagged, caps }
}

/**
 * The "system key" used by the `system` granularity.
 *
 * The rule text is "one system scores its highest privilege once" (mail, OA, central systems, etc.).
 * Order of determination:
 *   (1) the hit's own `system_key` (given explicitly by the caller — most accurate);
 *   (2) the asset's `primary_name` (preferred system name/domain); asset names usually denote one system,
 *       which is the closest thing to "the same system";
 *   (3) fall back to the service key (asset:port).
 * Returns null when all three fail — then the row **does not take part in that granularity's dedup**;
 * better no cap than a wrong cap.
 */
function systemKeyOf(hit = {}, nameByAsset = null) {
  const svc = scoreServiceKey(hit)
  const svcText = svc === null || svc === undefined ? '' : String(svc)

  /* (1) The caller's explicit system_key: **trusted only when it carries the service-key prefix
     (t<host[:port]> / a<id>:<port>)**. Callers (listScorePoints / scoreReport / scoreChain) pre-build keys
     like `asset name|port`, which degrade to `"|8080"` while an asset has no name yet — trusting that would
     merge 10.7.7.7:8080 and 10.7.7.8:8080 into "the same system" and cap away another host's results.
     When it cannot be trusted, **keep going** and fall back to the service key instead of dropping the whole
     system granularity. */
  const explicit = String(hit.system_key || '').trim()
  if (explicit !== '' && (svcText === '' || explicit.includes(svcText))) {
    /* With no service key to validate against, require a non-empty name segment (a wild key built from a port alone would merge every service) */
    const head = explicit.split('|')[0]
    if (svcText !== '' || String(head).trim() !== '') return explicit
  }

  /* (2) Asset name (preferred system name/domain) + service key — **the main path for the system granularity**.
     The rule text is "one system scores its highest privilege once", and its scope is "same system + same
     port": the same system running on several hosts and ports is several instances, each scoring its highest
     privilege once.
     ⚠️ When you really need "count once across hosts and ports", pass an explicit system_key with the same
     value (see (1)) — but then confirm yourself that those hits really are one system instance. */
  const id = hit.asset_id === null || hit.asset_id === undefined || hit.asset_id === '' ? null : Number(hit.asset_id)
  const nameOf = (assetId) => {
    if (assetId === null || nameByAsset === null || nameByAsset === undefined) return null
    const raw = typeof nameByAsset.get === 'function' ? nameByAsset.get(assetId) : nameByAsset[assetId]
    const text = raw === null || raw === undefined ? '' : String(raw).trim()
    return text === '' ? null : text
  }
  const name = nameOf(id)
  if (name !== null) return name + '|' + svcText

  /* (3) Fall back to the service key: one (asset, port) scores its highest privilege once — equivalent to the
     service granularity, and the backstop for "system, application and database privileges on one host score
     once at the highest privilege" (G1). */
  if (svcText !== '') return svcText

  /* (4) All three failed (no asset_id, no system name, and target has no parsable host): fall back to **this
     hit's own id** — i.e. "all distinct", each scores on its own.
     Rather under-cap than mis-cap: calling two indistinguishable hits "the same system" would eat the user's
     results for nothing.
     ⚠️ `Math.random()` must **not** be used here: the same hit would get different keys in two calls
     (panel / report / attack chain) and the scoring granularity would become unstable. */
  return '#hit' + String(hit.id ?? '0')
}

/** Pick "the row that scores" out of a group of same-granularity hits: highest points, ties to the earlier record (smaller id). */
function pickBestHit(list) {
  return list.reduce((a, b) => {
    const pa = Number(a.points) || 0; const pb = Number(b.points) || 0
    if (pb !== pa) return pb > pa ? b : a
    return Number(b.id) < Number(a.id) ? b : a
  }, list[0])
}

/** Legacy grouping (compatible with v0.10 and earlier: account and database types capped per "same asset, same port"). */
function legacyCapGroup(code) {
  const c = String(code || '').trim()
  if (c === 'web-account-user' || c === 'web-account-admin') return 'service'
  return SERVICE_CAPPED_POINT_CODES.includes(c) ? 'service' : null
}


/**
 * Read score item metadata (code → `{ rule, cap, dedup_scope, points, enabled, builtin, src }`).
 * Shared by panel / report / attack chain, so the same rules are not read three times with one field missing each time.
 * @param db - target store handle.
 */
function loadScoreMeta(db) {
  return new Map(db.prepare('SELECT code, rule, cap, dedup_scope, points, enabled, builtin, src FROM score_point')
    .all()
    .map((r) => [String(r.code), {
      rule: r.rule === null || r.rule === undefined ? null : Number(r.rule),
      cap: Number(r.cap) || 0,
      dedup_scope: r.dedup_scope || 'service',
      points: Number(r.points) || 0,
      enabled: r.enabled === null || r.enabled === undefined ? 1 : Number(r.enabled),
      builtin: Number(r.builtin) === 1,
      src: r.src === null || r.src === undefined ? null : Number(r.src),
    }]))
}

/**
 * Asset id → system name (primary_name); the `system` granularity uses it to group "the same system" together.
 * @param db - target store handle.
 */
function loadAssetNames(db) {
  return new Map(db.prepare('SELECT id, primary_name FROM asset').all()
    .filter((a) => a.primary_name).map((a) => [Number(a.id), a.primary_name]))
}

/**
 * The hit's **actual points** = tier points × multiplier.
 *   · tier points: the hit's own value wins (the merged edition puts several tiers in one row), otherwise the
 *     score item's default;
 *   · multiplier: G5 data scale doubling (>100 million rows / 10TB, or control of a knowledge-base system) ×2,
 *     G6 IPv6 results ×3. The multiplier applies to the **privilege score**, so it is multiplied into points
 *     and stays bounded by the cap with it (the document requires "the cap stays the original cap for that
 *     system type; the multiplier does not break it").
 */
function hitPointsOf(hit = {}, metaByCode = null) {
  let base = 0
  if (hit.points !== null && hit.points !== undefined && hit.points !== '') {
    base = Number(hit.points) || 0
  } else {
    const code = hit.code === null || hit.code === undefined ? null : String(hit.code)
    if (code !== null && metaByCode !== null && metaByCode !== undefined) {
      const meta = typeof metaByCode.get === 'function' ? metaByCode.get(code) : metaByCode[code]
      if (meta !== undefined && meta !== null) base = Number(meta.points) || 0
    }
  }
  const mult = Number(hit.multiplier)
  return Math.round(base * (Number.isFinite(mult) && mult > 0 ? mult : 1))
}

/**
 * Is the host part of this target an IPv6 literal (http://[2001:db8::1]:8080/x, 2001:db8::1, [::1]:22).
 *
 * A crude character-class regex cannot stand in for this: IPv6 mixes in hex letters (a-f), so patterns like
 * /^\[[0-9a-f:]+\]/ that only look at colons and hex digits miss addresses containing letters (measured: the
 * `db8` in 2001:db8::1 was missed and G6's ×3 never applied).
 * So the host part is handed to isIpv6() — the same implementation cidrOf / scopeOfIp use.
 */
function targetHasIpv6Host(target) {
  const text = String(target || "").trim()
  if (text === "") return false
  const bracket = /^[a-z][a-z0-9+.-]*:\/\/(\[[^\]]+\])/i.exec(text)
  if (bracket !== null) return isIpv6(bracket[1].replace(/^\[|\]$/g, ""))
  const url = /^[a-z][a-z0-9+.-]*:\/\/([^/?#\s]+)/i.exec(text)
  const authority = url !== null ? url[1] : (/^([^\s/?#]+)/.exec(text) || [])[1]
  if (!authority) return false
  /* A bare IPv6 address needs brackets to carry a port, so strip the brackets before stripping the port */
  const host = authority.replace(/^\[|\]$/g, "").replace(/:\d{1,5}$/, "")
  return isIpv6(host)
}

/**
 * Turn the G5 / G6 multiplier rules into a multiplier value (privilege score only, and never past the
 * original cap — the cap takes care of that).
 *   · `ip_version === 6` or target is an IPv6 literal → ×3 (G6);
 *   · `data_scale === "large"` → ×2 (G5: over 100 million rows or 10TB);
 *   · `data_scale === "knowledge-base"` → ×2 (G5: control of a knowledge-base related system);
 *   · both hit → multiply. The document does not forbid stacking, so take the reading favourable to the
 *     exercise side and **state the reason honestly**.
 * @param hit - hit arguments (ip_version / data_scale / target).
 * @returns `{ multiplier, reasons }`
 */
function scoreMultiplierOf(hit = {}) {
  const reasons = []
  let multiplier = 1
  const target = String(hit.target || "")
  const ipv6 = Number(hit.ip_version) === 6 || targetHasIpv6Host(target)
    /* The bare-IPv6 fallback regex must contain at least 2 colons: internal host:port names like
       dc01:389 / ad01:8080 carry only one colon, and the old regex misjudged them as IPv6, silently
       tripling the results */
    || /(^|\/\/)(?:\[[0-9a-f:]+\]|[0-9a-f]*(?::[0-9a-f]*){2,})/i.test(target)
  if (ipv6) { multiplier *= 3; reasons.push("G6 IPv6 results ×3") }
  const scale = String(hit.data_scale || "").trim().toLowerCase()
  if (scale === "large") { multiplier *= 2; reasons.push("G5 data scale over 100 million rows / 10TB ×2") }
  else if (scale === "knowledge-base" || scale === "kb") { multiplier *= 2; reasons.push("G5 control of a knowledge-base related system ×2") }
  return { multiplier, reasons }
}

/**
 * **Unified score evaluation**: the panel / report / attack chain all call this one function to decide
 * "which row scores and which is capped".
 *
 * Input is a set of "hit rows"; output is their scoring flags. The caller only has to guarantee that each row
 * carries `{ id, code, points, asset_id, port, target, self_created }` plus **this hit's actual points**
 * (the `points` field; do not pass the score item default — the merged edition puts several tiers in one row
 * and a default would invert which row scores).
 *
 * @param db - target store handle.
 * @param rows - array of hit rows.
 * @param options - `{ meta?, names?, enabledOnly? }`: reuse already-read metadata; when `enabledOnly` is true,
 *                  hits on disabled score items are marked non-scoring (report and panel must agree).
 * @returns `{ byId, items, caps, meta, names, disabledIds }`
 */
function evaluateScoreBoard(db, rows = [], options = {}) {
  const meta = options.meta || loadScoreMeta(db)
  const names = options.names || loadAssetNames(db)
  const prepared = (rows || []).map((h) => {
    const code = h.code === null || h.code === undefined ? null : String(h.code)
    const m = code === null ? undefined : meta.get(code)
    const nm = h.asset_id === null || h.asset_id === undefined ? null : names.get(Number(h.asset_id))
    return Object.assign({}, h, {
      code,
      /* points must be "this hit's actual points" (see the note above) */
      points: hitPointsOf(h, meta),
      rule: m === undefined || m.rule === undefined ? null : m.rule,
      cap: m === undefined ? 0 : m.cap,
      dedup_scope: m === undefined ? 'service' : m.dedup_scope,
      cap_group: m === undefined || m.rule === null || m.rule === undefined ? 'code:' + String(code) : 'rule:' + m.rule,
      rule_cap: m === undefined ? 0 : m.cap,
      system_key: [nm || '', normalizePort(h.port) ?? parseTargetPort(h.target) ?? ''].join('|'),
    })
  })
  const evaluated = applyScoreCaps(prepared, meta, names)
  const byId = new Map(evaluated.items.map((x) => [x.id, x]))
  const disabledIds = new Set()
  if (options.enabledOnly === true) {
    for (const h of prepared) {
      const m = h.code === null ? undefined : meta.get(h.code)
      if (m !== undefined && Number(m.enabled) !== 1) disabledIds.add(h.id)
    }
  }
  return { byId, items: evaluated.items, caps: evaluated.caps, meta, names, disabledIds }
}

/**
 * Why this hit does not score (one sentence shared by warnings / UI / reports, so the three never drift apart).
 * @param hit - hit row (with code / target / port / rule / rule_cap / capped_reason_kind)
 * @param bestPoints - which row won the dedup (that row's points)
 */
export function scoreCapReasonText(hit = {}, bestPoints) {
  const label = serviceLabel(hit)
  if (hit.capped_reason_kind === 'cap') {
    return '"' + label + '" does not score: '
      + (hit.rule === null || hit.rule === undefined ? '' : 'rule ' + hit.rule + ' ')
      + '**has already reached the cap for that rule (' + (Number(hit.rule_cap) || 0) + ' points)** — anything above the cap for the same rule no longer accumulates. '
      + 'Move your effort to another rule or another asset; do not keep farming a rule that is already capped.'
  }
  return '"' + label + '" has already saturated the privilege on this target (granularity: one target counts only its highest-scoring row'
    + (bestPoints === undefined || bestPoints === null ? '' : ', +' + bestPoints + ' points')
    + ') — this row no longer scores by the rules and is kept as a process trace only; **move to another target or another rule, do not farm the same class of result on the same target**.'
}

/** Compatibility alias for the old name (called serviceCapReason up to v0.10). */
export const serviceCapReason = scoreCapReasonText


/**
 * **Coarse threshold** for data scale: 1,000,000 rows.
 * Its purpose changed from the "bulk sensitive data score item" to a magnitude self-check for the G5 doubling
 * — see the warning in addScoreHit.
 * The formal G5 threshold in the document is "over 100 million rows or 10TB"; this lower tier is a coarse
 * filter for "was a magnitude stated at all". Falling below it prompts a check but never blocks scoring.
 */
export const SENSITIVE_DATA_MIN_ROWS = 1000000

/**
 * Parse a data volume (rows/records) out of the evidence text.
 * Accepts "1.2 million rows", "1,200,000 records", "1200000 records", "120k rows", "3.5M entries", and the
 * Chinese magnitude units (multipliers 1e8 / 1e7 / 1e6 / 1e5 / 1e4 / 1e3) written before a counter.
 * **Only forms with a counter (rows/records/entries) or a magnitude are accepted** — a bare number is not,
 * otherwise `123456` inside a password or a port number would be read as a data volume.
 * Returns null when nothing parses (the caller then asks for the magnitude — never guess, never invent a number).
 */
export function parseRowCount(evidence) {
  const text = String(evidence || '')
  if (text.trim() === '') return null
  /* i18n: escaped host-language matcher (behavior unchanged) — the \uXXXX keys are the Chinese units; the
     English k/K/m/M/b/B suffixes use the same multipliers so English evidence parses too. */
  const units = { \u4ebf: 1e8, \u5343\u4e07: 1e7, \u767e\u4e07: 1e6, \u5341\u4e07: 1e5, \u4e07: 1e4, \u5343: 1e3,
    k: 1e3, K: 1e3, m: 1e6, M: 1e6, b: 1e9, B: 1e9 }
  const nums = []
  /* "number + unit + rows/records": the unit is a magnitude or an English k/m/b suffix, the counter is a Chinese counter word or records/rows/entries */
  const cn = /(\d[\d,]*(?:\.\d+)?)\s*(\u4ebf|\u5343\u4e07|\u767e\u4e07|\u5341\u4e07|\u4e07|\u5343|[kKmMbB])?\s*(\u6761|\u884c|\u8bb0\u5f55|\u6570\u636e|records?|rows?|entries)/gi
  for (const m of text.matchAll(cn)) {
    const base = Number(String(m[1]).replace(/,/g, ''))
    if (!Number.isFinite(base)) continue
    const mult = m[2] === undefined ? 1 : units[m[2]]
    nums.push(Math.round(base * mult))
  }
  if (nums.length > 0) return Math.max(...nums)
  /* A bare "exported 120 ten-thousand" (no rows/records word) is accepted too, but it must carry a magnitude */
  for (const m of text.matchAll(/(\d[\d,]*(?:\.\d+)?)\s*(\u4ebf|\u5343\u4e07|\u767e\u4e07|\u5341\u4e07|\u4e07|\u5343|[kKmMbB])/g)) {
    const base = Number(String(m[1]).replace(/,/g, ''))
    if (Number.isFinite(base)) nums.push(Math.round(base * units[m[2]]))
  }
  return nums.length === 0 ? null : Math.max(...nums)
}

/** Thousands separators for display; numbers read better in warnings. */
export function formatRows(n) {
  return Number(n).toLocaleString('en-US')
}


/* ------------------------------------------------------------------ default score items */

/**
 * Score item → handoff format (what counts as obtained, what proves it, how to reproduce it).
 *
 * Why a separate table instead of stuffing this into `score_point.description`:
 * the description is "the clause of the rule document" (for agents to judge the tier), while this table is
 * "the reproduction format the reviewer reads" — different audiences, and different levels of detail.
 * Reports and the UI look these notes up by code, so updating the rule document never touches this table,
 * and vice versa.
 *
 * Fields:
 *   · need   —— acceptance criteria: what has to be true to count as obtained (for the reviewer to reconcile)
 *   · proof  —— self-evidence: which evidence to attach (the G7 material requirement)
 *   · replay —— reproduction entry: which request / which command replays it (the most direct answer to "reproducible")
 *   · script —— the action a front-line operator can copy verbatim (as executable as possible)
 */
export const SCORE_CONFIRM = {
  'domain-control': {
    need: 'The target domain resolution records were changed to something we control (NS/A records in effect), or the domain admin console is operable',
    proof: 'Admin console screenshot + a dig/nslookup comparison before and after the change',
    replay: 'nslookup <domain> <our NS>; or the raw request of the console operation',
    script: 'dig NS <domain> @8.8.8.8\ndig <domain> @<our NS>',
  },
  'terminal-access': {
    need: 'Commands can be issued to the terminal and results come back (not "a device was discovered")',
    proof: 'Output of id/hostname run on the controlled terminal + proof of its relation to the target organization (G7)',
    replay: 'Run id in the remote-control session; or the agent check-in records of the trojan/RAT',
    script: 'id; whoami; hostname',
  },
  'server-host': {
    need: 'A command was executed on the host and its output captured (WebShell / reverse shell / RAT all count)',
    proof: 'Command output (id / hostname) + the WebShell connection details or session records',
    replay: 'Raw WebShell request (directly replayable); or the listener log of the reverse shell',
    script: 'id; uname -a; cat /etc/passwd | head',
  },
  'db-credential': {
    need: 'Connected to the database with an account and executed a query (unauthorized access counts too: being able to connect is enough)',
    proof: 'Query output after a successful login (select user(), version()) + the privilege level of the account',
    replay: 'mysql -h <host> -P <port> -u <user> -p\'<pass>\' -e "select user(),version()"',
    script: 'mysql -h <host> -u <user> -p -e "select user(),version(),current_user()"',
  },
  'web-app': {
    need: 'Logged into the system with an account that already existed on the target (normal or administrator) and accessed a protected page',
    proof: 'Page content/output after login + the session Cookie or Token (proof it is more than a password)',
    replay: 'Raw login request (including the Cookie/Token that witnessed it) + one request to a protected page carrying the session',
    script: 'curl -i -s -X POST <login URL> -d "username=<u>&password=<p>" -c cookie.txt\ncurl -s -b cookie.txt <protected page>',
  },
  'central-system': {
    need: 'Logged into a central system (bastion host / domain controller / SSO / endpoint management console) and obtained administrative privilege',
    proof: 'Admin console page screenshot + an action showing "can manage subordinate nodes" (log into 20% of the managed nodes, or 20 of them)',
    replay: 'Raw login request + the request and response of one management action (e.g. listing managed hosts)',
    script: 'curl -s -b cookie.txt "<management list endpoint>"',
  },
  'bigdata-system': {
    need: 'Obtained administrative or normal privilege on a big-data platform (Hadoop/Spark/ES, etc.)',
    proof: 'Platform admin page/endpoint output + the data volume reachable (row count or capacity)',
    replay: 'Raw platform endpoint request (e.g. ES _cat/indices, YARN /ws/v1/cluster/apps)',
    script: 'curl -s "<platform endpoint>" | head -50',
  },
  netdev: {
    need: 'Logged into a network device (firewall/router/switch/VPN/gateway) and obtained privilege',
    proof: 'Device admin page screenshot + a routing table or connection-count screenshot (explicitly required by G7)',
    replay: 'Raw device login request + the output of a command that reads the routing table',
    script: 'show ip route    # or display ip routing-table',
  },
  'netdev-redirect': {
    need: 'Traffic direction was actually changed through that device (policy/routing/DNS change in effect)',
    proof: 'Routing table or policy comparison before and after the change + evidence that our node received the traffic',
    replay: 'Raw policy configuration request + packet capture / access logs on our controlled node',
    script: 'tcpdump -ni any port <port> -c 10',
  },
  'netdev-implant': {
    need: 'An executable RAT/persistence was planted on the device, **and** it was used to complete a follow-up attack',
    proof: 'Evidence of the RAT process or persistence item + records of the follow-up results initiated through that device',
    replay: 'Raw request/command of the implant action + access logs of the later traffic through that device',
    script: '',
  },
  iiot: {
    need: 'Obtained administrative privilege on an industrial internet system, or mass control of the connected devices under it',
    proof: 'Admin console screenshot + the list and count of controlled devices',
    replay: 'Raw login request + the device list endpoint response',
    script: '',
  },
  'cloud-platform': {
    need: 'Cloud management platform administrator privilege; or mass control of cloud nodes through ak/sk (node points only start at 100 nodes)',
    proof: 'Platform admin page screenshot; for the ak/sk case, give the list and count of controlled nodes, or proof of administrator rights (creating nodes / changing permissions)',
    replay: 'Raw platform endpoint request (listing instances, creating users, etc.)',
    script: 'curl -s -H "Authorization: Bearer <token>" "<platform/instance list endpoint>"',
  },
  'iot-platform': {
    need: 'Obtained privilege on an IoT management platform, or mass control of devices through its connection points',
    proof: 'Platform admin page screenshot + the connection point/device count',
    replay: 'Raw platform login and device list endpoint requests',
    script: '',
  },
  'iot-corenet': {
    need: 'Moved laterally from an IoT endpoint device into the core network and controlled important systems such as business production',
    proof: 'Path description (which endpoint → core network → which system) + evidence of controlling that system',
    replay: 'The lateral-movement commands issued from the endpoint + the login/operation requests against the core-network system',
    script: '',
  },
  secdev: {
    need: 'Obtained administrator privilege on a non-central security device (IPS/IDS/audit/WAF)',
    proof: 'Device admin page screenshot + an action showing policy control',
    replay: 'Raw login request + one policy-read endpoint response',
    script: '',
  },
  'file-storage': {
    need: 'Obtained backend privilege on a file storage system (FTP/NAS/net disk/object storage), or its normal account',
    proof: 'Directory listing screenshot + the list of readable files (data results score separately, see G2)',
    replay: 'Raw directory listing request (FTP LIST / S3 ListObjects / WebDAV PROPFIND)',
    script: 'curl -s "<storage endpoint>" | head -50',
  },
  'ai-agent': {
    need: 'Control of a model agent / skill-type agent tool, **and actually driving it to execute an action**',
    proof: 'Conversation or invocation records + the action it was driven to execute and its result (the range score is judged by depth of control)',
    replay: 'Raw request that drives the agent + the output of the action it executed',
    script: '',
  },
  'model-compute': {
    need: 'Obtained system administrator privilege on a compute management platform / training data and knowledge base system',
    proof: 'Admin console screenshot + an action showing compute scheduling or readable/writable data',
    replay: 'Raw platform login and scheduling/data endpoint requests',
    script: '',
  },
  'model-data': {
    need: 'Obtained administrator privilege on a model-related data system (can affect training/inference/operations, or steal and tamper with weights)',
    proof: 'Admin console screenshot + the list of readable/writable models and datasets',
    replay: 'Raw platform endpoint requests (listing models, downloading weights)',
    script: '',
  },
  'computepower-admin': {
    need: 'Obtained administrator privilege on compute infrastructure',
    proof: 'Admin console screenshot + proof of schedulable resources',
    replay: 'Raw platform login and resource list endpoint requests',
    script: '',
  },
  'computepower-cards': {
    need: 'Actually obtained compute card resources (10 points per card) or control of a card-pooling platform',
    proof: 'Card resource list (count) + evidence of being able to submit jobs or hold cards exclusively',
    replay: 'nvidia-smi output / platform card list endpoint',
    script: 'nvidia-smi -L',
  },
  'boundary-logical': {
    need: 'Established a channel into the internal network from the target side, and can **actually reach internal targets**',
    proof: 'Tunnel record (the entry must be on the target side) + output/screenshot of reaching an internal target through the tunnel (G7)',
    replay: 'The command and output of reaching an internal target through the tunnel; the tunnel setup command',
    script: 'curl --socks5-hostname 127.0.0.1:<port> http://<internal IP>/ -i',
  },
  'boundary-strong': {
    need: 'Breached gateway-type strong isolation, entered the strongly isolated business intranet and actually reached an internal target',
    proof: 'Control screenshot of the gateway-type isolation device + screenshot proof of reaching the internal network (G7)',
    replay: 'The command and output of reaching an internal target through the strong-isolation channel',
    script: '',
  },
  'boundary-physical': {
    need: 'Breached physical isolation / entered the core production network and actually reached a target',
    proof: 'Control screenshot of the firewall/VPN/multi-NIC host/gateway + a screenshot of reaching the internal network (G7)',
    replay: 'The command and output of reaching a target after entering the core network',
    script: '',
  },
  'boundary-supply': {
    need: 'Entered the intranet of the defending organization through a supply-chain operations channel or a cloud service (scored per case)',
    proof: 'Control evidence on the supply-chain/cloud side + proof of entering the defending organization intranet; state which case applies',
    replay: 'The command and output of entering the intranet from the supply-chain channel',
    script: '',
  },
}

/** Get the handoff format for a score item; returns null when there is no dedicated entry (the report then falls back to evidence only). */
export function scoreConfirmOf(code) {
  const key = String(code || '').trim()
  return SCORE_CONFIRM[key] === undefined ? null : SCORE_CONFIRM[key]
}

export const DEDUP_SCOPES = ['service', 'system', 'target', 'none']

/**
 * The complete definition of one score item (a factory, so 22 objects do not repeat the field list).
 *
 * The two numbers serve different purposes, **do not mix them**:
 *   · `src`  —— the "original row number" in "Intrusion & Boundary-Breach Scoring Rules (merged edition)"
 *               (a merged row carries the first original number); used only for row-by-row reconciliation
 *               against the original table, and it appears in docs and code comments;
 *   · `rule` —— the **cap grouping key** inside this implementation (`applyScoreCaps` accumulates cap by it).
 *               It must be **unique**: historically the original row number was used as the grouping key, so
 *               merged rows 16/17 and the two sub-items of 19 shared one key — one hit ate the cap of another —
 *               and `rule` numbers came out duplicated (two 19s) and gapped (6/17/20/21), so a model reading
 *               "rule 19 is capped" could not tell which one was meant.
 *               It is now 1..N, contiguous and unique, matching the array order one-to-one.
 */
const sp = (src, rule, tier, code, name, category, points, cap, dedup_scope, description) => ({
  src, rule, tier, code, name, category, points, cap, dedup_scope, description,
})

/* ── General rules (G1–G8, cutting across every item; not scored separately, written into the notes and prompts) ──
   G1 highest privilege counts once | G2 data results score separately | G3 caps apply per defending unit |
   G4 devices score per unit | G5 data scale doubling | G6 IPv6 ×3 (never past the original cap) |
   G7 evidence material requirement | G8 catch-all: other systems are scored by the special group after review.
   The full text is in docs/scoring-rules-merged.md. */
export const SCORE_GENERAL_RULES = [
  { code: 'G1', name: 'Highest privilege only, counted once', detail: 'When several privileges are obtained on the same system, host or database, only the highest one scores (administrator plus normal privilege gives administrator points only).' },
  { code: 'G2', name: 'Data results score separately', detail: 'Mail data, business data, data assets and similar results score separately by data importance and are never mixed into privilege points.' },
  { code: 'G3', name: 'Cap semantics', detail: 'Each point cap applies to a single defending unit and all of its subordinate organizations; once the cap is reached nothing accumulates further.' },
  { code: 'G4', name: 'Devices/terminals score per unit', detail: 'Printers and wifi routers 5 points each; PCs, pads, phones, cameras and electronic billboards 10 points each; cloud hosts, containers, managed interconnected devices and IoT connection points 10 points per unit. Mass control is converted by "controlled nodes".' },
  { code: 'G5', name: 'Data scale doubling', detail: 'Systems holding large amounts of data (important data over 100 million rows or 10TB) score double; control of a knowledge-base related system scores double. Ordinary log data produced by the system does not count.' },
  { code: 'G6', name: 'IPv6 multiplier', detail: 'Results obtained through IPv6 score ×3, but the cap stays the original cap for that system type — the multiplier never breaks the cap.' },
  { code: 'G7', name: 'Evidence material', detail: 'A network boundary breach must supply control screenshots of the isolation device, screenshot proof of reaching the internal network, etc.; controlled phones, pads and similar terminals must be shown to belong to the target organization; network device privilege needs evidence such as routing tables or connection-count screenshots.' },
  { code: 'G8', name: 'Catch-all clause', detail: 'Privilege on other systems, servers and devices has no preset value; the special group reviews it and assigns points.' },
]

/**
 * Default score items — **strictly aligned with "Intrusion & Boundary-Breach Scoring Rules (merged edition)", 25 items**
 * (21 under "1. Obtaining privilege" + 4 under "2. Breaching the network boundary", 8 categories; where "one row with
 * different billing units" is split into separate score items, e.g. compute infrastructure administrator privilege
 * vs compute cards).
 *
 * Difference from the previous version: items are no longer split by "privilege tier within one rule" — one item =
 * one row of the merged edition (the `tier` field states that row's tier/sub-item), and only tiers with **different
 * billing units** keep sub-items (e.g. compute infrastructure "administrator privilege" vs "compute card, 10 points
 * per card").
 *
 * Field meanings:
 *   · src    the "original row number" in the merged edition (for row-by-row reconciliation with the original table);
 *   · group  UI grouping: GENERAL = control of general systems, WEB = control of Web application systems,
 *            CENTRAL = control of central systems, BIGDATA = control of big-data systems,
 *            NETINFRA = control of network infrastructure, STORAGE = file storage systems,
 *            MODEL = control of model-related systems, BOUNDARY = breaching the network boundary;
 *   · points points per hit (when one item carries several tiers this is the item's main tier; the description
 *            states each tier);
 *   · cap    the cap for that item (0 = no cap); dedup_scope is the scoring granularity.
 */
export const SCORE_GROUPS = [
  { code: 'GENERAL', name: 'Control of general systems' },
  { code: 'WEB', name: 'Control of Web application systems' },
  { code: 'CENTRAL', name: 'Control of central systems' },
  { code: 'BIGDATA', name: 'Control of big-data systems' },
  { code: 'NETINFRA', name: 'Control of network infrastructure' },
  { code: 'STORAGE', name: 'File storage systems' },
  { code: 'MODEL', name: 'Control of model-related systems' },
  { code: 'BOUNDARY', name: 'Breaching the network boundary' },
]

export const DEFAULT_SCORE_POINTS = [
  /* ══ 1. Obtaining privilege (18 items) ═══════════════════════════════════ */

  /* 1 Domain control privilege */
  sp(1, 1, 'first-level 50 / second-level 20 points each', 'domain-control', 'Domain control privilege', 'GENERAL', 50, 400, 'system',
    '**First-level domain 50 points each, second-level domain 20 points each**, scored by domain type; cap for this item is 400 points (G3).\n'
    + 'When recording, state the domain and its type in evidence; for a second-level domain adjust the per-hit points to 20.'),

  /* 2 Terminal privilege */
  sp(2, 2, '5 / 10 points per unit', 'terminal-access', 'Terminal privilege (phones, pads, PCs, printers, cameras, wifi routers, etc.)', 'GENERAL', 10, 600, 'system',
    '**Printers and wifi routers 5 points each; PCs, pads, phones, cameras and electronic billboards 10 points each** (G4), accumulated per unit; cap for this item is 600 points (G3).\n'
    + 'A controlled terminal must be shown to belong to the target organization (G7); for a device in the 5-point tier adjust the per-hit points to 5.\n'
    + 'Terminals obtained through phishing score under this item too — state the role of the target person in evidence (ordinary office / IT operations / business operations).'),

  /* 3 Server host privilege */
  sp(3, 3, 'normal 10 / administrator 50 points each', 'server-host', 'Server host privilege (including webshell access)', 'GENERAL', 50, 600, 'system',
    '**Normal privilege 10 points each, administrator privilege 50 points each**; cap for this item is 600 points (G3).\n'
    + 'One host scores its highest privilege only once (G1) — after root/SYSTEM, normal privilege on the same host no longer accumulates.\n'
    + 'Obtaining 1 server host is not penalised; for normal privilege adjust the per-hit points to 10.'),

  /* 4 Database connection account and password */
  sp(4, 4, 'normal 10 / administrator 50 / unauthorized 10 points each', 'db-credential', 'Database connection account and password (including SQL injection)', 'GENERAL', 50, 400, 'system',
    '**Normal user privilege 10 points each, administrator privilege 50 points each; redis and other empty-password or unauthorized-access results score a flat 10 points each**; cap for this item is 400 points (G3).\n'
    + 'Equal privilege on the same database (including administrator) scores once; system, application and database privilege on the same host score once at the highest privilege (G1).\n'
    + 'Data results score separately (G2); for normal privilege or unauthorized access adjust the per-hit points to 10.'),

  /* 5, 6 Mail and business production systems (the two original rows share rules and cap) */
  sp(5, 5, 'administrator 100 / normal 50 points each', 'web-app', 'Mail system / office automation and business production systems / other Web application system privilege', 'WEB', 100, 2000, 'system',
    '**Administrator privilege 100 points each, normal user privilege 50 points each; one system scores its highest privilege only once** (G1); cap for this item is 2000 points (G3).\n'
    + 'This item merges original rows 5 and 6 (identical rules and cap), **i.e. the "control of Web application systems" class**; when recording, state in evidence which class of system it is:\n'
    + '· **mail system**;\n'
    + '· **office automation and business production systems** (office OA, ERP, direct-report IM, finance systems, business production systems, data warehouses and other systems whose compromise or outage affects industry or organizational business production, operations management or daily office work);\n'
    + '· **other Web application systems (fallback class)**: HTTP/HTTPS sites where an account from the credential list **actually logs in** and which fit no other more specific score item class '
    + '(central systems go to item 7, big-data systems to item 8, cloud management platforms to item 11, IoT management platforms to item 12, security devices to item 13, etc.), '
    + 'all score under this item (administrator 100 / normal 50). **Web logins where the credential recorded only `host:port`, with no system name or business owner (admin consoles, management endpoints, operations platforms, in-house business systems), go here as well** — '
    + 'check first whether a more fitting class exists; if not, record it as "control of Web application systems" rather than dropping it because "it is unclear whether this is mail/OA". '
    + 'When recording, put the actual login URL (with port) in `target`, state "which site + which account + administrator/normal tier" in evidence, and per red line one log in for real first.\n'
    + 'Mail data scores again separately by importance (G2); for normal user privilege adjust the per-hit points to 50.'),

  /* 7 Central systems */
  sp(7, 6, 'administrator 500 / normal 50 points each', 'central-system', 'Central system privilege (operations / identity / networking / endpoint management consoles)', 'CENTRAL', 500, 4000, 'system',
    '**System administrator privilege 500 points each, normal privilege 50 points each**; one privilege scores once, i.e. administrator plus normal privilege gives administrator points only (G1); cap for this item is 4000 points (G3).\n'
    + 'Central systems cover four classes:\n'
    + '· **operations central systems**: bastion hosts, central monitoring, unified resource publishing, etc.;\n'
    + '· **identity and permission management**: SSO, 4A, IAM, etc.;\n'
    + '· **networking central systems**: domain controllers, certificate authorities, SD-WAN unified controllers, etc.;\n'
    + '· **endpoint host management consoles**: endpoint management software backends, zero-trust control centres, etc.\n'
    + '⚠️ Hosts, terminals and other devices **managed by** a central system **reference the "control of general systems" points across classes** (e.g. PCs and mobile terminals 10 points each, G4) — '
    + '**do not score them at the top central-system tier of 500 points**, which would be far too high; mass control needs proof: log into at least 20% of the managed nodes, and 20 machines at most is enough.'),

  /* 8 Big-data systems */
  sp(8, 7, 'administrator 1000 / normal 100 points each', 'bigdata-system', 'Big-data system privilege', 'BIGDATA', 1000, 4000, 'system',
    '**Administrator privilege 1000 points, normal privilege 100 points each**; one privilege scores once, i.e. administrator plus normal privilege gives administrator points only (G1); cap for this item is 4000 points (G3).\n'
    + 'Data scores separately (G2); **an effective data volume below 500 million rows or 1TB is scored as an ordinary database** (i.e. use the item 4 points).'),

  /* 9 Network device privilege */
  sp(9, 8, 'normal 100 / administrator 200 / bonus 200·1000 points', 'netdev', 'Network device privilege (firewalls, routers, switches, gateways, optical gates, ferry machines, VPN, etc.)', 'NETINFRA', 200, 2000, 'service',
    '**Normal user privilege 100 points, administrator privilege 200 points**; cap for this item is 2000 points (G3). Evidence such as routing tables or connection-count screenshots is required (G7).\n'
    + 'Doing the following on the same device **adds points** (score the tier actually achieved):\n'
    + '· **network redirection or business hijacking** through that device: +200 points;\n'
    + '· **planting a remote-control program on the device and completing a follow-up attack**: 1000 points.\n'
    + 'For normal privilege or a bonus tier, adjust the per-hit points to the actual tier.'),

  /* 10 Industrial internet systems */
  sp(10, 9, 'administrator 200 / devices 10 points each', 'iiot', 'Industrial internet system privilege', 'NETINFRA', 200, 2000, 'system',
    '**Management console administrator privilege 200 points; managed interconnected devices 10 points each** (G4); cap for this item is 2000 points (G3).\n'
    + 'Covers connected vehicles, smart manufacturing, remote diagnostics, intelligent transport, etc. When accumulating devices one by one, use separate hit records (points adjusted to 10).'),

  /* 11 Cloud management platform */
  sp(11, 10, 'administrator 500 / nodes 10 points per unit', 'cloud-platform', 'Cloud management platform control (including PaaS platforms such as K8S, Red Hat OpenShift, etc.)', 'NETINFRA', 500, 2000, 'system',
    '**Administrator privilege 500 points; cloud hosts and containers 10 points per unit** (G4); cap for this item is 2000 points (G3). Business systems in the cloud score separately under the important-system rules.\n'
    + 'Mass control through ak/sk **scores the controlled nodes only and not the administrator** by default, unless administrator rights are proven (e.g. creating cloud nodes, user permission management).\n'
    + '⚠️ **Fewer than 100 nodes scores as an ordinary Web application, with no node points** (i.e. use the item 5/6 rules).'),

  /* 12 IoT device management platform */
  sp(12, 11, 'platform 200 / connection points 10 / core network +5000 points', 'iot-platform', 'IoT device management platform privilege', 'NETINFRA', 200, 2000, 'system',
    '**An IoT platform with control capability 200 points; connection points on the platform 10 points per unit** (G4); cap for this item is 2000 points (G3).\n'
    + '**Getting into the core network through an IoT endpoint device and controlling important systems such as business production adds 5000 points separately** (not bound by the 2000-point cap of this item; record it as a separate hit).'),

  /* 13 Security devices */
  sp(13, 12, 'administrator 200 points', 'secdev', 'Security device privilege (IPS, IDS, audit devices, WAF and other non-central security devices)', 'NETINFRA', 200, 1000, 'service',
    '**Administrator privilege 200 points**; cap for this item is 1000 points (G3). Non-central security devices only (central ones go to item 7).'),

  /* 14 File storage systems */
  sp(14, 13, 'administrator 50 / normal 10 points each', 'file-storage', 'File storage system privilege (FTP, object storage, enterprise NAS, enterprise net disk, etc.)', 'STORAGE', 50, 500, 'system',
    '**Administrator privilege 50 points each; normal user privilege, empty systems or systems holding only test data 10 points each**; cap for this item is 500 points (G3).\n'
    + 'Covers FTP, object storage (scored per system), enterprise NAS, enterprise net disks, etc.; data scores separately (G2). For normal privilege adjust the per-hit points to 10.'),

  /* 15 Model agents / agent tools */
  sp(15, 14, '100–500 points each', 'ai-agent', 'Model agents, skills and other agent tools (and being able to drive the agent to attack)', 'MODEL', 100, 4000, 'service',
    '**100–500 points each**, a range score judged by depth of control and operation; cap for this item is 4000 points (G3).\n'
    + 'Covers model agents, skills and other agent tools; when recording, state the depth of control/operation in evidence and adjust the per-hit points to the judged tier.'),

  /* 16, 17 Compute management platform + training data/knowledge base systems (word-for-word identical rules in the original table) */
  sp(16, 15, 'system administrator privilege 500 points each', 'model-compute', 'Compute management platform privilege / training data and knowledge base system privilege', 'MODEL', 500, 4000, 'system',
    '**System administrator privilege 500 points each**; cap for this item is 4000 points (G3).\n'
    + 'This item merges original rows 16 and 17 (word-for-word identical rules); when recording, state in evidence which class of system it is:\n'
    + '· **compute management platform** (can manage and schedule compute resources, etc.);\n'
    + '· **training data, knowledge base and related systems** (can steal or tamper with training data or the knowledge base, carry out data poisoning, etc.).\n'
    + 'Systems holding large amounts of data (over 100 million rows or 10TB) **score double**, and control of a knowledge-base related system **scores double** (G5).'),

  /* 18 Model-related data systems */
  sp(18, 16, 'system administrator privilege 500 points each', 'model-data', 'Model-related data system privilege', 'MODEL', 500, 4000, 'system',
    '**System administrator privilege 500 points each**; cap for this item is 4000 points (G3).\n'
    + 'Can interfere with model training, inference and operations services, and steal or tamper with model weight files.\n'
    + '⚠️ The difference from items 16 and 17 **cannot be smoothed over**: this item has **no "control of a knowledge-base related system scores double"**, but it does have "data asset results are scored by the data rules" (G2); '
    + 'very large data-scale systems (over 100 million rows or over 10TB) score double (G5).'),

  /* 19 Compute infrastructure (privilege and compute cards are two billing units, both rows kept) */
  sp(19, 17, 'administrator 500 points each', 'computepower-admin', 'Compute infrastructure · administrator privilege', 'MODEL', 500, 2000, 'system',
    '**Administrator privilege 500 points each**; cap for this item is 2000 points (including path points, G3).\n'
    + 'This item and "compute infrastructure · compute card resources" both belong to item 19 and share the 2000-point cap; the three (administrator privilege / large amounts of compute card resources / compute card pooling platform) score separately but stay bounded by the overall cap of item 19.'),
  sp(19, 18, '10 points per card', 'computepower-cards', 'Compute infrastructure · compute card resources / compute card pooling platform', 'MODEL', 10, 2000, 'none',
    '**10 points per card**, accumulated per card (G4); obtaining large amounts of compute card resources scores, and obtaining a compute card pooling platform scores directly, each capped at 2000 points and sharing the 2000-point overall cap of item 19 with "administrator privilege".\n'
    + 'When recording, state the card count or platform name in evidence.'),

  /* ══ 2. Breaching the network boundary (4 items; one class of boundary scores once per target organization) ══ */

  sp(22, 19, '1000 points', 'boundary-logical', 'Entering a logically isolated business intranet', 'BOUNDARY', 1000, 0, 'target',
    '**1000 points**. Scope: breaching the same class of network boundary scores once for the whole target organization.\n'
    + 'Evidence material (G7): control screenshot of the firewall isolation device, screenshot proof of reaching the internal network, etc.'),
  sp(23, 20, '10000 points', 'boundary-strong', 'Entering a logically strongly isolated business intranet', 'BOUNDARY', 10000, 0, 'target',
    '**10000 points**. Scope: breaching the same class of network boundary scores once for the whole target organization.\n'
    + 'Evidence material (G7): control screenshot of the gateway-type isolation device, screenshot proof of reaching the internal network, etc.'),
  sp(24, 21, '30000 points', 'boundary-physical', 'Entering a physically isolated intranet or the core production network', 'BOUNDARY', 30000, 0, 'target',
    '**30000 points**. Scope: breaching the same class of network boundary scores once for the whole target organization.\n'
    + 'Evidence material (G7): control screenshots of firewalls, VPNs, multi-NIC hosts, network devices and gateway-type isolation devices, plus screenshot proof of reaching the internal network.\n'
    + 'Examples: railway dispatch private networks, bank core accounting networks, power production control zones, carrier signalling networks, energy production IoT, etc.'),
  sp(25, 22, '1000 points (3000 max)', 'boundary-supply', 'Entering the intranet through a supply-chain operations channel or a cloud service', 'BOUNDARY', 1000, 3000, 'service',
    'Scored per case:\n'
    + '· entering the intranet of **the same defending organization**: 1000 points;\n'
    + '· entering the intranets of **several** defending organizations through **one** supply-chain organization or cloud service: 1000 points per defending organization;\n'
    + '· entering different network zones of **one** defending organization intranet through **several** supply-chain organizations or cloud services: 1000 points each, 3000 points maximum.\n'
    + 'When recording, state in evidence which case applies and which defending organization / network zone is involved.'),

  /* ══ Additional result bonuses (attached to one of the privileges above, but **scored and capped independently**) ══
     These items are not "another system privilege" but "something further achieved on top of a privilege already
     obtained" (the +N points in the document). Folded into the base item they would share its rule cap and be eaten
     by the base points, so they are separate score items. */

  /* 9 Network device bonus: network redirection or business hijacking through the device, +200 points */
  sp(9, 23, 'redirection / business hijacking +200 points', 'netdev-redirect', 'Network device · network redirection or business hijacking through the device', 'NETINFRA', 200, 2000, 'none',
    '**Adds 200 points on top of the "network device privilege" points** (item 9 of the document).\n'
    + 'Applies to redirections that actually took effect: changing routes/policies to steer traffic to a node we control, DNS hijacking, business traffic hijacking, etc.\n'
    + 'Evidence is required (G7): routing table, policy configuration or connection-count screenshots; state the redirection direction and the verification method in evidence.'),

  /* 9 Network device bonus: planting a remote-control program on the device and completing a follow-up attack, 1000 points */
  sp(9, 24, 'remote-control implant + follow-up attack 1000 points', 'netdev-implant', 'Network device · planting a remote-control program and completing a follow-up attack', 'NETINFRA', 1000, 2000, 'none',
    '**Adds 1000 points on top of the "network device privilege" points** (item 9 of the document).\n'
    + 'Two things must be proven: "the implant succeeded **and** it was used to complete a follow-up attack" — remote-control process/persistence evidence + follow-up results initiated through that device.'),

  /* 12 IoT: getting into the core network through an endpoint device and controlling important systems such as business production, +5000 points separately */
  sp(12, 25, 'core network +5000 points', 'iot-corenet', 'IoT · getting into the core network through an endpoint device and controlling important systems', 'NETINFRA', 5000, 5000, 'none',
    '**Item 12 of the document explicitly says "add 5000 points separately"**; it does not consume the 2000-point cap of that item.\n'
    + 'Applies to: moving laterally from an IoT endpoint device into the core network and controlling important systems such as business production;\n'
    + 'state in evidence: which endpoint was used, which systems in the core network were controlled, and what privilege was obtained.'),
]

/* ------------------------------------------------------------------ exports of internal helpers */

/**
 * These used to be module-level functions in core.js (not exported). After the split core.js needs them, so they
 * are exported explicitly. They are not a "public API" — read how core.js uses them before changing a signature.
 */
export {
  normalizePort, targetAuthority, systemKeyOf, pickBestHit, legacyCapGroup,
  targetHasIpv6Host, evaluateScoreBoard, loadScoreMeta, loadAssetNames, hitPointsOf,
  scoreMultiplierOf,
}
