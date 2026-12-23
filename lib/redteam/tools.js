/**
 * RedTeam agent tool set (preset plane)
 *
 * These lines only register model-visible tools with `tools` and publish no services of their own,
 * so they need no isolated realm; what they resolve is the host-plane `ctx.redteam`
 * (the process-level instance published by dsh-redteam-store).
 *
 * Design conventions:
 *   · Every write goes through redteam_asset_add / redteam_asset_link; agents never touch SQL directly;
 *   · Every finding carries provenance (passive|active) and tool, so the source labels in the UI stay trustworthy;
 *   · **Targets are isolated per root session**: the binding key is the session's root ancestor id, and
 *     subagents inherit the parent session's target through `session.header.parentSession` — parallel
 *     sessions never cross-write, and a report is no longer polluted by another target's findings
 *     (the global "current target" pointer before v0.9.0 was exactly the root cause of that cross-talk);
 *   · Hard concurrency constraint: `redteam_agent_slot` uses the real running count from
 *     `ctx.subagents.listChildren` to enforce "at most 3 executing agents per target"; going over is
 *     rejected outright, without relying on the prompt to police itself.
 */
import { createRequire } from 'node:module'
import { existsSync, realpathSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { within } from '../path-boundary.js'
import { ROLE_TITLES, PLANNER_ROLE, ROLE_ORDER } from './store-core.js'
/* Skill availability resolution has exactly one implementation: the panel's "Skill Library" tab shares it with this module (see that file's header comment) */
import { bundledSkillSummaries, checkSkill, summarizeSkills, expandSkillPath, redteamSummariesForCheck } from './skill-availability.js'
import {
  loadPlatformConfig,
  mergeConfigEnv,
  platformSummary,
  toolkitDirOf,
} from './platform-config.js'
import { maxAgentsOf, DEFAULT_MAX_AGENTS, MAX_AGENTS_LIMIT } from './settings.js'
import { EvidenceLedger, UnknownRegistry } from './evidence-ledger.mjs'

/**
 * link: the source package is not inside the profile's node_modules tree, so a static import of
 * `@deepseek-ai/dsh-tools` fails to resolve → the preset line's fiber is undefined (never started)
 * → the whole "Red Team mode" entry gets filtered out of the dropdown.
 * So here we createRequire from the running dsh / profile path.
 */
function addCandidate(list, pkg) {
  if (!pkg) return
  const norm = String(pkg).replace(/\\/g, '/')
  if (!list.includes(norm)) list.push(norm)
}

// Electron supplies the running entry. argv[2] is caller data and is never a module root.
function desktopDefineTool(entry) {
  const root = realpathSync(resolve(dirname(entry), '..', '..'))
  const pkg = join(root, 'node_modules', '@deepseek-ai', 'dsh', 'package.json')
  if (!within(root, realpathSync(entry)) || !within(root, realpathSync(pkg)) ||
      JSON.parse(readFileSync(pkg, 'utf8')).name !== '@deepseek-ai/dsh') {
    throw Error('invalid desktop host')
  }
  const hostRequire = createRequire(pkg)
  const resolved = realpathSync(hostRequire.resolve('@deepseek-ai/dsh-tools'))
  const modules = join(root, 'node_modules')
  if (!within(modules, resolved)) throw Error('framework resolved outside desktop host')
  const mod = hostRequire(resolved)
  const fn = mod?.defineTool ?? mod?.default?.defineTool
  if (typeof fn !== 'function') throw Error('desktop framework does not export defineTool')
  return fn
}

function considerBin(list, bin) {
  if (!bin) return
  let text = String(bin).replace(/\\/g, '/')
  try { text = realpathSync(bin).replace(/\\/g, '/') } catch { /* keep the original path when it cannot be resolved */ }
  const needle = '/node_modules/@deepseek-ai/dsh/'
  const at = text.lastIndexOf(needle)
  if (at >= 0) addCandidate(list, text.slice(0, at + needle.length - 1) + '/package.json')
  const nm = text.lastIndexOf('/node_modules/')
  if (nm >= 0) addCandidate(list, join(text.slice(0, nm), 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
  const dir = dirname(text)
  // A user-owned copy keeps the official layout but is no longer nested under
  // node_modules/@deepseek-ai/dsh. Resolve from its verified package/bin pair.
  const ownPackage = join(dir, '..', 'package.json')
  try {
    const pkg = JSON.parse(readFileSync(ownPackage, 'utf8'))
    const entry = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.dsh
    if (pkg.name === '@deepseek-ai/dsh' && typeof entry === 'string'
      && realpathSync(resolve(dirname(ownPackage), entry)).replace(/\\/g, '/') === text) addCandidate(list, ownPackage)
  } catch { /* other launcher layouts below */ }
  /* With a global npm install argv is usually …/bin/dsh and the real package sits next to it under lib/node_modules. */
  addCandidate(list, join(dir, '..', 'lib', 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
  addCandidate(list, join(dir, '..', 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
}

function loadDefineTool() {
  const entry = process.argv[1]
  if (entry && /[/\\]out[/\\]main[/\\]host\.js$/i.test(entry)) {
    try { return desktopDefineTool(entry) }
    catch (cause) { throw new Error('dsh-purge/redteam/tools: cannot resolve @deepseek-ai/dsh-tools from host', { cause }) }
  }
  const candidates = []
  try { considerBin(candidates, process.argv[1]) } catch { /* ignore */ }
  try { considerBin(candidates, process.env.PURGE_DSH_CLI) } catch { /* ignore */ }
  const homes = [process.env.DSH_HOME, join(homedir(), '.dsh')].filter(Boolean)
  for (const home of homes) {
    addCandidate(candidates, join(home, 'package.json'))
    for (const profile of ['web', 'desktop', 'default']) {
      addCandidate(candidates, join(home, 'profiles', profile, 'package.json'))
      addCandidate(candidates, join(home, 'profiles', profile, 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
    }
  }
  addCandidate(candidates, join(process.cwd(), 'package.json'))
  addCandidate(candidates, join('D:', 'DeepSeek Harness', 'npm-global', 'node_modules', '@deepseek-ai', 'dsh', 'package.json'))
  for (const pkg of candidates) {
    try {
      if (!pkg || !existsSync(pkg)) continue
      const mod = createRequire(pkg)('@deepseek-ai/dsh-tools')
      const fn = mod && (mod.defineTool || (mod.default && mod.default.defineTool))
      if (typeof fn === 'function') return fn
    } catch { /* try next */ }
  }
  throw new Error('dsh-purge/redteam/tools: cannot resolve @deepseek-ai/dsh-tools from host')
}

const defineTool = loadDefineTool()

/** Cordis plugin name. */
export const name = 'dsh-purge-redteam-tools'

/** Hard dependency on the tool registry; on the host plane `redteam` is published by the store, the preset domain grabs it softly. */
export const inject = ['tools']

/** Root session id → engagementId binding (stable within one session; the agent re-binds it after a process restart). */
const bindings = new Map()
let activeToolCalls = 0

/** Concurrency gate: root session id → Map(subagent key → reservation timestamp). Released automatically when the subagent ends. */
const reservations = new Map()

/** FIFO cap: long sessions accumulate dead session ids, so keep the map bounded. The oldest entries are evicted first (FIFO, roughly LRU). */
const BINDINGS_CAP = 500
const RESERVATIONS_CAP = 500
function capMap(m, cap) {
  const origSet = m.set.bind(m)
  m.set = (k, v) => {
    if (!m.has(k) && m.size >= cap) {
      const first = m.keys().next().value
      if (first !== undefined) m.delete(first)
    }
    return origSet(k, v)
  }
}
capMap(bindings, BINDINGS_CAP)
capMap(reservations, RESERVATIONS_CAP)

/** Concurrency limit: read settings.json fresh on every call → REDTEAM_MAX_AGENTS → default 3. */
function maxAgentsNow(ctx) {
  const root = (() => { try { return ctx.redteam.root } catch { return undefined } })()
  return maxAgentsOf(root, process.env)
}

/** Session resolution result for a single call. */
function sessionInfoOf(exec) {
  const agent = exec && exec.agent
  const session = agent && agent.session
  if (session === undefined || session === null) return {}
  const id = session.id === undefined ? undefined : String(session.id)
  let parentId
  try {
    const header = session.header
    parentId = header && header.parentSession !== undefined && header.parentSession !== null
      ? String(header.parentSession)
      : undefined
  } catch { parentId = undefined }
  return { id: id, parentId: parentId, session: session }
}

/** Session id (kept for legacy call sites). */
function sessionOf(exec) {
  return sessionInfoOf(exec).id
}

/**
 * Resolve the "root session": walk up parentSession to the topmost session id.
 * Subagents dispatched by the main session therefore share one binding key, while
 * **different main sessions stay naturally isolated from each other**.
 * The session ids along the way are returned too, so the binding can be cached on sub-sessions.
 */
function resolveRootSession(session) {
  const chain = []
  let cur = session
  let guard = 0
  while (cur !== undefined && cur !== null && guard < 64) {
    const info = sessionInfoOf({ agent: { session: cur } })
    if (info.id === undefined) break
    chain.push(info.id)
    if (info.parentId === undefined || info.parentId === '') break
    let parent
    try {
      const store = cur.store
      parent = store && typeof store.get === 'function' ? store.get(info.parentId) : undefined
    } catch { parent = undefined }
    if (parent === undefined || parent === null) {
      /* Parent session is not in memory (reclaimed / cold start): the parent id itself is the stable root key */
      return { rootId: info.parentId, chain: chain.concat([info.parentId]) }
    }
    cur = parent
    guard += 1
  }
  return { rootId: chain.length > 0 ? chain[chain.length - 1] : undefined, chain: chain }
}

/** Binding key + session chain. */
function bindingKeyOf(exec) {
  const info = sessionInfoOf(exec)
  if (info.id === undefined) return { rootId: undefined, sessionId: undefined, chain: [] }
  const resolved = resolveRootSession(info.session)
  const rootId = resolved.rootId === undefined ? info.id : resolved.rootId
  return { rootId, sessionId: info.id, chain: resolved.chain }
}

/**
 * Resolve which target this call should act on (session-isolated version).
 *
 * Order: ① explicit argument → ② binding on this session / its parent chain → ③ the global "current target" pointer
 * (only when no other session holds it; if it is held, fail with a hint to bind explicitly — **never cross-write silently**).
 *
 * Throwing instead of "just picking one" is deliberate: under parallel sessions the wrong target means writing
 * unit A's findings into unit B's store, and unit B's data showing up in unit A's report (which is exactly why
 * multi-session isolation exists).
 */
function resolveEngagement(store, exec, explicit) {
  if (typeof explicit === 'string' && explicit.length > 0) return explicit
  const { rootId, sessionId, chain } = bindingKeyOf(exec)
  const keys = Array.from(new Set([rootId, sessionId, ...chain].filter(Boolean)))
  for (const key of keys) {
    const bound = bindings.get(key)
    if (typeof bound === 'string' && bound.length > 0) return bound
  }
  if (typeof store.activeEngagementId === 'function') {
    const active = store.activeEngagementId()
    if (active !== undefined) {
      const holder = Array.from(bindings.entries()).find(([k, v]) => v === active && !keys.includes(k))
      if (holder !== undefined) {
        throw new Error(
          'This session has no target bound yet, and the global "current target" ' + active + ' is already held by another session; '
          + 'to avoid several sessions cross-writing the same target store, bind explicitly: redteam_engagement_open (create/open)'
          + ' or redteam_session_bind (bind to an existing target).',
        )
      }
      for (const key of keys) bindings.set(key, active)
      return active
    }
  }
  const list = store.listEngagements()
  if (list.length === 1) {
    for (const key of keys) bindings.set(key, list[0].id)
    return list[0].id
  }
  throw new Error('No target bound yet: call redteam_engagement_open first and pass the target organization name')
}

/** Binding state of the current session (used by redteam_session_info and the panel). */
function bindingViewOf(exec) {
  const info = sessionInfoOf(exec)
  const { rootId, chain } = bindingKeyOf(exec)
  return {
    session_id: info.id ?? null,
    parent_session: info.parentId ?? null,
    root_session: rootId ?? null,
    session_chain: chain,
    is_subagent: info.parentId !== undefined,
    bound_engagement: rootId !== undefined ? (bindings.get(rootId) ?? null) : null,
  }
}

/** Comma/whitespace separated list → de-duplicated array. */
function splitList(value) {
  // i18n: escaped host-language matcher (behavior unchanged) — still splits on the full-width comma
  return String(value || '').split(/[,\uFF0C\s]+/).map((x) => x.trim()).filter(Boolean)
}

/** Squeeze one asset row into a compact, model-readable shape (avoids stuffing the whole store into the context). */
function compactAsset(a) {
  return {
    id: a.id,
    ip: a.ip,
    segment: a.segment_cidr,
    state: a.state,
    name: a.primary_name,
    names: a.names.map((n) => n.name),
    ports: a.ports.filter((p) => p.state === 'open')
      .map((p) => p.port + '/' + p.proto + (p.service ? ' ' + [p.service, p.product, p.version].filter(Boolean).join(' ') : '') + ' [' + p.provenance + ']'),
    fingerprints: a.fingerprints.map((f) => [f.category, f.vendor, f.product, f.version].filter(Boolean).join(' ') + ' [' + f.provenance + ']'),
    passive: a.passive,
    active: a.active,
    /* Discovery time: when this asset first entered this store (the panel and the report both build their timeline from it) */
    discovered_at: a.discovered_at,
    first_seen: a.first_seen,
    last_seen: a.last_seen,
    test_status: a.test_status,
    priority: a.priority,
  }
}

const text = (value) => [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }]

/** Valid values for the role code (written into tool descriptions so the model never has to guess). */
const ROLE_HINT = 'Role code: ' + ROLE_ORDER.map((r) => '`' + r + '` (' + ROLE_TITLES[r] + ')').join(', ')

function bindKeysOf(exec) {
  const { rootId, sessionId, chain } = bindingKeyOf(exec)
  return Array.from(new Set([rootId, sessionId, ...chain].filter(Boolean)))
}

/** Live concurrency usage: read the number of direct child sessions that are actually running in the subagents registry. */
async function liveRunningChildren(ctx, rootSessionId) {
  const subagents = ctx.get('subagents')
  if (subagents === undefined || subagents === null || typeof subagents.listChildren !== 'function') {
    return { available: false, running: 0, error: 'subagents registry unavailable (cannot verify the actual concurrency, so only reservations are counted)' }
  }
  try {
    const entries = await subagents.listChildren(rootSessionId)
    const rows = Array.isArray(entries) ? entries : []
    const running = rows.filter((e) => e && e.kind === 'child' && e.activity === 'running')
    return {
      available: true,
      running: running.length,
      running_labels: running.map((e) => e.label || e.id).slice(0, 20),
      total_children: rows.filter((e) => e && e.kind === 'child').length,
    }
  } catch (error) {
    return { available: false, running: 0, error: 'listing child sessions failed: ' + (error && error.message ? error.message : String(error)) }
  }
}

/** Reservations (the part the subagents registry does not cover, e.g. just acquired and not started yet). */
function reservationList(rootId) {
  const map = reservations.get(rootId)
  if (map === undefined) return []
  return Array.from(map, ([key, at]) => ({ key, at }))
}

function addReservation(rootId, key) {
  if (!reservations.has(rootId)) reservations.set(rootId, new Map())
  reservations.get(rootId).set(key, Date.now())
}

function dropReservation(rootId, key) {
  const map = reservations.get(rootId)
  if (map === undefined) return false
  if (key === undefined) {
    /* With no key only the earliest entry is released (matching the tool description) — clearing the whole table would drop other in-flight reservations too and oversell the slots */
    let oldestKey = null
    let oldestAt = Infinity
    for (const [k, at] of map) {
      if (at < oldestAt) { oldestAt = at; oldestKey = k }
    }
    return oldestKey !== null ? map.delete(oldestKey) : false
  }
  return map.delete(key)
}

/**
 * Which agent role produced this record: an explicit value wins, otherwise it is booked to the main session.
 * That value goes into the `agent` column of the store; "who did this step" in the report depends on it.
 */
function agentOf(args) {
  const raw = typeof args.agent === 'string' ? args.agent.trim() : ''
  return raw !== '' ? raw : PLANNER_ROLE
}

/** The agent parameter shared by all store-writing tools (the role-code whitelist hint is written into the description). */
const AGENT_PARAM = {
  type: 'string',
  description: '[Recommended] The role that produced this record — ' + ROLE_HINT
    + '. The report uses it to label "who did this step"; leave it empty to book the record to the main session.',
}

/**
 * Funnel every exception thrown by the store layer into a structured failure result.
 *
 * Why this exists: the same class of error (missing object / invalid argument) used to take two shapes —
 * some tools `return { ok:false, error }`, others threw straight out. With the former the model can adjust
 * its arguments and retry; with the latter it usually abandons the call entirely, which is unpredictable.
 * Normalize on the former, and **never swallow the original information**.
 * @param tool - the return value of defineTool.
 * @returns the same tool definition wrapped in a try/catch.
 */
function withStructuredErrors(tool) {
  const inner = tool.execute
  if (typeof inner !== 'function') return tool
  return Object.assign({}, tool, {
    async execute(args, exec) {
      activeToolCalls++
      try {
        return await inner(args, exec)
      } catch (error) {
        const message = error && error.message ? error.message : String(error)
        /* Argument errors (invalid value / missing required field) get a different hint from "object not found", so the model can decide whether to retry */
        // i18n: escaped host-language matcher (behavior unchanged) — still matches the Chinese error wording
        const kind = /\u975e\u6cd5|invalid|required|\u4e0d\u80fd\u4e3a\u7a7a|not found|\u4e0d\u5b58\u5728/i.test(message) ? 'bad_input' : 'failed'
        return JSON.stringify({
          ok: false,
          error: message,
          error_kind: kind,
          hint: kind === 'bad_input'
            ? 'This is about an argument or an object identifier: check the argument names and values (use the matching *_list / *_query tool to look up the real id first), fix it, then retry.'
            : 'The tool failed; the original error text is in the error field. Do not skip it silently — first explain the blocker to the user or the commander.',
        }, null, 2)
      } finally { activeToolCalls-- }
    },
  })
}

export function apply(ctx) {
  let store
  try {
    store = ctx.redteam
  } catch {
    store = undefined
  }
  if (!store) {
    try { store = ctx.get('redteam') } catch { store = undefined }
  }
  if (!store) {
    ctx.logger?.warn?.('redteam-tools: host ctx.redteam unavailable — tools will report store_missing')
    store = {
      openEngagement: () => { throw new Error('redteam store unavailable') },
      listEngagements: () => [],
      stats: () => ({}),
    }
  }

  // Refuse a directory move during a tool call or while a session still owns it.
  store.engagementInUse = id => activeToolCalls > 0 || [...bindings.values()].includes(id)

  /* ── Release the concurrency slot automatically when a subagent ends (without relying on the model to remember release) ──────────── */
  /* Wrap it in ctx.effect → unbind subagent/end on plugin dispose, otherwise the handler lingers and doubles up on hot reload. */
  ctx.effect(() => {
    let disposer = null
    try {
      disposer = ctx.on('subagent/end', (info, parent) => {
        const parentSession = parent && parent.session
        const { rootId } = bindingKeyOf({ agent: { session: parentSession } })
        const childId = info && info.id !== undefined ? String(info.id) : undefined
        if (rootId === undefined) return
        if (childId !== undefined && dropReservation(rootId, childId)) return
        /* The key in the registry may differ from the runId: fall back to clearing the oldest reservation by timestamp */
        const map = reservations.get(rootId)
        if (map === undefined || map.size === 0) return
        let oldestKey
        let oldestAt = Number.POSITIVE_INFINITY
        for (const [key, at] of map) { if (at < oldestAt) { oldestAt = at; oldestKey = key } }
        if (oldestKey !== undefined) map.delete(oldestKey)
      })
    } catch { /* when the event is unavailable only auto-release is affected; manual release still works */ }
    return () => { try { if (typeof disposer === 'function') disposer() } catch { /* ignore */ } }
  })

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_engagement_open',
    description: 'Open or create an attack-and-defense drill target (by organization name) and bind **the current session** to it (subagents inherit it automatically). Every later asset tool acts on it by default. If the target already exists, its asset library is reused. Only this session\'s binding is written; targets other sessions are using stay untouched.',
    parameters: {
      target: { type: 'string', required: true, description: 'Target organization name, e.g. "Example Technology Co., Ltd."' },
      scope: {
        type: 'array',
        description: 'List of authorized-scope CIDRs (optional: if the user did not give any, do not ask — proceed on the publicly visible asset surface)',
        items: { type: 'string' },
      },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      /* bindCurrent: false — leave the global "current target" pointer alone: under parallel sessions that pointer is the root cause of cross-writes */
      const engagement = store.openEngagement(args.target, args.scope, { bindCurrent: false })
      const keys = bindKeysOf(exec)
      for (const key of keys) bindings.set(key, engagement.id)
      const view = bindingViewOf(exec)
      return JSON.stringify({
        ok: true,
        engagement,
        stats: store.stats(engagement.id),
        session: view,
        note: 'Bound to this session (session-isolated: other sessions\' bindings are unaffected); subagents inherit this target.'
          + (view.is_subagent ? ' Note: this session is a subagent, so you normally do not need to open again — inherit the parent session\'s target instead.' : ''),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_session_bind',
    description: 'Bind an **already existing** target to the current session (use it when several sessions run in parallel: each session binds its own target, with no cross-writing). Accepts a target id or an organization name; omit both to list the bindable targets.',
    parameters: {
      engagement: { type: 'string', description: 'Target id or organization name; omit it to just list the candidates' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const list = store.listEngagements()
      const wanted = typeof args.engagement === 'string' ? args.engagement.trim() : ''
      if (wanted === '') {
        return JSON.stringify({
          ok: false,
          candidates: list.map((e) => ({ id: e.id, name: e.name, created_at: e.created_at, stats: e.stats })),
          note: 'Pass engagement (target id or organization name) to complete the binding.',
        }, null, 2)
      }
      const hit = list.find((e) => e.id === wanted)
        || list.find((e) => String(e.name) === wanted)
        || list.find((e) => String(e.name).includes(wanted))
      if (hit === undefined) {
        return JSON.stringify({ ok: false, error: 'No such target: ' + wanted, candidates: list.map((e) => e.id) }, null, 2)
      }
      const keys = bindKeysOf(exec)
      for (const key of keys) bindings.set(key, hit.id)
      return JSON.stringify({
        ok: true, engagement: { id: hit.id, name: hit.name },
        session: bindingViewOf(exec),
        note: 'This session is now bound to "' + hit.name + '"; later tools and the report act on it only.',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_session_info',
    description: 'Show **which target the current session is bound to** (session id, parent session, root session, binding chain). When several sessions start at once, run this first to make sure you did not land on someone else\'s target.',
    parameters: {},
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(_args, exec) {
      const view = bindingViewOf(exec)
      const changed = view.bound_engagement !== null ? store.stats(view.bound_engagement) : null
      return JSON.stringify({
        ok: true, session: view, stats: changed,
        bindings_now: Array.from(bindings, ([k, v]) => ({ session: k, engagement: v })),
        note: 'Bindings are in-process state: after dsh restarts each session has to bind once more (redteam_engagement_open / redteam_session_bind).',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_preflight',
    description: '[Run once before starting work] Platform skill and resource preflight: checks the required environment variables of every red team skill one by one (e.g. FOFA_KEY for FOFA mapping), local tools and binaries (suo5 / fscan / gogo / frp / Behinder / Godzilla / nmap / nuclei…), and external infrastructure (the VPS used for reverse shells). Returns the available/broken list and, for each broken skill, "what is missing, how to fix it". **When a key or a VPS is missing, ask the user for it directly, or switch to an alternative — do not pretend it runs.**',
    parameters: {
      include: { type: 'string', description: 'Check only these skills (comma separated); omit it to check every red team skill' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      let skills
      try { skills = typeof ctx.get === 'function' ? ctx.get('skills') : null } catch { skills = null }
      const plat = platformSummary()
      const cfg = loadPlatformConfig()
      /* Real sources of environment variables: the process environment + $DSH_HOME/.env + the platform config.json env */
      const envFile = expandSkillPath('$DSH_HOME/.env')
      const effectiveEnv = mergeConfigEnv({ ...process.env }, cfg)
      let envFileKeys = []
      try {
        if (existsSync(envFile)) {
          const { readFileSync } = await import('node:fs')
          for (const line of readFileSync(envFile, 'utf8').split('\n')) {
            /* Tolerate the usual shell form: `export KEY=value`; strip unquoted trailing comments (`KEY=v # note`) */
            const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line)
            if (m === null) continue
            const key = m[1]
            let raw = m[2].trim()
            if (!/^["']/.test(raw)) raw = raw.replace(/\s+#.*$/, '')
            const value = raw.replace(/^["']|["']$/g, '').trim()
            if (value === '') continue
            envFileKeys.push(key)
            if (effectiveEnv[key] === undefined || effectiveEnv[key] === '') effectiveEnv[key] = value
          }
        }
      } catch { /* an unreadable .env does not block the main flow */ }

      const toolkit = toolkitDirOf(cfg)
      let toolkitEntries = []
      try {
        if (existsSync(toolkit)) {
          const { readdirSync } = await import('node:fs')
          toolkitEntries = readdirSync(toolkit).slice(0, 60)
        }
      } catch { /* ignore */ }

      const redteamDir = expandSkillPath('$DSH_HOME/redteam')
      const markerFile = redteamDir + '/.setup-complete'
      const setupScript = redteamDir + '/setup.sh'
      const hasMarker = existsSync(markerFile)
      const hasSetupScript = existsSync(setupScript)
      const toolkitHint = 'This plugin does not download or install tools on the user\'s behalf. On Windows, or when there is no setup.sh, fill in the paths, FOFA_KEY and VPS on the Drill Bench "Environment Setup" page; when `$DSH_HOME/redteam/setup.sh` exists locally, the user runs `--check` themselves — the agent must not run `--yes` to download binaries.'
      let fofaKey = effectiveEnv.FOFA_KEY || ''
      const vpsKey = effectiveEnv.REDTEAM_VPS_KEY || (toolkit + (plat.runtime.windows ? '\\vps\\id_rsa' : '/vps/id_rsa'))
      const vpsHost = effectiveEnv.REDTEAM_VPS_HOST || ''
      const hasVps = existsSync(vpsKey)
      const missing = []
      if (fofaKey === '') missing.push('FOFA_KEY (asset mapping: fill it in on the "Environment Setup" page, or write it into $DSH_HOME/.env)')
      if (!hasVps) {
        missing.push(plat.runtime.windows
          ? 'VPS private key (fill in the REDTEAM_VPS_KEY path and REDTEAM_VPS_HOST on "Environment Setup"; Windows does not rely on setup.sh)'
          : 'VPS login — put the private key at ' + vpsKey + ' and set REDTEAM_VPS_HOST (steps are in the redteam-setup skill, or on the Drill Bench "Environment Setup" page)')
      }
      const fofaShown = fofaKey.length > 8 ? fofaKey.slice(0, 4) + '…' + fofaKey.slice(-4) : '(configured)'
      const runtimeHint = plat.runtime.windows
        ? 'You are on the **Windows adaptation**: configure the tool paths/search directories and FOFA/VPS on the Drill Bench "Environment Setup" page; do not assume Kali or `bash setup.sh` exists. A dedicated drill machine is still recommended — do not leave private keys and scanners on a daily work machine.'
        : 'This mode is meant to run inside a **Kali VM dedicated to drilling**, not on a daily work machine or the host'
          + ' (private keys and web shell implants land on the local disk, and scan traffic leaves from your usual egress IP; when the drill is over you can simply throw the VM away).'

      let checked = []
      let allBroken = []
      let allAvailable = []
      let broken = []
      let available = []
      let only = splitList(args.include)
      let unknownIncludes = []

      const bundledSkills = bundledSkillSummaries()
      const skillsMissing = skills === undefined || skills === null || typeof skills.list !== 'function'
      if (skillsMissing && bundledSkills.length === 0) {
        /* Desktop usually has no skills inject: still return the platform tool probe so the whole preflight is not wasted */
        const toolMissing = (plat.tools.items || []).filter((t) => !t.path).map((t) => t.id)
        if (toolMissing.length) {
          missing.push('Unresolved tools (fill in the path on "Environment Setup" or add a search directory): ' + toolMissing.slice(0, 12).join(', '))
        }
        const onboarding = {
          complete: hasMarker && missing.length === 0,
          runtime_hint: runtimeHint,
          first_run: !hasMarker,
          marker: { path: markerFile, exists: hasMarker },
          setup_script: { path: setupScript, exists: hasSetupScript },
          toolkit_hint: toolkitHint,
          configured: {
            fofa_key: fofaKey === '' ? 'missing' : 'configured(' + fofaShown + ')',
            vps_key: hasVps ? 'configured(' + vpsKey + ')' : 'missing',
            vps_host: vpsHost,
            env_file: { path: envFile, exists: existsSync(envFile), keys: envFileKeys },
            platform_config: { path: cfg.path, exists: !!cfg.exists },
          },
          missing,
        }
        return JSON.stringify({
          ok: missing.length === 0 && toolMissing.length === 0,
          onboarding,
          platform: plat,
          toolkit: { dir: toolkit, exists: existsSync(toolkit), entries: toolkitEntries, hint: toolkitHint },
          skills_root_hint: 'The host skills service is unavailable: the skill body check was skipped and only the platform tool probe is returned. Configure the paths on "Environment Setup".',
          next: plat.runtime.windows
            ? 'Open the Drill Bench "Environment Setup" page: ① fill in binDirs (your tools folder) or individual tools paths ② fill in FOFA_KEY / VPS ③ save, then run preflight again. Do not download tools for the user.'
            : (hasSetupScript
              ? 'The user can run bash "$DSH_HOME/redteam/setup.sh" --check themselves, or fill in the paths by hand on "Environment Setup". Do not let the agent download tools.'
              : 'This machine has no setup.sh, which is normal. Fill in the paths by hand on the Drill Bench "Environment Setup" page, or configure the redteam-setup skill item by item.'),
        }, null, 2)
      }

      let summaries = []
      let fromBundle = skillsMissing
      let scoped = false
      if (fromBundle) {
        summaries = bundledSkills
      } else {
        try {
          let scope = null
          try {
            const presets = typeof ctx.get === 'function' ? ctx.get('agentPresets') : null
            if (presets && typeof presets.standingKeyFor === 'function') {
              scope = await presets.standingKeyFor('redteam')
            }
          } catch { scope = null }
          scoped = scope != null
          const listed = scoped ? await skills.list({ scope }) : await skills.list()
          summaries = redteamSummariesForCheck(listed, bundledSkills, scoped)
          fromBundle = summaries.every((item) => item && item.library === 'redteam' && item.content)
        } catch (error) {
          if (bundledSkills.length === 0) {
            return JSON.stringify({ ok: false, error: 'Reading the skill catalog failed: ' + (error && error.message ? error.message : String(error)), platform: plat }, null, 2)
          }
          summaries = bundledSkills
          fromBundle = true
        }
      }
      summaries = redteamSummariesForCheck(summaries, bundledSkills, scoped)
      const wanted = summaries.filter((s) => only.length === 0 || only.includes(s.name))
      /* With include, only the named skills are checked: otherwise ok gets dragged to false by unrelated broken skills and the model assumes the target skill is broken */
      const toCheck = only.length > 0 ? wanted : summaries
      unknownIncludes = only.filter((n) => !summaries.some((s) => s.name === n))
      const rootsWith = new Map()
      for (const x of summaries) {
        const dir = x.resourceBase && x.resourceBase.kind === 'directory' ? x.resourceBase.path : null
        if (dir === null) continue
        if (!rootsWith.has(x.name)) rootsWith.set(x.name, [])
        if (!rootsWith.get(x.name).includes(dir)) rootsWith.get(x.name).push(dir)
      }
      for (const summary of toCheck) {
        let def
        if (!fromBundle && skills && typeof skills.get === 'function') {
          try { def = await skills.get(summary.name) } catch { def = undefined }
        }
        const path = def && typeof def.path === 'string'
          ? def.path
          : (typeof summary.path === 'string'
            ? summary.path
            : (summary.resourceBase && summary.resourceBase.kind === 'directory' ? summary.resourceBase.path : null))
        const root = summary.resourceBase && summary.resourceBase.kind === 'directory' ? summary.resourceBase.path : null
        const content = def && typeof def.content === 'string' && def.content.trim() !== ''
          ? def.content
          : summary.content
        const verdict = checkSkill({ name: summary.name, content, path, root },
          { env: effectiveEnv, sameNameIn: rootsWith.get(summary.name) || [] })
        checked.push(Object.assign({}, verdict, {
          title: summary.description,
          path,
          when_to_use: summary.whenToUse || '',
          // i18n: escaped host-language matcher (behavior unchanged) — accepts both the English and the legacy Chinese producer
          needs_user: verdict.needs_user.map((n) => (n.startsWith('environment variable') || n.startsWith('\u73af\u5883\u53d8\u91cf')
            ? n + (plat.runtime.windows ? ' (fill it in on the "Environment Setup" page)' : ' (export it, then restart dsh web)')
            : n === 'VPS address' || n === 'VPS hostname' || n === 'VPS \u5730\u5740' || n === 'VPS \u4e3b\u673a\u540d'
              ? 'the ' + n + ' used for reverse shells / payload delivery (still a placeholder in the skill)'
              : n)),
        }))
      }
      allBroken = checked.filter((s) => s.status === 'broken')
      allAvailable = checked.filter((s) => s.status === 'available')
      const shown = (x) => only.length === 0 || only.includes(x.name)
      broken = allBroken.filter(shown)
      available = allAvailable.filter(shown)
      const toolMissing = (plat.tools.items || []).filter((t) => !t.path)
      if (toolMissing.length) {
        missing.push('Unresolved local tools (fill in the path on "Environment Setup"): ' + toolMissing.slice(0, 10).map((t) => t.id).join(', '))
      }
      const needsUser = Array.from(new Set(broken.flatMap((s) => s.needs_user)))
      const onboarding = {
        complete: hasMarker && missing.length === 0 && allBroken.length === 0,
        runtime_hint: runtimeHint,
        first_run: !hasMarker,
        marker: { path: markerFile, exists: hasMarker },
        setup_script: { path: setupScript, exists: hasSetupScript },
        toolkit_hint: toolkitHint,
        configured: {
          fofa_key: fofaKey === '' ? 'missing' : 'configured(' + fofaShown + ')',
          vps_key: hasVps ? 'configured(' + vpsKey + ')' : 'missing',
          vps_host: vpsHost,
          env_file: { path: envFile, exists: existsSync(envFile), keys: envFileKeys },
          platform_config: { path: cfg.path, exists: !!cfg.exists },
        },
        missing,
      }
      let next
      if (plat.runtime.windows && (!hasMarker || missing.length > 0 || allBroken.length > 0)) {
        next = 'Windows: open the Drill Bench "Environment Setup" page and configure the toolkit/binDirs/tools paths plus FOFA/VPS, save, then rerun redteam_preflight; when a skill body is missing a path, prefer the absolute path of a tool that already resolved.'
      } else if (!hasMarker && !hasSetupScript) {
        next = 'First run, and this machine has no setup script ' + setupScript + ' (that is normal, not a fault).'
          + toolkitHint + ' List onboarding.missing to the user in one go; if it cannot be completed, state the degradation: without FOFA use crt.sh / passive DNS, without a VPS only produce findings that are not landed.'
      } else if (!hasMarker) {
        next = '**First run**: have the user run `bash ' + setupScript + ' --check` themselves, or open the Drill Bench "Environment Setup" page. The agent must not run --yes to download tools.'
      } else if (missing.length > 0) {
        next = 'There are gaps: list onboarding.missing to the user in one go. On Windows, or without setup.sh, go through "Environment Setup"; even when the script exists, only let the user run it — never download tools on their behalf.'
      } else if (allBroken.length > 0) {
        next = 'List every needs_user entry under broken to the user in one go; if it cannot be completed, state the degradation plan.'
      } else {
        next = 'Everything is available; you can start work.'
      }

      const summary = summarizeSkills(checked)
      return JSON.stringify({
        /* include mode: ok only reflects the named skills; missing mapping keys/VPS etc. are unrelated and are demoted to reference so they do not drag ok down */
        ok: allBroken.length === 0 && (only.length > 0 || missing.length === 0),
        include: only.length > 0 ? { requested: only, unknown: unknownIncludes, note: 'ok only covers the named skills; onboarding.missing is global reference material and does not affect this ok' } : undefined,
        all_checked: { registry_total: summaries.length, checked: checked.length, broken: allBroken.length, available: allAvailable.length },
        onboarding,
        platform: plat,
        summary,
        checked: checked.length,
        available: available.map((s) => s.name),
        broken: broken.map((s) => ({ name: s.name, problems: s.problems, needs_user: s.needs_user,
          fixes: (s.issues || []).map((i) => i && i.fix).filter(Boolean),
          fix_note: 'The user performs the fix (or does it via the "Environment Setup" page); do not download/install tools yourself.' })),
        unknown: checked.filter((s) => s.status === 'unknown').map((s) => s.name),
        toolkit: { dir: toolkit, exists: existsSync(toolkit), entries: toolkitEntries, hint: toolkitHint },
        skills_root_hint: 'Only red team skills are checked here. Official skills live in $DSH_HOME/skills and are not judged unavailable by red team tool paths.',
        next,
        needs_user_flat: needsUser,
        wanted_count: wanted.length,
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_agent_slot',
    description: '[Use around dispatching work from the main session] Concurrency gate for executing agents: **at most 3 at a time** per target (configurable via REDTEAM_MAX_AGENTS). action=status shows the free slots and who is running; action=acquire takes a slot (when full it is rejected outright, **do not retry and force it in**); action=release frees one (the server also releases automatically when a subagent ends).',
    parameters: {
      action: { type: 'string', required: true, enum: ['status', 'acquire', 'release'], description: 'status to inspect / acquire to take / release to free' },
      label: { type: 'string', description: 'Task label used on acquire, e.g. "recon: primary domain and /24 blocks"' },
      key: { type: 'string', description: 'The key to free on release (omit it to release the earliest reservation)' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const { rootId, sessionId } = bindingKeyOf(exec)
      const owner = rootId ?? sessionId
      if (owner === undefined) {
        return JSON.stringify({ ok: false, error: 'Cannot obtain a session id: concurrency cannot be counted (make sure the tool call carries agent context).' }, null, 2)
      }
      const live = await liveRunningChildren(ctx, owner)
      const reserved = reservationList(owner)
      /* Running child sessions from the registry already include those in flight; reservations are the part
         "just claimed and not yet in the registry". Take the larger of the two: no double counting, no undercounting */
      const used = Math.max(live.running, reserved.length)
      const cap = maxAgentsNow(ctx)
      const free = Math.max(cap - used, 0)
      const base = {
        ok: true, max: cap, used, free,
        running_from_registry: live.running,
        running_labels: live.running_labels ?? [],
        reservations: reserved,
        registry_available: live.available,
        registry_note: live.available ? undefined : live.error,
      }
      if (args.action === 'status') {
        return JSON.stringify(Object.assign(base, {
          hint: free === 0
            ? 'All slots are taken: wait for the running agents to report back before dispatching more (one at a time, in order, is the steadiest rhythm).'
            : free + ' slot(s) free. Dispatch one at a time by default; go parallel only for work that is genuinely independent.',
        }), null, 2)
      }
      if (args.action === 'acquire') {
        if (free <= 0) {
          return JSON.stringify(Object.assign(base, {
            ok: false,
            error: 'Concurrency is full (at most ' + cap + '): no new agent can be dispatched right now. Wait for the currently running agents to report back, or release the ones that have already finished.',
          }), null, 2)
        }
        const key = (typeof args.label === 'string' && args.label.trim() !== '' ? args.label.trim() : 'slot') + '#' + Date.now()
        addReservation(owner, key)
        return JSON.stringify(Object.assign(base, { slot: key, used: used + 1, free: Math.max(cap - used - 1, 0) }, {
          hint: 'Slot claimed (' + key + '). **Remember after dispatching**: the slot is released automatically when the subagent ends; if the dispatch fails (e.g. the tool errors), release it yourself with redteam_agent_slot action=release key=' + key + '.',
        }), null, 2)
      }
      const dropped = dropReservation(owner, typeof args.key === 'string' && args.key.trim() !== '' ? args.key.trim() : undefined)
      return JSON.stringify(Object.assign(base, { ok: true, released: dropped, used: Math.max(used - (dropped ? 1 : 0), 0) }), null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_add',
    description: 'Write an asset plus its ports/services/fingerprints into the asset library (idempotent upsert). Every finding must declare its provenance: passive collection uses passive, active probing uses active, and fill in tool (the data source or tool name).',
    parameters: {
      engagement: { type: 'string', description: 'Target id; omit it to use the target bound to the current session' },
      ip: { type: 'string', required: true, description: 'Asset IP (IPv4)' },
      state: { type: 'string', description: 'live | dead | unknown, default unknown' },
      primary_name: { type: 'string', description: 'Primary domain / hostname' },
      provenance: { type: 'string', required: true, enum: ['passive', 'active'], description: 'Source of this finding: passive or active' },
      tool: { type: 'string', description: 'Data source or tool name, e.g. crt.sh / nmap / nuclei / curl' },
      discovered_at: { type: 'string', description: '[Optional] Discovery time of this asset (ISO, e.g. 2026-09-17T09:30:00Z). If omitted it is recorded automatically as "the moment it first entered the store"; pass it in when the data source knows the historical first-seen time, which is more accurate. **Repeat collection never overwrites it**.' },
      first_seen: { type: 'string', description: '[Optional] First-seen time as reported by the data source/tool (recorded separately from the discovery time)' },
      names: {
        type: 'array',
        description: 'Domains / certificate names associated with this asset',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string', required: true },
            kind: { type: 'string', description: 'domain | hostname | cert_cn, default domain' },
            provenance: { type: 'string', enum: ['passive', 'active'] },
          },
        },
      },
      ports: {
        type: 'array',
        description: 'Open ports and their services/fingerprints',
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            port: { type: 'number', required: true },
            proto: { type: 'string', description: 'tcp (default) | udp' },
            service: { type: 'string', description: 'Service name, e.g. http / mysql' },
            product: { type: 'string', description: 'Product name, e.g. nginx' },
            version: { type: 'string', description: 'Version, e.g. 1.24.0' },
            banner: { type: 'string', description: 'Raw banner snippet' },
            url: { type: 'string', description: 'Full URL the web service is reachable at, e.g. https://oa.example.com:8443/portal' },
            title: { type: 'string', description: 'Web page title (from the HTTP probe), e.g. "Seeyon OA Login"' },
            provenance: { type: 'string', enum: ['passive', 'active'] },
            tool: { type: 'string' },
            fingerprints: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  category: { type: 'string', description: 'web server | middleware | framework | CMS | database | VPN gateway …' },
                  vendor: { type: 'string' },
                  product: { type: 'string' },
                  version: { type: 'string' },
                  evidence: { type: 'string', description: 'Basis for the verdict, e.g. response header / path / banner' },
                  confidence: { type: 'number', description: '0–1' },
                },
              },
            },
          },
        },
      },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const asset = {
        ip: args.ip, state: args.state, primary_name: args.primary_name,
        provenance: args.provenance, tool: args.tool,
        names: args.names, ports: args.ports,
        /* Discovery time: when not passed, the server records it automatically as "the moment it first entered the store";
           pass it in when the data source knows a historical time (FOFA first_seen etc.) so the report timeline is more accurate */
        discovered_at: args.discovered_at,
        first_seen: args.first_seen,
      }
      const result = store.importBundle(id, { scan: { tool: args.tool, argv: ['redteam_asset_add'] }, assets: [asset] })
      const written = store.listAssets(id, { ip: args.ip, limit: 1 }).items[0]
      return JSON.stringify({
        ok: true, engagement: id, counts: result.counts,
        asset: written ? compactAsset(written) : null,
        discovered_at: written ? written.discovered_at : null,
        hint: 'The discovery time of this asset is recorded as ' + (written && written.discovered_at ? written.discovered_at : '(unknown)')
          + '; repeat collection only refreshes last_seen and never changes the discovery time.',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_link',
    description: 'Write a relation edge into the asset library (shared by the graph and later lateral-movement analysis). relation is e.g. resolves / exposes / contains / trusts / shares_cert.',
    parameters: {
      engagement: { type: 'string' },
      src_kind: { type: 'string', required: true, description: 'segment | asset | domain | port …' },
      src_id: { type: 'string', required: true },
      dst_kind: { type: 'string', required: true },
      dst_id: { type: 'string', required: true },
      relation: { type: 'string', required: true },
      confidence: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.importBundle(id, {
        edges: [{
          src_kind: args.src_kind, src_id: args.src_id,
          dst_kind: args.dst_kind, dst_id: args.dst_id,
          relation: args.relation, confidence: args.confidence,
        }],
      })
      return JSON.stringify({ ok: true, edges: result.counts.edges }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_query',
    description: 'Search the asset library. Supports filtering by /24 block, port, service, fingerprint, provenance, internal-vs-external dimension (scope), sort order (sort) and keyword (full text over IP/domain/banner/service/fingerprint). Returns compact results including each asset\'s open ports, fingerprints and internal/external attribution.',
    parameters: {
      engagement: { type: 'string' },
      cidr: { type: 'string', description: '/24 block, e.g. 203.0.113.0/24' },
      port: { type: 'number', description: 'Open port' },
      service: { type: 'string', description: 'Service/product name keyword, e.g. nginx' },
      fingerprint: { type: 'string', description: 'Fingerprint keyword, e.g. Tomcat / Spring' },
      provenance: { type: 'string', enum: ['passive', 'active'], description: 'Only passive or only active sources' },
      q: { type: 'string', description: 'Full-text search terms (space separated; multiple terms are ANDed)' },
      state: { type: 'string', enum: ['live', 'dead', 'unknown'] },
      scope: { type: 'string', enum: ['internal', 'external'], description: 'Internal/external dimension: internal = intranet/private address, external = reachable from the internet' },
      sort: { type: 'string', enum: ['priority', 'todo', 'ports', 'ip'], description: 'Sort order: priority = easiest to pwn first (default), todo = to-be-tested first, ports = most ports first, ip = by IP' },
      limit: { type: 'number', description: 'Max rows to return, default 50, max 200' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const limit = Math.min(Number(args.limit) || 50, 200)
      const result = store.listAssets(id, {
        cidr: args.cidr, port: args.port, service: args.service,
        fingerprint: args.fingerprint, provenance: args.provenance,
        q: args.q, state: args.state, scope: args.scope, sort: args.sort, limit,
      })
      return JSON.stringify({
        ok: true, engagement: id, total: result.total, returned: result.items.length,
        items: result.items.map(compactAsset),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_get',
    description: 'Get the full detail of a single asset: every port and service, fingerprints, the collection provenance timeline, and relation edges. Use it to analyze one target in depth.',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', required: true, description: 'Asset id (from the redteam_asset_query result)' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const asset = store.getAsset(id, args.id)
      if (asset === undefined) return JSON.stringify({ ok: false, error: 'asset not found' })
      return JSON.stringify({ ok: true, asset }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_stats',
    description: 'Asset mapping overview: number of /24 blocks, number of assets (live), open ports, services, fingerprints, passive/active provenance counts, plus the per-block breakdown.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, stats: store.stats(id), segments: store.listSegments(id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_graph',
    description: 'Export the asset graph (/24 block → asset → open ports, including domain resolution edges) for topology reasoning and lateral-movement path planning. When the node count is over the limit, narrow the scope with a /24 block.',
    parameters: {
      engagement: { type: 'string' },
      cidr: { type: 'string', description: 'Take only the subgraph of one /24 block' },
      maxNodes: { type: 'number', description: 'Node limit, default 300' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const maxNodes = Math.min(Number(args.maxNodes) || 300, 1000)
      const graph = store.graph(id, { cidr: args.cidr })
      if (graph.nodes.length > maxNodes) {
        return JSON.stringify({
          ok: false,
          error: 'Too many graph nodes (' + graph.nodes.length + ' > ' + maxNodes + '), specify cidr to narrow the scope',
          segments: store.listSegments(id).map((s) => ({ cidr: s.cidr, assets: s.assets })),
        }, null, 2)
      }
      return JSON.stringify({ ok: true, engagement: id, nodes: graph.nodes, edges: graph.edges }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_role_prompt',
    description: 'Return the system prompt currently in effect for a red team role, for inspection only. When dispatching work do not paste the whole text into the task; write redteamRole: <code> on the first line of the subagent prompt and the role text enters the sub-session system prompt.',
    parameters: {
      engagement: { type: 'string' },
      role: { type: 'string', required: true, /* The role whitelist is **derived from ROLE_ORDER**: hard-coding the 4 values once missed assess,
           while the preset explicitly requires the main session to use this tool to fetch the asset-inventory role prompt — so the enum
           rejected it outright and the asset-inventory subagent never received its role constraints. Deriving it means new roles cannot be missed. */
      enum: ROLE_ORDER },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const found = store.listPrompts(id).find((p) => p.role === args.role)
      if (found === undefined) return JSON.stringify({ ok: false, error: 'unknown role' })
      return JSON.stringify({
        ok: true, role: found.role, title: found.title,
        updated_at: found.updated_at, prompt: found.content,
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_roles',
    description: 'List the red team roles and their responsibility titles (recon / vulnerability detection / exploitation / internal network penetration).',
    parameters: {},
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute() {
      return JSON.stringify({
        ok: true,
        roles: Object.entries(ROLE_TITLES).map(([role, title]) => ({ role, title })),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_test',
    description: 'Record the testing state of an asset: what was tested this round (`test`, appended), what attack surface is left (`surface`, overwriting), the current test status, and whether a WAF blocked you. **Call it once before you start testing an asset (status=testing) and once when you finish or give up** — the asset mapping page uses it to show "untested / testing / tested / blocked / abandoned / no surface". Exclusion conclusions, login failure reasons and re-test rationale all go into `test`.',
    parameters: {
      engagement: { type: 'string' },
      asset_id: { type: 'number', description: 'Asset id (either this or ip; asset_id wins)' },
      ip: { type: 'string', description: 'Asset IP' },
      status: { type: 'string', enum: ['untested', 'testing', 'tested', 'blocked', 'abandoned', 'no_surface'], description: 'Test status: untested / testing / tested / blocked / abandoned / no surface' },
      test: { type: 'string', description: 'What was tested this round (**appended** to the test log, e.g. "nmap all ports + nuclei cve templates + API authorization bypass"). Exclusion conclusions, login failure reasons and re-test rationale all go here.' },
      notes: { type: 'string', description: 'Compatibility alias for test (the spelling used by older prompts); same effect as test and appended to the test log as well.' },
      surface: { type: 'string', description: 'What attack surface is left to test (overwriting, e.g. "SMB 445 untested; Web /api authorization bypass not done")' },
      blocked: { type: 'boolean', description: 'Whether a WAF/protection blocked you this round (true increments the block counter)' },
      updated_by: { type: 'string', description: 'Recording role, e.g. recon / vuln-scan' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.updateAssetTest(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  /* ================================================================== vulnerability detection */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_vuln_add',
    description: 'Record a vulnerability finding (vulnerability detection role). With a cve it is updated idempotently by (asset_id, cve, target). severity: critical|high|medium|low|info; status: candidate (to verify)|confirmed (verified)|false-positive|exploited|fixed. Evidence is mandatory (request/response snippets, reproduction commands, evidence file paths).',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      asset_id: { type: 'number', description: 'Asset id (from redteam_asset_query)' },
      cve: { type: 'string', description: 'CVE / CNVD id (omit it when there is none)' },
      title: { type: 'string', required: true, description: 'Vulnerability title' },
      severity: { type: 'string', required: true, enum: ['critical', 'high', 'medium', 'low', 'info'] },
      status: { type: 'string', enum: ['candidate', 'confirmed', 'false-positive', 'exploited', 'fixed'] },
      target: { type: 'string', description: 'Affected target, e.g. https://host:443/path or ip:port' },
      source: { type: 'string', description: 'How it was found: nuclei / sqlmap / curl / manual …' },
      confidence: { type: 'number', description: '0–1' },
      evidence: { type: 'string', description: 'Evidence: request/response summary, command, evidence file path' },
      found_by_agent: { type: 'string', description: 'Discovering role, default vuln-scan' },
      gained: { type: 'string', description: '[Important] What access/what result this vulnerability yielded, written as short scoring-form labels, several separated by commas, e.g. "server access, internal network tunnel" "admin panel account" "database access"' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addVuln(id, { ...args, engagement: undefined, agent: agentOf(args), found_by_agent: args.found_by_agent || args.agent || 'vuln-scan' })
      return JSON.stringify({ ok: true, engagement: id, ...result, stats: store.vulnStats(id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_vuln_query',
    description: 'Search the vulnerability library: filter by severity, status, CVE, asset, /24 block or keyword. Use it to pick targets to exploit or to check false positives.',
    parameters: {
      engagement: { type: 'string' },
      severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low', 'info'] },
      status: { type: 'string', enum: ['candidate', 'confirmed', 'false-positive', 'exploited', 'fixed'] },
      cve: { type: 'string' },
      asset_id: { type: 'number' },
      cidr: { type: 'string' },
      q: { type: 'string', description: 'Keyword over title / CVE / target / evidence' },
      limit: { type: 'number', description: 'Default 50, max 200' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.listVulns(id, { ...args, engagement: undefined, limit: Math.min(Number(args.limit) || 50, 200) })
      return JSON.stringify({ ok: true, engagement: id, total: result.total, items: result.items, stats: store.vulnStats(id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_vuln_update',
    description: 'Update a vulnerability\'s status/severity/evidence (e.g. set confirmed after verification, exploited after a successful exploit, false-positive for a false alarm).',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', required: true, description: 'Vulnerability id' },
      status: { type: 'string', enum: ['candidate', 'confirmed', 'false-positive', 'exploited', 'fixed'] },
      severity: { type: 'string', enum: ['critical', 'high', 'medium', 'low', 'info'] },
      evidence: { type: 'string' },
      confidence: { type: 'number' },
      gained: { type: 'string', description: 'What access/what result this vulnerability yielded (short scoring-form labels, several separated by commas)' },
      title: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.updateVuln(id, args.id, { status: args.status, severity: args.severity, evidence: args.evidence, confidence: args.confidence, gained: args.gained, title: args.title })
      return JSON.stringify({ ok: result.updated, engagement: id, ...result, stats: store.vulnStats(id) }, null, 2)
    },
  })))

  /* ================================================================== exploitation / internal network penetration */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_credential_add',
    description: 'Record a credential (exploitation / internal network penetration role). **The password/key must be written in plaintext into secret_value** — the panel shows it directly so it can be reused at any time; also point secret_ref at the evidence file under runs/. Note: this library lives on this machine only; never commit the library file or an exported copy to any repository.',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      host: { type: 'string', required: true, description: 'Host it belongs to (IP or domain)' },
      username: { type: 'string' },
      secret_type: { type: 'string', description: 'password | hash | key | token | connection-string, default password' },
      secret_value: { type: 'string', description: '[Required] The credential in plaintext: password / hash / private key / token / connection string' },
      secret_ref: { type: 'string', description: 'Evidence reference path, e.g. runs/cred-vnc-10.0.0.5.txt' },
      privilege: { type: 'string', description: 'Privilege level of this credential, e.g. admin / user / db-read' },
      asset_id: { type: 'number' },
      source: { type: 'string', description: 'Source: exploit / dump / config-leak …' },
      tool: { type: 'string' },
      note: { type: 'string' },
      found_by_agent: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addCredential(id, { ...args, engagement: undefined, agent: agentOf(args) })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_shot_add',
    description: 'Register an evidence screenshot: copy the image into the target directory and link it to a score item/hit (the panel shows it when you expand the score item, and the report embeds it too). For bulk score items (e.g. endpoint access) each item shows at most 3 representative images, so there is no need to screenshot every machine.',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      path: { type: 'string', description: 'Path of the image on this machine (inside the current target directory only, relative or absolute; it may sit temporarily in incoming/); use either this or data_base64' },
      data_base64: { type: 'string', description: 'Image content (base64, a data: prefix is allowed); use this when the screenshot tool did not write a file' },
      label: { type: 'string', description: 'Image caption, e.g. "domain controller WEB-SHDC1 atexec output nt authority\\system"' },
      kind: { type: 'string', description: 'screenshot (live screenshot, default) | card (evidence excerpt card generated from a record, flagged in the report)' },
      point_code: { type: 'string', description: 'Code of the linked score item, e.g. terminal-access / central-system' },
      hit_id: { type: 'number', description: 'Link to one specific scoring hit (score_hit id); with it the image hangs on that hit alone' },
      asset_id: { type: 'number' },
      target: { type: 'string', description: 'The target this image belongs to (IP / URL)' },
      note: { type: 'string', description: 'Additional note: what this image proves' },
      source_ref: { type: 'string', description: 'Original source: the on-disk path of the screenshot or an evidence file under runs/' },
      captured_at: { type: 'string', description: 'Screenshot time (ISO); defaults to now' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addShot(id, { ...args, engagement: undefined, agent: agentOf(args) })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_shot_list',
    description: 'List the registered evidence screenshots (with the score item they belong to, target, kind and on-disk file).',
    parameters: {
      engagement: { type: 'string' },
      point_code: { type: 'string' },
      hit_id: { type: 'number' },
      asset_id: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, ...store.listShots(id, {
        point_code: args.point_code, hit_id: args.hit_id, asset_id: args.asset_id,
      }) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_shot_delete',
    description: 'Delete an evidence screenshot (and its file on disk).',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', required: true, description: 'shot id (the id returned by redteam_shot_list)' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const eng = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: eng, ...store.deleteShot(eng, args.id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_credential_list',
    description: 'List the collected credentials (with the plaintext secret_value) for credential reuse and lateral movement.',
    parameters: {
      engagement: { type: 'string' },
      host: { type: 'string' },
      username: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.listCredentials(id, { host: args.host, username: args.username }) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_access_add',
    description: 'Record a successfully obtained access session (a lateral-movement starting point). method is e.g. vnc/rdp/ssh/web-shell/webshell/db; privilege is e.g. admin/user/system.',
    parameters: {
      engagement: { type: 'string' },
      host: { type: 'string', required: true },
      username: { type: 'string' },
      method: { type: 'string', required: true, description: 'How access was obtained' },
      privilege: { type: 'string' },
      asset_id: { type: 'number' },
      session_ref: { type: 'string', description: 'Session/evidence reference, e.g. runs/session-vnc-10.0.0.5.md' },
      note: { type: 'string' },
      found_by_agent: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addAccess(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_access_list',
    description: 'List the access sessions obtained so far.',
    parameters: {
      engagement: { type: 'string' },
      host: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.listAccess(id, { host: args.host }) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_role_prompt_reset',
    description: 'Restore the role system prompts to the built-in defaults (the current template). Use it when an older target should pick up the latest role prompts; omit role to reset all four roles.',
    parameters: {
      engagement: { type: 'string' },
      role: { type: 'string', /* The role whitelist is **derived from ROLE_ORDER**: hard-coding the 4 values once missed assess,
           while the preset explicitly requires the main session to use this tool to fetch the asset-inventory role prompt — so the enum
           rejected it outright and the asset-inventory subagent never received its role constraints. Deriving it means new roles cannot be missed. */
      enum: ROLE_ORDER },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.resetPrompts(id, args.role)
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  /* ---------- WebShell and internal network tunnels: reusable at any point during the operation, so "later on you forget the entry point you already had" ---------- */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_sessions',
    description: '[Look at it before and after every decision] One-screen overview of every reusable entry point you have right now: live web shells, usable internal network tunnels (with listen address and reachable segments), credentials and access sessions, plus online/offline totals. Check here before hitting the internal network — do not reinvent the wheel, and do not forget the tunnels you already have.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const summary = store.sessionSummary(id)
      return JSON.stringify({
        ok: true, engagement: id, totals: summary.totals,
        webshells: summary.webshells.map((w) => ({
          id: w.id, url: w.url, type: w.shell_type, pass_key: w.pass_key, privilege: w.privilege,
          status: w.status, asset_ip: w.asset_ip, last_check: w.last_check, note: w.note,
        })),
        tunnels: summary.tunnels.map((t) => ({
          id: t.id, kind: t.kind, listen: t.listen, entry: t.entry, reach: t.reach,
          entry_kind: t.entry_kind, legit: t.legit,
          status: t.status, asset_ip: t.asset_ip, command: t.command, last_check: t.last_check, note: t.note,
        })),
        hint: 'When a tunnel has status=active you can hand it straight to a scanner: -socks5 <listen> or --proxy socks5://<listen>; when a webshell has status=online, connect to it with the matching client.'
          + ' Note that legit=false (entry_kind=self-only, i.e. only on your own VPS/self-hosted server) **does not count as crossing the target boundary and does not count as a breach**; legit=null means entry_kind was never declared — use redteam_tunnel_update to add the target-side end.',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_webshell_add',
    description: 'Register a live web shell. **You must upload an encrypted shell for Behinder (behinder) or Godzilla (godzilla)** — the user connects to it directly in the console with the matching client; one-liner shells, custom shells and MemShells cannot be connected by the user and do not count as a deliverable entry point. shell_type accepts godzilla | behinder only; when only some other form works, use other and explain why in note. Registering the same url+pass_key again merges and refreshes it. Once registered, every role\'s agent can reuse it — do not hit the same point twice.',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      url: { type: 'string', required: true, description: 'Full WebShell URL' },
      shell_type: { type: 'string', description: 'godzilla (Godzilla) | behinder (Behinder); use antsword/other only for other forms, and explain why' },
      pass_key: { type: 'string', description: 'Connection password / key (pass for a Behinder shell, key for a Godzilla shell)' },
      privilege: { type: 'string', description: 'Current privilege, e.g. www-data / root / iis' },
      secret_ref: { type: 'string', description: 'Credential/evidence reference, e.g. runs/ws-10.0.0.5.txt (do not write plaintext passwords into the store)' },
      asset_id: { type: 'number' },
      note: { type: 'string' },
      found_by_agent: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addWebshell(id, { ...args, engagement: undefined, status: 'online', agent: agentOf(args) })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_webshell_list',
    description: 'List the registered WebShells (with online status and last check time).',
    parameters: {
      engagement: { type: 'string' },
      status: { type: 'string', description: 'online | offline | unknown' },
      asset_id: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.listWebshells(id, args) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_webshell_update',
    description: 'Update a WebShell\'s status (deleted/dropped/privilege changed) or add a note.',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', required: true, description: 'WebShell record id' },
      status: { type: 'string', description: 'online | offline | dead | unknown' },
      privilege: { type: 'string' },
      note: { type: 'string' },
      check_note: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const eng = resolveEngagement(store, exec, args.engagement)
      const result = store.updateWebshell(eng, args.id, args)
      return JSON.stringify({ ok: true, engagement: eng, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_tunnel_add',
    description: 'Register an internal network tunnel. **To get into an internal network you must first use the suo5-tunnel skill to stand up socks5 over the WebShell/HTTP (kind=suo5)**; with no tunnel, do not hand-roll internal probing scripts. listen is the locally usable address (e.g. 127.0.0.1:1080), reach is the segment it can reach. Once registered, a scanner can use -socks5 <listen> directly.\n\n**Red line: your own VPS / a server you configured yourself is not a tunnel.** A socks5, frp server or proxy opened only on your own server, never touching the target, **does not count as crossing the target boundary, nor as a boundary breach or internal network breach** (mark those entry_kind=self-only and they are labeled "not a breach"). **You must state the target-side end**:\n· target-outbound — the target dials out to us by itself (**a reverse shell from the target landing on your own server**, or an frp/Stowaway client running on the target);\n· target-http — over the target\'s WebShell/HTTP channel (suo5, Neo-ReGeorg, reGeorg);\n· target-agent — forwarded through a process/session already controlled on the target (e.g. SSH -R initiated by the target).',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      kind: { type: 'string', required: true, description: 'suo5 (preferred, goes over WebShell/HTTP) | socks5 | ssh-r | frp | chisel | other' },
      listen: { type: 'string', required: true, description: 'Local listen address host:port' },
      entry: { type: 'string', description: 'Entry point: WebShell URL / jump host / command' },
      reach: { type: 'string', description: 'Reachable segment, e.g. 10.0.0.0/8' },
      entry_kind: { type: 'string', description: '[Important] What the target-side end of the channel is: target-outbound (target reverse-shells to us / runs an frp client on the target) | target-http (suo5/Neo-ReGeorg over the target WebShell) | target-agent (forwarded through a process already controlled on the target) | self-only (only on your own VPS/self-hosted server, **not a breach**)' },
      webshell_id: { type: 'number', description: 'Which WebShell established it' },
      asset_id: { type: 'number' },
      command: { type: 'string', description: 'The establishing command, so it can be rebuilt' },
      pid: { type: 'string' },
      note: { type: 'string' },
      found_by_agent: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addTunnel(id, { ...args, engagement: undefined, status: 'active', agent: agentOf(args) })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_tunnel_list',
    description: 'List the registered internal network tunnels (with status, listen address, reachable segment, entry_kind and the legit verdict). **legit=false means a channel opened only on your own VPS/self-hosted server: it does not count as crossing the target boundary and does not count as a breach**; legit=null means entry_kind was never declared.',
    parameters: {
      engagement: { type: 'string' },
      status: { type: 'string', description: 'active | down | unknown' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.listTunnels(id, args) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_tunnel_update',
    description: 'Update a tunnel\'s status (closed/dead/listen address changed) or fill in the entry_kind verdict. When you are done with a tunnel, always mark it down and say so, so it is not misused later. **For old records that never declared where the entry belongs (legit=null, shown as "to be confirmed" in the UI), add the target-side end with entry_kind** — only then does it count as breach evidence.',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', required: true },
      status: { type: 'string', description: 'active | down | closed | unknown' },
      listen: { type: 'string' },
      reach: { type: 'string' },
      entry: { type: 'string', description: 'Entry point: WebShell URL / jump host / command' },
      entry_kind: { type: 'string', description: 'Declare the target-side end: target-outbound | target-http | target-agent | self-only (only on your own server, not a breach)' },
      note: { type: 'string' },
      check_note: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const eng = resolveEngagement(store, exec, args.engagement)
      const result = store.updateTunnel(eng, args.id, args)
      return JSON.stringify({ ok: true, engagement: eng, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_session_check',
    description: 'Actually test the connectivity of every WebShell and tunnel (real HTTP / TCP connections initiated on the host side) and write the online/offline state back to the database. Run it once before starting work and once after long tasks.',
    parameters: {
      engagement: { type: 'string' },
      timeoutMs: { type: 'number', description: 'Per-probe timeout, default 6000ms' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = await store.probeSessions(id, { timeoutMs: args.timeoutMs })
      const online = result.webshells.filter((w) => w.status === 'online').length
      const active = result.tunnels.filter((t) => t.status === 'active').length
      return JSON.stringify({
        ok: true, engagement: id, checked_at: result.checkedAt,
        summary: `WebShells online ${online}/${result.webshells.length}, tunnels usable ${active}/${result.tunnels.length}`,
        webshells: result.webshells, tunnels: result.tunnels,
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_attack_path',
    description: 'Export the attack graph: asset topology + vulnerability nodes + controlled assets (meta.owned). Use it for lateral-movement path planning and for reporting results. When there are too many nodes, narrow the scope with cidr.',
    parameters: {
      engagement: { type: 'string' },
      cidr: { type: 'string' },
      maxNodes: { type: 'number', description: 'Default 400' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const maxNodes = Math.min(Number(args.maxNodes) || 400, 1500)
      const graph = store.attackGraph(id, { cidr: args.cidr })
      if (graph.nodes.length > maxNodes) {
        return JSON.stringify({
          ok: false,
          error: 'Too many graph nodes (' + graph.nodes.length + ' > ' + maxNodes + '), specify cidr to narrow the scope',
          summary: graph.summary,
        }, null, 2)
      }
      return JSON.stringify({
        ok: true, engagement: id, summary: graph.summary,
        owned: graph.nodes.filter((n) => n.meta && n.meta.owned).map((n) => n.label),
        nodes: graph.nodes, edges: graph.edges,
      }, null, 2)
    },
  })))

  /* ================================================================== domain / web assets */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_web_list',
    description: 'List the web assets (with directly reachable URLs and page titles). Check here before doing web pentesting, and start from the API surface first.',
    parameters: {
      engagement: { type: 'string' },
      cidr: { type: 'string' },
      limit: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.listWeb(id, { cidr: args.cidr, limit: args.limit })
      return JSON.stringify({
        ok: true, engagement: id, total: result.total,
        items: result.items.map((w) => ({
          url: w.url || ('http' + (w.port === 443 || w.port === 8443 || w.port === 9443 ? 's' : '') + '://' + w.ip + (w.port === 80 || w.port === 443 ? '' : ':' + w.port)),
          title: w.title, ip: w.ip, segment: w.segment_cidr, port: w.port,
          service: [w.service, w.product, w.version].filter(Boolean).join(' '),
          provenance: w.provenance, asset_id: w.asset_id,
        })),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_domain_index',
    description: 'Aggregate assets by domain: which IPs/assets each domain is associated with. Use it to map the relationships between the primary domain, subdomains and /24 blocks.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.domainIndex(id) }, null, 2)
    },
  })))

  /* ================================================================== score targets */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_score_list',
    description: 'Show the score target panel: every score item (name/category/points/achieved or not/hit evidence) and the total progress. **Look here before planning each next step** and decide what to hit first by point value.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.listScorePoints(id, {})
      /* Grouped by the merged edition's 8 categories: the agent sees at a glance "which categories are untouched and how much of each cap is used" */
      const groups = (result.ruleGroups || []).map((g) => ({
        category: g.name,
        items: g.tiers.length,
        points: g.points,
        cap_sum: g.capSum,
      }))
      return JSON.stringify({
        ok: true, engagement: id, summary: result.summary,
        groups,
        items: result.items.map((p) => ({
          id: p.id, code: p.code, name: p.name, category: p.category, points: p.points,
          /* Merged-edition tier description (when one item has several tiers, scoring uses the points argument to pick this tier's value) */
          tier: p.tier, cap: p.cap, cap_used: p.cap_used, dedup_scope: p.dedup_scope,
          scope_label: p.scope_label,
          enabled: p.enabled, achieved: p.hits.length > 0, hits: p.hits.length,
          counted: p.counted, earned: p.earned,
          /* How many rows of this item score nothing because of the scoring rules / cap reached (treat it as a stop signal, do not grind the same item) */
          capped: p.capped,
          /* The two fields have distinct jobs: service_summary is the whole-sentence explanation of "why this item has hits that score nothing";
             capped_reason is left for the **per-hit** specific reason (inside hits[]), do not pass the summary off as it. */
          capped_summary: p.service_summary,
          evidence: p.hits.map((h) => (h.target ? h.target + ': ' : '') + h.evidence).slice(0, 3),
        })),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_score_hit',
    description: 'Record one score. The scoring rules have been rebuilt per the "Breach and Intrusion Scoring Rules (merged edition)" into **25 items** (I. obtaining access — 21 items + II. breaching the network boundary — 4 items, 8 categories in total),'
      + ' plus 8 general rules G1–G8 that cut across every item. **Before recording a score, read the actual code and that item\'s cap/rules with `redteam_score_list`** — do not write from memory.\n\n'
      + '**Evidence states only the result**: target asset + what you got (account/password/privilege/data volume); do not describe how it was obtained or the path — the steps of the attack scoring chain cover the process.'
      + ' When you can point at "which vulnerability it came from", include vuln_id and the report attaches that vulnerability\'s raw request automatically.\n\n'
      + '**For multi-tier items, use `points` to specify this tier\'s value**: the merged edition folds several tiers of the same item into one (e.g. "server host access" 10 normal / 50 admin,'
      + ' "domain control access" 50 at the first level / 20 at the second, "network device access" 100 normal / 200 admin). When recording, set `points` to the value of the tier you actually reached;'
      + ' if omitted, the item\'s primary-tier default applies. **One system counts only once, at its highest privilege** (G1) — if you first recorded the normal tier and later escalated to admin,'
      + ' record another admin-tier hit (points set to the higher value) and the system automatically displaces the normal-tier row.\n\n'
      + '**Red line one: account-type scores require a verified login first.** After obtaining an account/password you must use a browser (browser-automation / kimi-webbridge) or an equivalent session'
      + ' to actually log in successfully and interactively browse a page, and only then record account-access points — **a credential alone is not an account**; if the login fails, write that into the `test` argument of redteam_asset_test.\n\n'
      + '**Red line two: accounts you registered yourself do not count as scored access.** Self-registration, users/roles/admin accounts you created yourself, permissions you granted yourself — none of them count —'
      + ' drill scoring is about **obtaining accounts and access someone else already had**. Record those with self_created=true (as process history): no score, no count, not in the report.\n\n'
      + '**Red line three: mind the item\'s scoring rule (G1/G3).** Every score item carries its own rule:'
      + ' `only the highest privilege of one system counts once` / `only the highest row of one service counts` / `the whole target counts once` (network boundary breach) / `accumulates per machine · card · unit` (endpoints, cloud nodes, compute cards).'
      + ' Each item also has its own **cap** (e.g. server host 600 points, web application 2000, centralized system 4000); once the cap is reached the same item stops accumulating (G3) —'
      + ' the response warns you with "cap reached / already displaced", so treat it as a **stop signal**, move on to another item or another asset, and do not grind the same item.\n\n'
      + '**Data results are scored separately (G2)**: mail data, business data, data assets and the like are recorded separately by importance and are not mixed into access points;'
      + ' evidence must state the **actual data volume** (e.g. "exported 1,320,000 user records").',
    parameters: {
      engagement: { type: 'string' },
      code: { type: 'string', description: 'Score item code (or point_id / point_name, pick one); verify the actual code with redteam_score_list first' },
      point_id: { type: 'number' },
      point_name: { type: 'string' },
      points: { type: 'number', description: '[Required for multi-tier items] Which tier this hit is scored at (e.g. server host access: 10 for normal, 50 for admin; domain control: 50 at the first level, 20 at the second). If omitted, the item\'s primary-tier default applies.' },
      target: { type: 'string', description: 'Target asset: URL / ip:port / hostname (**include the port**; service/system rules are judged by it)' },
      asset_id: { type: 'number', description: 'Id of the target asset in the store' },
      port: { type: 'number', description: '[Recommended] Which port this hit lands on (rules are judged by "asset + port"; skip it when target already carries the port)' },
      vuln_id: { type: 'number', description: '[Recommended] Which vulnerability yielded the score (the report attaches the raw request from it)' },
      step_id: { type: 'number', description: 'Id of the corresponding attack chain step (optional)' },
      evidence: { type: 'string', required: true, description: '[Required] The result: what you got, e.g. "admin panel tomcat/Tomcat@2024 (browser login verified)", "database account root/xxx", "exported 1.32 million user records". For multi-tier items state the tier (e.g. "admin privilege").' },
      self_created: { type: 'boolean', description: '[Important] Was this account/access **registered or created by yourself**? If yes set true — it is only process history: no score, not in the report. When you obtained an account/access someone already had, do not set it (default false).' },
      note: { type: 'string' },
      recorded_by: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addScoreHit(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_score_point_save',
    description: 'Add or modify a score item (points/name/category/description/enabled). The user edits these in the UI too; agents use it only when necessary (e.g. when a scoreable item is missing from the rules). With an id it modifies, without one it adds.',
    parameters: {
      engagement: { type: 'string' },
      id: { type: 'number', description: 'Existing score item id (pass it when modifying)' },
      name: { type: 'string', required: true },
      code: { type: 'string', description: 'Short code (recommended when adding, makes recording hits easier)' },
      category: { type: 'string', description: 'Category, e.g. account access / server access / database / network breach / data / core objective' },
      points: { type: 'number', description: 'Point value' },
      description: { type: 'string', description: 'What qualifies for the score' },
      enabled: { type: 'boolean' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.saveScorePoint(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_assess',
    description: 'Run an "ease-of-pwn assessment" on an asset: which results are expected (account access/RCE/server access/database access/sensitive data/boundary breach), how high the priority is, and the reasoning. Call it once per asset when recon wraps up, so the commander can rank by cost-effectiveness.',
    parameters: {
      engagement: { type: 'string' },
      asset_id: { type: 'number' },
      ip: { type: 'string' },
      priority: { type: 'string', enum: ['high', 'medium', 'low'], description: 'high = likely to yield results / medium = average / low = hard to pwn or low value' },
      potential: { type: 'string', description: 'Expected result, e.g. "account access + RCE" "database access" "large amount of sensitive information"' },
      reason: { type: 'string', description: 'Reasoning: fingerprint/version matches an Nday, unauthenticated API, weak password, exposed database, WAF strength, etc.' },
      assessed_by: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.assessAsset(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  /* ================================================================== evidence / attack chain / report */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_http_evidence_add',
    description: 'Save one piece of HTTP evidence: the raw request and response. The report renders it as a raw message you can paste into Burp Suite / Yakit, so request must be the complete, replayable raw request (request line, Host and other headers, body when needed).',
    parameters: {
      engagement: { type: 'string' },
      vuln_id: { type: 'number', description: 'Linked vulnerability id (recommended)' },
      asset_id: { type: 'number' },
      label: { type: 'string', description: 'What this evidence is for, e.g. "authorization bypass reading the user list"' },
      method: { type: 'string', description: 'GET/POST/…' },
      url: { type: 'string' },
      status: { type: 'number', description: 'Response status code' },
      request: { type: 'string', required: true, description: 'Full raw request (pasteable into Burp as-is)' },
      response: { type: 'string', description: 'Full response or the key excerpt' },
      note: { type: 'string' },
      captured_by: { type: 'string', description: 'Capturing role' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addHttpEvidence(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_chain_add',
    description: 'Record one attack chain step. **"How did this step happen" in the report rests entirely on this record**: how the account and password were obtained, how the Behinder shell was uploaded, how the tunnel was set up — all of it must be spelled out here with `tool` (the actual command as executed) + `detail` (why you did it, where the lead came from) + `result` (the actual output/result). The attack chain page and the report display them ordered by seq.',
    parameters: {
      engagement: { type: 'string' },
      agent: AGENT_PARAM,
      stage: { type: 'string', required: true, enum: ['recon', 'vuln', 'exploit', 'access', 'pivot', 'data', 'other'], description: 'Action type (compatibility field): recon = recon | vuln = vulnerability discovery | exploit = exploitation | access = access obtained | pivot = internal network breach | data = sensitive data | other. **Stage attribution uses stage_code**: this field only backstops legacy data.' },
      title: { type: 'string', required: true, description: 'One line on what this step did, e.g. "uploaded a Behinder shell through the admin template upload point" "stood up a socks5 tunnel with suo5"' },
      detail: { type: 'string', description: 'Why you did it and where the lead came from, e.g. "login page leaks version Coremail XT 5.0 → matches CVE-2023-xxxx → admin template management allows upload"' },
      tool: { type: 'string', description: '[Key to reproducing the report] **The actual command as executed**, e.g. `nuclei -t CVE-2021-xxxx.yaml -u http://x`, `suo5-linux-amd64 -t http://x/shell.jsp -l 1080`, `sqlmap -u "http://x?id=1" --dump`. Without it this step cannot be reproduced in the report.' },
      result: { type: 'string', description: '[Key to reproducing the report] The actual result/output excerpt, e.g. `uid=0(root) gid=0(root)`, "returned 200 with 12,000 user records", "admin panel login as tomcat succeeded"' },
      asset_id: { type: 'number' },
      vuln_id: { type: 'number' },
      access_id: { type: 'number' },
      evidence_ref: { type: 'string', description: 'Evidence file/session reference, e.g. runs/session-vnc.md' },
      recorded_by: { type: 'string' },
      point_code: { type: 'string', description: '[Fill it when this step scored] Score item code (e.g. rce / webshell / boundary); the server then records one hit automatically and cross-links the step and the score. **evidence is required as well, otherwise nothing is scored** (the step is still stored as usual).' },
      stage_code: { type: 'string', enum: ['recon', 'internet', 'boundary', 'internal', 'target'], description: 'Combat stage it belongs to (only these 5 values are legal): recon (recon) | internet (internet asset access) | boundary (boundary breach · tunnel setup) | internal (internal network asset access) | target (target system access). Any other value (e.g. the external/foothold/tunnel/privilege an outside tool may use) is ignored, it falls back to stage, and the step lands in no stage.' },
      evidence: { type: 'string', description: 'Used with point_code: what this score obtained (target asset + account/privilege/data volume) — **nothing is scored without it**.' },
      self_created: { type: 'boolean', description: 'Used with point_code: was the account/access from this step **registered/self-built**? If yes, true (process history only, no score)' },
      target: { type: 'string', description: 'Used with point_code: the target asset' },
      seq: { type: 'number', description: 'Omit it to append to the end of the chain' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addChainStep(id, { ...args, engagement: undefined, agent: agentOf(args), recorded_by: args.recorded_by || args.agent })
      /* After the step is stored, remind about two things: whether the tool/result the report needs was written, and whether this step's score was recorded */
      const hints = []
      if (!args.tool) hints.push('This step has no `tool` (the actual command): "how it was done" will be blank in the report — consider adding a step with the command.')
      if (!args.result) hints.push('This step has no `result` (the actual output/result): reproduction will lack evidence of whether it worked.')
      if (result && result.score_hint) hints.push(result.score_hint)
      return JSON.stringify({ ok: true, engagement: id, ...result, hints: hints.length > 0 ? hints : undefined }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_chain',
    description: 'Read the full attack chain (in step order) for reporting and for checking whether the chain is closed (entry → access → internal network breach).',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      return JSON.stringify({ ok: true, engagement: id, items: store.listChain(id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_attack_file_add',
    description: 'Save an attack file that **actually worked** (script/POC/EXP/wordlist) into the target folder for reuse and handoff. Directory layout: attack-files/<IP|URL host|/24 block>/<filename>. evidence is required and must state the verified effect (e.g. "output uid=0", "unauthenticated request returns 200 with data") — **do not put scripts here that never worked or were only attempted**.',
    parameters: {
      engagement: { type: 'string' },
      target: { type: 'string', required: true, description: 'Target: IP, URL or /24 block (several ports of the same IP go into that IP\'s folder)' },
      name: { type: 'string', required: true, description: 'File name, e.g. cve-2021-22893.sh / vnc_brute.py' },
      kind: { type: 'string', enum: ['poc', 'exp', 'script', 'wordlist', 'other'], description: 'Kind: poc verification / exp exploitation / script / wordlist' },
      description: { type: 'string', description: 'What this file does (one line)' },
      evidence: { type: 'string', required: true, description: 'Proof it works: the actual output/echo/impact that worked, or the corresponding vulnerability/evidence id' },
      content: { type: 'string', description: 'File content (either this or path)' },
      path: { type: 'string', description: 'Path of an existing file (inside the current target directory only, relative or absolute; it may sit temporarily in incoming/), copied into the target folder (either this or content)' },
      asset_id: { type: 'number' },
      vuln_id: { type: 'number' },
      created_by: { type: 'string' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.addAttackFile(id, { ...args, engagement: undefined })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_attack_file_list',
    description: 'List the saved attack files (grouped by target folder). Check here before attacking a target, so you do not reinvent the wheel.',
    parameters: {
      engagement: { type: 'string' },
      target: { type: 'string', description: 'Only look at one target' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      if (args.target) return JSON.stringify({ ok: true, engagement: id, items: store.listAttackFiles(id, { target: args.target }) }, null, 2)
      return JSON.stringify({ ok: true, engagement: id, folders: store.attackFileTree(id) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_report_targets',
    description: '[Deprecated, use redteam_score_report] View the results report by target (one per IP / URL / /24 block): scored vulnerabilities (with raw requests pasteable into Burp/Yakit), access obtained, credentials, attack files, attack chain. Use it to report per target or to check what a target is still missing.',
    parameters: {
      engagement: { type: 'string' },
      target: { type: 'string', description: 'Only look at one target\'s report' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.reportTargets(id, {})
      const picked = args.target ? result.targets.filter((t) => t.key === args.target || t.label === args.target) : result.targets
      return JSON.stringify({
        ok: true, engagement: id, generated_at: result.generated_at, totals: result.totals,
        targets: picked.map((t) => ({ key: t.key, label: t.label, segment: t.segment, stats: t.stats })),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_attack_chain',
    description: 'Attack chain: five stages strung together by attack surface position — ① recon (internet side) → ② internet asset access → ③ boundary breach (tunnel setup) → ④ internal network asset access → ⑤ target access. Returns each stage\'s goal, **how many points were actually scored and the running total**, the assets involved, and the real tunnels of the boundary-breach stage. Look at it when starting work to know "which stage I am in and which stage to hit next", and give conclusions stage by stage when reporting.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const chain = store.scoreChain(id)
      return JSON.stringify({
        ok: true, engagement: id,
        totals: { points: chain.summary.points, totalPoints: chain.summary.totalPoints, hits: chain.summary.hits,
          /* Rows that scored nothing because of the per-service cap (same asset + port counts once): account-type / database access */
          serviceCappedHits: chain.summary.serviceCappedHits || 0 },
        stages: (chain.stages || []).map((st) => ({
          code: st.code, name: st.name, goal: st.goal,
          points: st.points, cumulative: st.cumulative, counted: st.counted, hits: st.hits,
          steps: st.steps, tools: st.tools,
          methods: (st.sections || []).map((x) => x.label + ': ' + (x.items || []).join(', ')),
          scored: st.items.map((x) => ({ point: x.point_name, points: x.points, counted: x.counted, target: x.target,
            service: x.service || null, capped: x.capped === true, capped_reason: x.capped_reason || null })),
          assets: (st.assets || []).map((a) => a.ip + (a.scope === 'internal' ? '(internal)' : '(external)') + ' contributed ' + a.points + ' points'),
          tunnels: (st.tunnels || []).map((t) => t.kind + ' ' + t.listen + ' [' + t.status + '] reach ' + (t.reach || '—')),
        })),
        hint: 'Score stages are derived automatically (core-system→target, boundary→boundary breach, everything else by the asset\'s internal/external attribution); when writing attack chain steps include stage_code (only recon/internet/boundary/internal/target are accepted) for the step count to land in the right stage — other values are ignored. Account access and database access are capped per "same asset + same port": the highest privilege obtained on one service fills it, and repeat hits on the same service are marked capped=true and score nothing.',
      }, null, 2)
    },
  })))


  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_score_report',
    description: 'Attack scoring chain reproduction report: includes only results that **scored** (unscored vulnerabilities stay out of the report), and each entry carries the raw request you can paste straight into Yakit Repeater whenever possible. Use this when a deliverable report is needed, not redteam_report.',
    parameters: {
      engagement: { type: 'string' },
      limit: { type: 'number', description: 'Max entries, default 500' },
      markdown: { type: 'boolean', description: 'true = return the full markdown (default true); false = return only the entry summary' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const r = store.scoreReport(id, { limit: args.limit })
      if (args.markdown === false) {
        return JSON.stringify({ ok: true, engagement: id, summary: r.summary,
          items: r.items.map((x) => ({ seq: x.seq, point: x.point_name, points: x.points, counted: x.counted,
            target: x.target, gained: x.gained, requests: x.requests.length, missing_evidence: x.missing_evidence })) }, null, 2)
      }
      return JSON.stringify({ ok: true, engagement: id, summary: r.summary, markdown: r.markdown }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_report',
    description: '[Deprecated, use redteam_score_report] Generate the results report (Markdown): it includes only **verified/exploited findings of medium severity or above** (each with a raw request pasteable into Burp/Yakit), the attack chain, access and credentials obtained, and remediation advice. The recon asset inventory, candidates/false positives, low and info-level "water" findings never appear in the report. To get a finding into the report: first set it to confirmed (verification passed) or exploited (exploitation succeeded) with redteam_vuln_update, then add the raw request with redteam_http_evidence_add.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = store.report(id)
      return JSON.stringify({ ok: true, engagement: id, generated_at: result.generated_at, stats: result.stats, markdown: result.markdown }, null, 2)
    },
  })))

  /* ── Evidence ledger and open unknowns (red team semantics of the REA Evidence idea) ───────────────
     claimed is always "the subagent says so", observed is "you verified it"; before reporting, check the unverified count. */

  function ledgerOf(engagementId) {
    if (typeof store.db !== 'function') throw new Error('red team asset store unavailable')
    return new EvidenceLedger(store.db(engagementId))
  }
  function unknownsOf(engagementId) {
    if (typeof store.db !== 'function') throw new Error('red team asset store unavailable')
    return new UnknownRegistry(store.db(engagementId))
  }

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_evidence_record',
    description: 'Record one piece of operational evidence. Core discipline: confidence must be honest — claimed (the subagent said so; never take it at face value) / observed (you verified it in person) / derived (reasoned from observed) / inferred (a guess, and it must be labeled as one). ev_id is derived from a content hash, so it changes with a single character and can be checked for tampering once stored. Related skill: evidence-discipline.',
    parameters: {
      engagement: { type: 'string' },
      operation: { type: 'string', required: true, description: 'Operation name, e.g. "nmap_scan", "webshell_established", "sql_injection_confirmed"' },
      parameters: { type: 'object', additionalProperties: true, description: 'Call arguments (JSON object, part of the hash)' },
      result: { type: 'object', additionalProperties: true, required: true, description: 'Normalized result (JSON object, part of the hash)' },
      confidence: { type: 'string', description: 'claimed | observed | derived | inferred; recorded as inferred when not specified' },
      authority: { type: 'string', description: 'tool-output | database-record | screenshot | request-replay | subagent-report | operator-input, default tool-output' },
      limitations: { type: 'array', items: { type: 'string' }, description: 'Limitations, e.g. ["only scanned the top 1000 ports"]' },
      supporting_ev_ids: { type: 'array', items: { type: 'string' }, description: 'Other ev_ids that support this evidence' },
      source_agent: { type: 'string', description: 'Who reported it (required for claimed or subagent-report)' },
      raw_ref: { type: 'string', description: 'Reference to the raw evidence, for later cross-checking' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = ledgerOf(id).record({
        operation: args.operation,
        parameters: args.parameters ?? {},
        result: args.result,
        confidence: args.confidence,
        authority: args.authority,
        limitations: args.limitations ?? [],
        supporting_ev_ids: args.supporting_ev_ids ?? [],
        source_agent: args.source_agent,
        raw_ref: args.raw_ref,
        recorded_by: agentOf(args),
        engagement_id: id,
      })
      return JSON.stringify({ ok: result.ok, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_evidence_verify',
    description: 'Check the given content against the ledger record\'s hash. matched only means the content is identical; claimed or inferred still needs independent verification.',
    parameters: {
      engagement: { type: 'string' },
      operation: { type: 'string', required: true },
      parameters: { type: 'object', additionalProperties: true },
      result: { type: 'object', additionalProperties: true, required: true },
      confidence: { type: 'string' },
      authority: { type: 'string' },
      limitations: { type: 'array', items: { type: 'string' } },
      supporting_ev_ids: { type: 'array', items: { type: 'string' } },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = ledgerOf(id).verify({
        operation: args.operation,
        parameters: args.parameters ?? {},
        result: args.result,
        confidence: args.confidence ?? 'inferred',
        authority: args.authority ?? 'tool-output',
        limitations: args.limitations ?? [],
        supporting_ev_ids: args.supporting_ev_ids ?? [],
      })
      return JSON.stringify({ ok: true, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_evidence_upgrade',
    description: 'Upgrade claimed / inferred to observed. verified_result (the output/data you verified yourself) is mandatory.',
    parameters: {
      engagement: { type: 'string' },
      claimed_ev_id: { type: 'string', required: true, description: 'Evidence ID to upgrade' },
      verified_result: { required: true, type: 'object', additionalProperties: true, description: 'The actual result after your own verification' },
      verified_by: { type: 'string', description: 'Who verified it, default coordinator' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = ledgerOf(id).upgrade({
        claimed_ev_id: args.claimed_ev_id,
        verified_result: args.verified_result,
        verified_by: args.verified_by ?? agentOf(args),
      })
      return JSON.stringify({ ok: result.ok, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_evidence_list',
    description: 'List evidence ledger entries, filterable by operation / confidence. Before reporting, make sure no claimed entry is left un-upgraded.',
    parameters: {
      engagement: { type: 'string' },
      operation: { type: 'string' },
      confidence: { type: 'string', description: 'claimed | observed | derived | inferred' },
      limit: { type: 'number' },
      offset: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const items = ledgerOf(id).list({
        operation: args.operation,
        confidence: args.confidence,
        engagement_id: id,
        limit: args.limit ?? 50,
        offset: args.offset ?? 0,
      })
      return JSON.stringify({ ok: true, engagement: id, items }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_unverified_count',
    description: 'How many claimed/inferred entries the current target still has without closed-loop verification. When it returns >0, the report must mention the unverified count.',
    parameters: { engagement: { type: 'string' } },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const count = ledgerOf(id).countUnresolvedClaims(id)
      return JSON.stringify({
        ok: true, engagement: id, unverified_count: count,
        hint: count > 0 ? `${count} claimed/inferred entries are still not closed-loop verified — do not say "already obtained" when reporting` : 'The ledger has no records awaiting verification',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_unknown_record',
    description: 'Record an operational question that is still unresolved. The same question+domain is de-duplicated.',
    parameters: {
      engagement: { type: 'string' },
      question: { type: 'string', required: true },
      severity: { type: 'string', description: 'low | medium | high | critical, default medium' },
      domain: { type: 'string', description: 'e.g. internal-recon / boundary-break / lateral-movement' },
      recommended_probe: { type: 'string', description: 'Suggested verification approach' },
      supporting_ev_ids: { type: 'array', items: { type: 'string' } },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = unknownsOf(id).record({
        question: args.question,
        severity: args.severity ?? 'medium',
        domain: args.domain ?? 'general',
        recommended_probe: args.recommended_probe,
        supporting_ev_ids: args.supporting_ev_ids ?? [],
        engagement_id: id,
        recorded_by: agentOf(args),
      })
      return JSON.stringify({ ok: result.ok, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_unknown_resolve',
    description: 'Mark an open question as resolved / contradicted / withdrawn.',
    parameters: {
      engagement: { type: 'string' },
      unk_id: { type: 'string', required: true },
      disposition: { type: 'string', required: true, description: 'resolved | contradicted | withdrawn' },
      resolution: { type: 'string', description: 'How it was resolved' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const result = unknownsOf(id).resolve(args.unk_id, args.disposition, args.resolution, agentOf(args))
      return JSON.stringify({ ok: result.ok, engagement: id, ...result }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_unknown_list',
    description: 'List the unresolved operational questions; look at the open ones before dispatching work.',
    parameters: {
      engagement: { type: 'string' },
      status: { type: 'string', description: 'open | investigating | blocked | contradicted | resolved | withdrawn' },
      severity: { type: 'string' },
      limit: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const items = unknownsOf(id).list({
        status: args.status ?? 'open',
        severity: args.severity,
        engagement_id: id,
        limit: args.limit ?? 50,
      })
      return JSON.stringify({ ok: true, engagement: id, items }, null, 2)
    },
  })))

  /* ── Knowledge base (POC/EXP): globally shared, reused across targets ───────────────────────────────
     Why a separate tool group: a general POC/EXP is a one-off investment and a long-lived asset. Before
     hitting an Nday/1day, search here first — it saves a whole round of "search the internet + hand-roll +
     debug"; a general POC/EXP that verified out must be written back, so later targets and agents can use it directly. */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_search',
    description: '[First step before hitting an Nday/1day] Check the two ready-made layers first: ① **the knowledge base** (general POC/EXP accumulated on this machine, shared across targets, ordered by "verified → reuse count") ② **the local nuclei template library** (tens of thousands of templates, hit directly by CVE/component name). On a hit, take it: read the full text of a knowledge base entry with redteam_poc_get, and use a template directly with `nuclei -t <relative path>`. **Do not search the internet again or hand-roll a duplicate**. If neither layer has it, then search the internet or write it yourself, and once it verifies out, write it back into the knowledge base with redteam_poc_add.',
    parameters: {
      q: { type: 'string', description: 'Keyword: component+version, vulnerability name, path fragment, a characteristic string from the body — all work' },
      cve: { type: 'string', description: 'CVE / CNVD id, e.g. CVE-2023-21839' },
      component: { type: 'string', description: 'Component/product name, e.g. Weblogic, Shiro, Weaver OA, Nacos' },
      kind: { type: 'string', description: 'poc | exp | script | template | payload' },
      category: { type: 'string', description: 'Filter by **category** (multiple values allowed, comma separated): rce | deserialization | file-upload | sqli | unauthorized | auth-bypass | weak-password | ssrf | xxe | path-traversal | info-leak | privesc | tunnel | other' },
      engagement: { type: 'string', description: 'Filter by **source target** (target id or name keyword): only experience "verified on a given organization"' },
      asset_target: { type: 'string', description: 'Filter by **discovery asset** (IP / domain / URL fragment)' },
      language: { type: 'string', description: 'python | go | java | bash | http | nuclei | js | php' },
      source: { type: 'string', description: 'web (internet) | self (hand-rolled) | manual (by hand) | nuclei-template' },
      verified: { type: 'boolean', description: 'true to see only those verified in a live test (prefer these)' },
      templateLimit: { type: 'number', description: 'Max local nuclei templates to return, default 20' },
      limit: { type: 'number', description: 'Knowledge base entry limit, default 200' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      const items = store.searchPocs(args)
      const stats = store.pocStats()
      const q = args.q || args.cve || args.component || ''
      /* templateStats() / nucleiTemplatesDir() both scan the template directory: **compute them once per call**.
         This little block used to call templateStats() three times in a row (walking a 13k-template directory each time). */
      const tplStats = store.templateStats()
      const tpl = (q || args.category)
        ? store.searchTemplates(q, Math.min(Number(args.templateLimit) || 20, 100), 0, args.category || '')
        : { dir: tplStats.dir || store.nucleiTemplatesDir() || null, total: tplStats.total, items: [], byCategory: tplStats.byCategory }
      const hit = items.length > 0 || (tpl.items || []).length > 0
      return JSON.stringify({
        ok: true,
        knowledge_base: {
          total: stats.total, verified: stats.verified, reused: stats.reused,
          /* Category overview: let the agent see "how much of each weapon category has been accumulated" and know which are missing */
          by_category: (stats.byCategory || []).filter((c) => c.n > 0).map((c) => c.name + ' ' + c.n + ' (verified ' + c.verified + ')'),
          by_engagement: (stats.byEngagement || []).slice(0, 10).map((e) => e.engagement + ' ' + e.n),
        },
        local_templates: {
          dir: tplStats.dir, total: tplStats.total, cve_templates: tplStats.cve, matched: (tpl.items || []).length,
          by_category: (tplStats.byCategory || []).filter((c) => c.n > 0).map((c) => c.name + ' ' + c.n),
        },
        count: items.length,
        hint: hit
          ? 'Ready-made hits: read a knowledge base entry in full with redteam_poc_get; for a nuclei template just run `nuclei -t <template relative path>`. After using one, record the reuse with redteam_poc_use.'
          : 'Neither the knowledge base nor the local template library has it: search the internet (web_search / GitHub / ExploitDB / vendor advisories) or write it yourself, and once it verifies out be sure to write it back with redteam_poc_add (including category + engagement + asset_target + verified_note).',
        templates: (tpl.items || []).map((t) => ({ path: t.path, name: t.name, severity: t.severity, tags: t.tags })),
        items: items.map((x) => ({
          id: x.id, code: x.code, title: x.title, kind: x.kind, category: x.category, cve: x.cve, component: x.component,
          versions: x.versions, language: x.language, source: x.source, source_url: x.source_url,
          verified: x.verified === 1, verified_note: x.verified_note, hit_count: x.hit_count,
          /* Provenance: which piece of experience, from which target, on which asset, created when */
          engagement: x.engagement_name || x.engagement_id || null, asset_target: x.asset_target || null,
          found_by_agent: x.found_by_agent || null, created_at: x.created_at,
          tags: x.tags, usage: x.usage, path: x.path, has_content: x.has_content === 1,
        })),
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_get',
    description: 'Fetch the **full content** of one knowledge base POC/EXP (body + usage + verification record + on-disk path); use it as is or adapt it into a target-specific script. When no id is given you can use code (the code field returned by redteam_poc_search).',
    parameters: {
      id: { type: 'number', description: 'Knowledge base entry id' },
      code: { type: 'string', description: 'Stable identifier of the knowledge base entry (the code in the search result)' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      const row = store.getPoc(args.id !== undefined ? args.id : args.code)
      if (row === undefined) return JSON.stringify({ ok: false, error: 'The knowledge base has no such entry (search it first with redteam_poc_search)' }, null, 2)
      return JSON.stringify({ ok: true, ...row }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_add',
    description: 'Put a **general, reusable** POC/EXP into the knowledge base (shared across targets). Anything taken from the internet, hand-rolled, or already debugged and verified goes here — include only what genuinely works, and state the source and the verification evidence. The criterion: what **still works on another target** belongs in the knowledge base; a script that is only valid for this one target goes through redteam_attack_file_add (the attack files page). The same name (same code) merges and refreshes, which you can use to publish a new version.\n\n**The three write-back pieces (without them the panel has no category and cannot trace the source)**: ① `category`; ② `engagement` + `asset_target` — on which target and which asset this knowledge was discovered and verified; ③ `verified` + `verified_note` verification evidence.',
    parameters: {
      title: { type: 'string', required: true, description: 'Title: component + vulnerability name/id, e.g. "Weblogic T3 deserialization CVE-2023-21839"' },
      kind: { type: 'string', description: 'poc (verification) | exp (exploitation) | script | template | payload' },
      category: { type: 'string', description: '[Category, recommended] rce remote command execution | deserialization | file-upload file upload getshell | sqli SQL injection | unauthorized unauthenticated access | auth-bypass authentication bypass / broken access control | weak-password | ssrf | xxe | path-traversal directory traversal / arbitrary file read | info-leak information disclosure | privesc privilege escalation / lateral movement | tunnel tunnel/proxy | other' },
      cve: { type: 'string', description: 'CVE / CNVD id' },
      component: { type: 'string', description: 'Component/product name (so it can be searched by component)' },
      versions: { type: 'string', description: 'Affected version range' },
      severity: { type: 'string', description: 'critical | high | medium | low' },
      language: { type: 'string', description: 'python | go | java | bash | http | nuclei | js | php' },
      source: { type: 'string', description: 'web (scraped off the internet) | self (hand-rolled) | manual (by hand) | nuclei-template' },
      source_url: { type: 'string', description: 'Source link (required for internet sources, so it can be reviewed)' },
      description: { type: 'string', description: 'What this POC does, the key mechanism, the preconditions' },
      usage: { type: 'string', description: 'Usage: a full command line example plus the parameters that must be replaced' },
      content: { type: 'string', description: 'Body: script/POC source, raw request packet, nuclei template, invocation steps' },
      path: { type: 'string', description: 'Alternatively give the path of an existing local file (relative to pocs/ or absolute) and the knowledge base reads the body from it' },
      filename: { type: 'string', description: 'File name to store the body under, default by language (poc.py / poc.sh / poc.yaml…)' },
      verified: { type: 'boolean', description: 'Whether it was verified in a live test (**set true only for something verified on a real target**)' },
      verified_note: { type: 'string', description: 'Verification evidence: which target, what output/result, whether authentication is needed' },
      engagement: { type: 'string', description: '[Source target] The target on which this knowledge was discovered/verified (target id or organization name)' },
      asset_target: { type: 'string', description: '[Discovery asset] The exact asset/target where it was verified, e.g. 10.1.2.3:8080 or http://oa.demo.com' },
      found_by_agent: { type: 'string', description: 'Role code that found it (recon / assess / vuln-scan / exploit / internal)' },
      tags: { type: 'string', description: 'Comma separated tags, e.g. "java,deserialization,rce"' },
      created_by: { type: 'string', description: 'Which role/agent contributed it' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      /* The engagement parameter name means "source target" in this tool, not "which target to act on",
         so it must not go through resolveEngagement; only complete the name, recording both id and name so the panel can categorize. */
      const payload = Object.assign({}, args)
      if (typeof args.engagement === 'string' && args.engagement.trim() !== '') {
        const wanted = args.engagement.trim()
        const hit = store.listEngagements().find((e) => e.id === wanted || String(e.name) === wanted || String(e.name).includes(wanted))
        payload.engagement_id = hit ? hit.id : wanted
        payload.engagement_name = hit ? hit.name : wanted
      }
      const r = store.savePoc(payload)
      const stats = store.pocStats()
      return JSON.stringify({
        ok: true, created: r.created, code: r.poc.code, path: r.path,
        category: r.poc.category, engagement: r.poc.engagement_name || r.poc.engagement_id || null,
        asset_target: r.poc.asset_target || null, created_at: r.poc.created_at,
        verified: r.poc.verified === 1,
        hint: 'Now in the knowledge base (category: ' + (r.poc.category || 'other') + ', created at: ' + r.poc.created_at + '),'
          + ' any target\'s agent can hit it directly with redteam_poc_search; the knowledge base holds ' + stats.total + ' entries.',
      }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_list',
    description: 'List the knowledge base POC/EXP entries (filterable by kind/source/component/verified; with no filter you get all). Use it to take stock of "which ready-made weapons we already hold" and avoid collecting duplicates.',
    parameters: {
      kind: { type: 'string' }, source: { type: 'string' }, component: { type: 'string' },
      verified: { type: 'boolean' }, limit: { type: 'number' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      const items = store.searchPocs(args)
      const stats = store.pocStats()
      return JSON.stringify({ ok: true, stats: { total: stats.total, verified: stats.verified, by_kind: stats.byKind, by_source: stats.bySource },
        count: items.length,
        items: items.map((x) => ({ id: x.id, code: x.code, title: x.title, kind: x.kind, cve: x.cve, component: x.component,
          language: x.language, source: x.source, verified: x.verified === 1, hit_count: x.hit_count, tags: x.tags })) }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_update',
    description: 'Update a knowledge base entry: add the verification verdict (verified + verified_note), fix the affected versions, add usage or body text, change tags. **Once something verifies on a real target, always come back and set verified to true with the evidence written out** — later agents prefer the verified ones.',
    parameters: {
      id: { type: 'number', description: 'Knowledge base entry id' },
      code: { type: 'string', description: 'Or identify the entry by code' },
      patch: {
        type: 'object', additionalProperties: true,
        description: '{ verified, verified_note, versions, usage, description, content, tags, severity, component, cve, source, source_url, language }',
      },
      verified: { type: 'boolean', description: 'Shorthand: pass verified directly' },
      verified_note: { type: 'string', description: 'Shorthand: pass the verification evidence directly' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      const patch = Object.assign({}, args.patch || {})
      if (args.verified !== undefined) patch.verified = args.verified
      if (args.verified_note !== undefined) patch.verified_note = args.verified_note
      const row = store.updatePoc(args.id !== undefined ? args.id : args.code, patch)
      return JSON.stringify({ ok: true, id: row.id, code: row.code, verified: row.verified === 1, verified_note: row.verified_note, updated_at: row.updated_at }, null, 2)
    },
  })))

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_poc_use',
    description: 'Record one reuse of a knowledge base POC/EXP (and on which target/asset). Entries with a high reuse count sort first, so later users pick battle-tested weapons.',
    parameters: {
      id: { type: 'number' },
      code: { type: 'string' },
      used_on: { type: 'string', description: 'Where it was used: target name / target IP / URL' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args) {
      const r = store.markPocUsed(args.id !== undefined ? args.id : args.code, args.used_on)
      return JSON.stringify(r, null, 2)
    },
  })))

  /* ================================================================== asset discovery timeline */

  ctx.tools.register(withStructuredErrors(defineTool({
    name: 'redteam_asset_timeline',
    description: 'Asset "discovery time" view: aggregates by day "how many assets were collected on which day" (internal vs external), and lists the most recently discovered assets. Use it to answer "when was this asset discovered", to check for gaps in recon, and to reconcile the current collection round.',
    parameters: {
      engagement: { type: 'string' },
      limit: { type: 'number', description: 'Number of recent assets, default 50' },
    },
    output: { schema: { type: 'string' }, render: (_args, value) => text(value) },
    async execute(args, exec) {
      const id = resolveEngagement(store, exec, args.engagement)
      const data = store.discoveryTimeline(id, { limit: args.limit })
      return JSON.stringify({
        ok: true, engagement: id,
        span: data.span,
        days: data.days,
        recent: data.recent.map((a) => ({
          id: a.id, ip: a.ip, scope: a.scope, state: a.state, name: a.primary_name,
          discovered_at: a.discovered_at, last_seen: a.last_seen, open_ports: a.open_ports, priority: a.priority,
        })),
        hint: 'Discovery time = the moment this asset **first entered this store**; repeat collection only refreshes last_seen.'
          + ' The report appendix and the asset mapping page both sort by it.',
      }, null, 2)
    },
  })))
}
