/**
 * Skill availability self-check (zero dependencies; the **single** judgment logic
 * shared by tools and the UI)
 *
 * Why it exists: a skill body mentions "a local path / an environment variable / a VPS
 * address", but **a skill being listable ≠ it being runnable**. A missing `FOFA_KEY`, a tool
 * that never landed in `$DSH_HOME/redteam/toolkit/`, a VPS still set to a placeholder — all of
 * that only surfaces once you actually start moving, and by then the operator is already inside
 * the range. So judgment is consolidated into one place:
 *   · agent side —— `redteam_preflight` runs once before work starts and asks the user for
 *     whatever is missing;
 *   · panel side —— the "Skill Library" tab marks each skill with an availability state.
 *
 * Every issue also carries its **fix** (`issues[].fix`, wording in `skill-fixes.js`): the panel
 * does not merely say "what is unavailable", it tells the user "how to fix it". `problems` is
 * kept as the plain-text view (compatible with older callers).
 *
 * Judgment dimensions (all objectively readable from the skill body):
 *   ① whether the body can be loaded —— only "the body is unreadable *and* the file really is
 *      not on this machine" marks the whole skill unavailable. Body in hand (the host supplied
 *      `content`) means the model can load this skill; a recorded path that does not exist is
 *      then only a trace of an **old install / another machine** (skill paths are absolute, so
 *      they necessarily point nowhere after moving machines) and must not be reported as
 *      unavailable;
 *   ② environment variables (`os.environ["X"]` / `process.env.X`; `os.environ.get("X", "…")`
 *      with a default does not count);
 *   ③ local paths referenced in the body (absolute paths under toolkit / bin / local,
 *      `$DSH_HOME`, `~/`);
 *   ④ external infrastructure placeholders (e.g. `<YOUR_VPS_IP>` left unfilled).
 * ②③④ are only recorded as gaps. When the body documents a fallback, the skill can still be
 * loaded with the tool or key missing.
 *
 * Not judged: semantic correctness, permissions, target reachability — those only surface once
 * you really run it.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { fixesForIssue } from './skill-fixes.js'

/** Resolves $DSH_HOME / ${DSH_HOME} / ~ (skill bodies use all of these spellings). */
export function expandSkillPath(p, env = process.env) {
  const dshHome = env.DSH_HOME || resolve(homedir(), '.dsh')
  let out = String(p).trim()
  out = out.replace(/\$\{DSH_HOME\}/g, dshHome).replace(/\$DSH_HOME/g, dshHome)
  if (out.startsWith('~/')) out = resolve(homedir(), out.slice(2))
  return out
}

/**
 * The two possible sources of `$DSH_HOME` on this machine.
 *
 * The plugin process resolves it as `process.env.DSH_HOME || homedir()/.dsh`; the host side's
 * `dshHomePath()` uses its own home. On machines that changed disks, changed profile, or have an
 * empty `HOME` the two diverge, and trusting one side alone marks skill copies and toolkit paths
 * all as "missing" (the main reason skills show up unavailable on someone else's machine).
 */
export function dshHomeCandidates(env = process.env) {
  const out = []
  const push = (p) => { if (p && !out.includes(p)) out.push(p) }
  push(env.DSH_HOME)
  push(resolve(homedir(), '.dsh'))
  return out
}

/** A local path from the body counts as present if it exists under **any** candidate home (trusting only the env one falsely reports a whole toolkit as missing). */
export function existsUnderAnyHome(raw, env = process.env) {
  for (const home of dshHomeCandidates(env)) {
    if (existsSync(expandSkillPath(raw, { ...env, DSH_HOME: home }))) return true
  }
  return false
}

/** Extracts the names of environment variables the skill body requires but that are unset. */
export function requiredEnvOf(content) {
  const names = new Set()
  const body = String(content || '')
  /* Node side: process.env.X (no such thing as a default here) */
  for (const m of body.matchAll(/process\.env\.([A-Z][A-Z0-9_]{2,})/g)) names.add(m[1])
  /* Python side: os.environ["X"] is required; os.environ.get("X", "default") has a fallback, so it does not count as required */
  for (const m of body.matchAll(/os\.environ(?:\.get)?[\[(]\s*["']([A-Z][A-Z0-9_]{2,})["']\s*(,)?/g)) {
    if (m[2] === undefined) names.add(m[1])
  }
  /* shell side: ${X:?required} is explicitly required; a bare $X is not judged (skill bodies are full of placeholders like $TARGET) */
  for (const m of body.matchAll(/\$\{([A-Z][A-Z0-9_]{2,}):\?/g)) names.add(m[1])
  return Array.from(names)
}

/** A documentation file is not a tool. Filenames belonging to another OS or another CPU must not mark the current system unavailable either. */
export function pathCountsOnThisHost(raw, platform = process.platform, arch = process.arch) {
  const base = String(raw).replace(/\\/g, '/').split('/').pop() || ''
  if (/\.(md|txt|json|ya?ml|csv)$/i.test(base)) return false
  const token = (name) => new RegExp('(?:^|[._-])(?:' + name + ')(?:[._-]|$)', 'i').test(base)
  if (platform === 'win32' && /\.(sh|bash)$/i.test(base)) return false
  if (platform === 'win32' && /\/\.local\/|\/\.kimi-webbridge\//.test(String(raw).replace(/\\/g, '/'))) return false
  const isWinName = /\.exe$/i.test(base) || token('windows|win32|win64')
  const isDarwin = token('darwin|macos')
  const isLinux = token('linux')
  const isArm = token('arm64|aarch64')
  const isAmd = token('amd64|x64|x86_64')
  if (platform === 'win32' && (isLinux || isDarwin)) return false
  if (platform === 'darwin' && (isWinName || isLinux)) return false
  if (platform !== 'win32' && platform !== 'darwin' && (isWinName || isDarwin)) return false
  if (isArm && arch !== 'arm64') return false
  if (isAmd && arch !== 'x64') return false
  return true
}

/** Local paths referenced by the body whose existence can be judged (absolute paths under toolkit / bin / local). */
export function referencedPathsOf(content) {
  const out = new Set()
  // i18n: escaped host-language matcher (behavior unchanged)
  for (const m of String(content || '').matchAll(/(?:~|\$DSH_HOME|\/home\/[^\s"'`,)]+?)\/[\w./\u4e00-\u9fa5-]+/g)) {
    // i18n: escaped host-language matcher (behavior unchanged) — strips trailing full-width punctuation
    const raw = m[0].replace(/[\uff0c\u3002\uff1b\u3001\uff1a)\uff09\]]+$/, '')
    if (!/\/(toolkit|bin|local)\//.test(raw)) continue
    if (/[<>{}*|]/.test(raw)) continue
    if (!pathCountsOnThisHost(raw)) continue
    out.add(raw)
  }
  return Array.from(out)
}

/** When the host skill service cannot list them, fall back to this package's skills/redteam and $DSH_HOME/redteam/skills. */
export function bundledSkillSummaries() {
  const here = dirname(fileURLToPath(import.meta.url))
  /* Scan both candidate homes: the host lists skills through its own dshHomePath home, and
     scanning only the env one leaves "installed but not listable" on machines where they diverge. */
  const dirs = [join(here, '..', '..', 'skills', 'redteam')]
  for (const home of dshHomeCandidates()) {
    const dir = join(home, 'redteam', 'skills')
    if (!dirs.includes(dir)) dirs.push(dir)
  }
  const seen = new Set()
  const out = []
  for (const dir of dirs) {
    let names
    try { names = readdirSync(dir) } catch { continue }
    for (const file of names) {
      if (!file.endsWith('.md')) continue
      const name = file.slice(0, -3)
      if (seen.has(name)) continue
      const filePath = join(dir, file)
      let content = ''
      try { content = readFileSync(filePath, 'utf8') } catch { content = '' }
      if (!content.trim()) continue
      seen.add(name)
      const title = (content.match(/^#\s+(.+)$/m) || [])[1] || name
      out.push({
        name,
        description: String(title).trim(),
        content,
        path: filePath,
        library: 'redteam',
        resourceBase: { kind: 'directory', path: dir },
      })
    }
  }
  return out
}

/** Official skills live in `$DSH_HOME/skills`. Red team skills live in this package's `skills/redteam` or `$DSH_HOME/redteam/skills`. */
export function skillLibraryOf(summary) {
  if (!summary || typeof summary !== 'object') return ''
  if (summary.library === 'official' || summary.library === 'redteam') return summary.library
  const n = [summary.path, summary.dir, summary.root, summary.resourceBase && summary.resourceBase.path]
    .filter((item) => typeof item === 'string')
    .join('\n')
    .replace(/\\/g, '/')
  if (/\/skills\/redteam(\/|$)/.test(n) || /\/redteam\/skills(\/|$)/.test(n)) return 'redteam'
  if (/\/skills(\/|$)/.test(n)) return 'official'
  return ''
}

/** Official user skills. Red team tool paths are not used to judge whether they are available. */
export function officialSkillSummaries() {
  const home = process.env.DSH_HOME || join(homedir(), '.dsh')
  const dir = join(home, 'skills')
  let entries
  try { entries = readdirSync(dir, { withFileTypes: true }) } catch { return [] }
  const out = []
  const seen = new Set()
  for (const entry of entries) {
    if (!entry || entry.name === '.system' || entry.name.startsWith('.')) continue
    let filePath = ''
    let name = ''
    if (entry.isDirectory()) {
      filePath = join(dir, entry.name, 'SKILL.md')
      name = entry.name
    } else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'SKILL.md') {
      filePath = join(dir, entry.name)
      name = entry.name.slice(0, -3)
    } else {
      continue
    }
    if (seen.has(name) || !existsSync(filePath)) continue
    let content = ''
    try { content = readFileSync(filePath, 'utf8') } catch { continue }
    if (!content.trim()) continue
    seen.add(name)
    const title = (content.match(/^description:\s*(.+)$/m) || content.match(/^#\s+(.+)$/m) || [])[1] || name
    out.push({
      name,
      description: String(title).trim().replace(/^['"]|['"]$/g, ''),
      content,
      path: filePath,
      library: 'official',
      resourceBase: { kind: 'directory', path: dir },
    })
  }
  return out
}

/** A red team self-check uses red team skills only. Official skills take no part in path judgment even when they appear in the host list. */
export function redteamSummariesForCheck(summaries, bundled, scoped) {
  const base = Array.isArray(bundled) ? bundled : []
  const names = new Set(base.map((item) => item && item.name).filter(Boolean))
  const picked = []
  const seen = new Set()
  for (const summary of Array.isArray(summaries) ? summaries : []) {
    if (!summary || !summary.name || seen.has(summary.name)) continue
    const library = skillLibraryOf(summary)
    if (library === 'official') continue
    if (library === 'redteam' || scoped === true || names.has(summary.name)) {
      seen.add(summary.name)
      picked.push(summary)
    }
  }
  for (const item of base) {
    if (!item || !item.name || seen.has(item.name)) continue
    seen.add(item.name)
    picked.push(item)
  }
  return picked
}

/** Reads the body of the same-named skill from one skill root (returns null when unreadable). */
export function readSkillFromRoot(root, name) {
  if (typeof root !== 'string' || root === '') return null
  for (const dir of [root, resolve(root, String(name || ''))]) {
    for (const file of [resolve(dir, String(name || '') + '.md'), resolve(dir, 'SKILL.md')]) {
      try { if (existsSync(file)) return { path: file, content: readFileSync(file, 'utf8') } } catch { /* try the next one */ }
    }
  }
  return null
}

/** Calls the fix-text generator; any exception degrades to an empty string (availability judgment must not die because a message failed). */
function safeFix(issue) {
  try { return String(fixesForIssue(issue) || '') } catch { return '' }
}

/**
 * Checks the availability of one skill.
 *
 * @param skill - `{ name, description?, content?, path?, root? }` (content is the skill body, root is the skill root it came from).
 * @param options - `{ env?: NodeJS.ProcessEnv, sameNameIn?: string[] }`.
 *   `sameNameIn` holds the **other roots that also register a skill of this name**: same-named
 *   skills are picked by root order, and the later copy gets "covered up". It is the fallback
 *   detector for "what actually loaded is the bundled placeholder version, while your own
 *   configured version sits behind it".
 * @returns `{ name, status: 'available'|'broken'|'unknown', issues, problems, needs_user, checked, shadowed_by? }`
 *   `issues` is a list of `{ kind, detail, fix }` (`kind` ∈ file-missing / content-missing /
 *   env-missing / path-missing / placeholder / shadowed); `problems` is its detail-text view.
 *   A missing path, a missing key or an unfilled placeholder stays in issues and never turns
 *   status into broken.
 *   status='unknown' means "the body cannot be read, so it cannot be judged" (e.g. a remote
 *   skill with metadata only whose body failed to load).
 */
export function checkSkill(skill, options = {}) {
  const env = options.env || process.env
  const name = skill && skill.name ? String(skill.name) : '(unnamed)'
  const content = skill && typeof skill.content === 'string' ? skill.content : ''
  const file = skill && typeof skill.path === 'string' ? skill.path : null
  const root = skill && typeof skill.root === 'string' ? skill.root : null
  const issues = []
  const needsUser = []
  /** Records one issue: detail is the user-facing "why it is unavailable", fix is "how to fix it" (see skill-fixes.js). */
  const addIssue = (kind, detail, extra) => {
    const payload = Object.assign({ kind, skill: name }, extra || {})
    let fix = ''
    try { fix = String(fixesForIssue(payload) || '') } catch { fix = '' }
    issues.push(Object.assign({ kind, detail, fix }, extra || {}))
  }

  if (content.trim() === '') {
    /* The body is unreadable; split two ways: the file should have been on this machine but is
       gone (genuinely unloadable → broken), everything else (metadata only / remote skill source
       / host supplied no body → cannot judge → unknown). */
    const gone = file !== null && !existsSync(file)
    const detail = gone
      ? 'The skill file does not exist on this machine, and the body cannot be read either: ' + file
      : 'The skill body cannot be read (metadata only): availability cannot be judged; load it once with the `skill` tool when you need it'
    const kind = gone ? 'file-missing' : 'content-missing'
    return {
      name,
      status: gone ? 'broken' : 'unknown',
      issues: [{ kind, detail, fix: safeFix({ kind, skill: name, file: file || undefined }) }],
      problems: [detail],
      needs_user: [],
      checked: { file, env: [], paths: [] },
    }
  }
  /* Body in hand = the skill is loadable. Paths here are only a hint: they are absolute paths
     resolved on some machine earlier, and necessarily point nowhere after a machine change —
     record a non-blocking file-stale instead of marking the whole skill unavailable. */
  if (file !== null && !existsSync(file)) {
    addIssue('file-stale', 'The file path recorded for this skill does not exist on this machine (the body still loads): ' + file, { file })
  }

  const envNames = requiredEnvOf(content)
  const missingEnv = envNames.filter((n) => !env[n])
  for (const n of missingEnv) {
    addIssue('env-missing', 'Missing environment variable ' + n, { env: n })
  }

  const paths = referencedPathsOf(content)
  const missingPaths = paths.filter((p) => !existsUnderAnyHome(p, env))
  if (missingPaths.length > 0) {
    addIssue('path-missing', 'Referenced local path does not exist: ' + missingPaths.slice(0, 6).join(', ')
      + (missingPaths.length > 6 ? ' and ' + missingPaths.length + ' in total' : ''), { paths: missingPaths })
  }

  /* External infrastructure placeholders: a `<YOUR_VPS_IP>` in the skill means it is not
     configured yet. But **an already configured deployment must not be misreported**: as long as
     REDTEAM_VPS_HOST has a value, placeholders in the skill body are only documentation style
     (the real commands substitute the configured value), so they are no longer a gap.
     The order must be "check the configuration first, then the placeholders", otherwise these
     skills would show a permanent broken on a machine with a configured VPS (template
     placeholders mixed together with real configuration). */
  const vpsConfigured = typeof env.REDTEAM_VPS_HOST === 'string' && env.REDTEAM_VPS_HOST.trim() !== ''
  const placeholders = []
  if (!vpsConfigured) {
    // Both the localized placeholders and the legacy Chinese ones count as unfilled.
    // i18n: escaped host-language matcher (behavior unchanged)
    const ipMarks = ['<YOUR_VPS_IP>', '<VPS_IP>', '<\u4f60\u7684VPS_IP>']
    // i18n: escaped host-language matcher (behavior unchanged)
    const hostMarks = ['<YOUR_VPS_HOSTNAME>', '<VPS_HOSTNAME>', '<\u4f60\u7684VPS_\u4e3b\u673a\u540d>', '<VPS \u4e3b\u673a\u540d>']
    if (ipMarks.some((mark) => content.includes(mark))) placeholders.push('VPS address')
    if (hostMarks.some((mark) => content.includes(mark))) placeholders.push('VPS hostname')
  }
  for (const p of placeholders) {
    addIssue('placeholder', p + ' is still a placeholder (the skill body carries a placeholder, so this machine / this environment is not configured yet)', { placeholder: p })
    needsUser.push(p)
  }
  for (const n of missingEnv) needsUser.push('environment variable ' + n)

  /* Fallback: a same-named skill in another root has a version with "fewer problems" (usually the
     one the user configured, covered up by the bundled placeholder version that sorts first).
     Say so honestly instead of letting the user believe the environment is unconfigured. */
  let shadowed = null
  for (const other of Array.isArray(options.sameNameIn) ? options.sameNameIn : []) {
    if (other === root) continue
    const alt = readSkillFromRoot(other, name)
    if (alt === null || alt.content === content) continue
    const verdict = checkSkill({ name, content: alt.content, path: alt.path }, { env })
    if (verdict.status === 'available' || verdict.problems.length < issues.length) {
      shadowed = { root: other, path: alt.path, status: verdict.status }
      addIssue('shadowed', '`' + other + '` also holds a skill of this name (' + verdict.status + '), '
        + 'but root order loads this copy right now (the unavailable reasons above come from it)', { other_root: other })
      break
    }
  }

  /* Reaching here means the body was read → available. A missing tool / key / placeholder / path
     from another machine is only recorded as a gap. */
  return {
    name,
    status: 'available',
    issues,
    problems: issues.map((x) => x.detail),
    needs_user: Array.from(new Set(needsUser)),
    ...(shadowed === null ? {} : { shadowed_by: shadowed.root, shadowed_path: shadowed.path }),
    checked: { file, env: envNames, missing_env: missingEnv, paths, missing_paths: missingPaths },
  }
}

/** Sums up the state of a batch of skills (used by the panel's top tags and the preflight return value). */
export function summarizeSkills(results) {
  const out = { total: results.length, available: 0, broken: 0, unknown: 0 }
  for (const r of results) out[r.status] = (out[r.status] || 0) + 1
  return out
}
