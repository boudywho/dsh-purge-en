import { DatabaseSync } from 'node:sqlite'
/* Scoring/verdict rules have exactly one implementation in score-rules.js; this file keeps only the DDL and migrations.
   parseTargetPort, used by migrate(), comes from there too — no local copy is kept. */
import { parseTargetPort } from './score-rules.js'

/**
 * Fact store schema and incremental migrations (zero dependencies).
 *
 * Extracted from core.js: **the DDL and migrations are the single definition of the "data shape"**.
 * Keeping them apart from "how this data is used" (the RedteamStore methods) means you can read the
 * schema without paging through 500 lines of scoring logic, and changing a table never touches
 * business code by accident.
 *
 * Both migrations follow the same discipline: **check PRAGMA, then ADD COLUMN** — repeatable, and an
 * old store never needs rebuilding. When the table structure cannot be read, treat it as "the column
 * is absent" (return false) and let ensure() try the ALTER; the other way round — assuming "the column
 * already exists" — silently skips the migration and drifts the failure point from "migration failed"
 * to the remote SQL call.
 */

/* ------------------------------------------------------------------ FTS5 capability probe */

/**
 * Does this machine's `node:sqlite` ship FTS5?
 *
 * **Must be probed**: FTS5 is a compile-time option and Node builds disagree — Node 22.14's
 * `node:sqlite` does not have it (`no such module: fts5`), 22.23 does. So it cannot be assumed:
 * when CI and the local Node version differ, the whole DDL fails to build.
 * Semantics: fall back to LIKE search only when FTS5 is absent — machines that ship FTS5 behave
 * exactly as before.
 *
 * `REDTEAM_NO_FTS5=1` forces the degraded path: once CI moves to a Node build with FTS5, the
 * fallback branch never runs again, so a switch that can trigger it on demand has to stay
 * (see test/fts-fallback.test.mjs).
 */
export const HAS_FTS5 = (() => {
  if (process.env.REDTEAM_NO_FTS5 === '1') return false
  try {
    const probe = new DatabaseSync(':memory:')
    try {
      probe.exec('CREATE VIRTUAL TABLE __fts5_probe USING fts5(x)')
      return true
    } finally {
      probe.close()
    }
  } catch {
    return false
  }
})()

/* ------------------------------------------------------------------ FTS virtual table DDL */

/**
 * Two full-text search virtual tables. **Exported separately** because they depend on FTS5:
 * on a build without it, creating them throws `no such module: fts5` and takes the whole DDL
 * down with it. Callers decide from `HAS_FTS5` whether to append them to the DDL (see db() / kb()
 * in core.js).
 */
export const ASSET_FTS_DDL = `
CREATE VIRTUAL TABLE IF NOT EXISTS asset_fts USING fts5(
  asset_id UNINDEXED, ip, names, banners, titles, fingerprints
);
`

export const POC_FTS_DDL = `
CREATE VIRTUAL TABLE IF NOT EXISTS poc_fts USING fts5(
  poc_id UNINDEXED, title, cve, component, versions, tags, description, content
);
`

/* ------------------------------------------------------------------ target store schema */

export const DDL = `
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
PRAGMA busy_timeout = 5000;

CREATE TABLE IF NOT EXISTS scan_run (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  agent_session_id TEXT, tool TEXT, argv TEXT,
  started_at TEXT, finished_at TEXT, status TEXT DEFAULT 'running'
);

CREATE TABLE IF NOT EXISTS segment (
  cidr TEXT PRIMARY KEY, ip_start TEXT, ip_end TEXT,
  org TEXT, asn TEXT, country TEXT, city TEXT,
  source TEXT, first_seen TEXT, last_seen TEXT
);

CREATE TABLE IF NOT EXISTS asset (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  segment_cidr TEXT NOT NULL, ip TEXT NOT NULL, ip_int INTEGER,
  state TEXT DEFAULT 'unknown', primary_name TEXT, confidence REAL,
  first_seen TEXT, last_seen TEXT, discovered_at TEXT,
  test_status TEXT DEFAULT 'untested', test_notes TEXT, test_surface TEXT,
  test_updated_at TEXT, test_updated_by TEXT, blocked_count INTEGER DEFAULT 0,
  priority TEXT, potential TEXT, assess_reason TEXT, assessed_at TEXT, assessed_by TEXT,
  UNIQUE(segment_cidr, ip)
);

CREATE TABLE IF NOT EXISTS asset_name (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL, name TEXT NOT NULL, kind TEXT,
  provenance TEXT, tool TEXT, first_seen TEXT, last_seen TEXT,
  UNIQUE(asset_id, name, kind)
);

CREATE TABLE IF NOT EXISTS port (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL, proto TEXT DEFAULT 'tcp', port INTEGER NOT NULL,
  state TEXT DEFAULT 'open', provenance TEXT, tool TEXT, banner TEXT,
  url TEXT, title TEXT,
  first_seen TEXT, last_seen TEXT,
  UNIQUE(asset_id, proto, port)
);

CREATE TABLE IF NOT EXISTS service (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  port_id INTEGER NOT NULL, name TEXT, product TEXT, version TEXT, cpe TEXT,
  provenance TEXT, tool TEXT, first_seen TEXT, last_seen TEXT
);

CREATE TABLE IF NOT EXISTS fingerprint (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER NOT NULL, port_id INTEGER,
  category TEXT, vendor TEXT, product TEXT, version TEXT,
  evidence TEXT, confidence REAL, provenance TEXT, tool TEXT,
  first_seen TEXT, last_seen TEXT
);

CREATE TABLE IF NOT EXISTS observation (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_kind TEXT NOT NULL, entity_id INTEGER NOT NULL,
  attr TEXT, value TEXT, provenance TEXT, tool TEXT,
  scan_run_id INTEGER, collected_at TEXT, raw_ref TEXT
);

CREATE TABLE IF NOT EXISTS edge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  src_kind TEXT NOT NULL, src_id TEXT NOT NULL,
  dst_kind TEXT NOT NULL, dst_id TEXT NOT NULL,
  relation TEXT NOT NULL, confidence REAL, scan_run_id INTEGER,
  first_seen TEXT, last_seen TEXT,
  UNIQUE(src_kind, src_id, dst_kind, dst_id, relation)
);

CREATE TABLE IF NOT EXISTS tag (
  entity_kind TEXT NOT NULL, entity_id INTEGER NOT NULL, tag TEXT NOT NULL,
  note TEXT, created_by TEXT, created_at TEXT,
  PRIMARY KEY (entity_kind, entity_id, tag)
);

CREATE TABLE IF NOT EXISTS vuln (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER, port_id INTEGER, cve TEXT, title TEXT, severity TEXT,
  source TEXT, confidence REAL, status TEXT, evidence TEXT, target TEXT,
  found_by_agent TEXT, found_at TEXT, gained TEXT, agent TEXT
);

/* Score items: from the offensive scoring rules; users can edit them (points, enabled, category) */
CREATE TABLE IF NOT EXISTS score_point (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE,
  name TEXT NOT NULL,
  category TEXT,
  points INTEGER DEFAULT 0,
  max_hits INTEGER DEFAULT 1,
  description TEXT,
  enabled INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT, updated_at TEXT,
  /* ── verdict fields added by the "Intrusion & Boundary-Breach Scoring Rules" (v0.11.0) ────────
     rule: rule number (RULE 1…25); **score items sharing a rule share that rule's score cap**
     tier: the tier inside a rule (normal privilege / administrator privilege / bonus points…); the
           panel and reports group by it
     cap: cumulative score cap for that rule (0 = no cap)
     dedup_scope: scoring granularity — service (same asset + same port counts only the highest hit)
                  / system (same system counts its highest privilege once) / target (the whole target
                  counts once) / none (accumulate per machine, card or node)
     legacy: 1 = legacy score item (kept but disabled after migration; historical reference only, not
             scored under the new scheme) */
  /* src: the original row number in "Intrusion & Boundary-Breach Scoring Rules (merged edition)" (a
     merged row carries the first original number); used only to reconcile against the original table */
  src INTEGER,
  rule INTEGER,
  tier TEXT,
  cap INTEGER DEFAULT 0,
  dedup_scope TEXT DEFAULT 'service',
  legacy INTEGER DEFAULT 0,
  /* builtin: 1 = built-in score item shipped with the scoring rules (points/cap/granularity are locked
      by the rules, users can only toggle enabled/disabled); 0 = user-created item (freely editable, and
      never wiped by the seeding logic).
      The built-in verdict **must** read this flag, never a list of codes: once a user-created score item
      is judged to be legacy residue, it is deleted together with its hits the next time the score panel
      is read, while the write side still reports success. */
  builtin INTEGER DEFAULT 0
);

/* Score records: a score item was captured on a target */
/* Attack stages: the five stages of the full-chain attack path graph (content is editable) */
CREATE TABLE IF NOT EXISTS stage (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT,
  color TEXT,
  goal TEXT,
  sections TEXT,
  tools TEXT,
  transition TEXT,
  sort_order INTEGER DEFAULT 0,
  updated_at TEXT
);

CREATE TABLE IF NOT EXISTS score_hit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  point_id INTEGER NOT NULL,
  asset_id INTEGER, vuln_id INTEGER, step_id INTEGER, target TEXT,
  evidence TEXT, note TEXT,
  self_created INTEGER DEFAULT 0,
  port INTEGER,
  recorded_by TEXT, recorded_at TEXT,
  /* Actual points for this hit (NULL = use the score item's default points).
     The merged edition folds several tiers of one item into a single row (e.g. server host privilege
     "normal 10 / administrator 50", domain control "first-level 50 / second-level 20"), so **the tier
     difference can only live on each individual hit** — otherwise "highest privilege counts once"
     cannot be expressed. */
  points INTEGER,
  /* multiplier: G5 data-scale doubling (×2) / G6 IPv6 results ×3. **Applied to the privilege score**,
     multiplied into points before the cap applies. It is stored so the panel and reports can explain
     "why this row is 200 points" instead of letting readers think the score was miscalculated. */
  multiplier REAL DEFAULT 1
);

/* Credentials: secret_value holds the plaintext password/key (the panel shows it directly so it can be
   reused at any time), secret_ref points at an evidence file under runs/.
   Note: this store is local-only — never commit the store file or its exports to any repository. */
CREATE TABLE IF NOT EXISTS credential (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER, host TEXT, username TEXT, secret_type TEXT,
  secret_value TEXT, secret_ref TEXT,
  privilege TEXT, source TEXT, tool TEXT, note TEXT,
  found_by_agent TEXT, found_at TEXT, agent TEXT,
  UNIQUE(host, username, secret_type)
);

/* Access sessions: one controllable access obtained after landing an entry point (the start of lateral movement) */
CREATE TABLE IF NOT EXISTS access_session (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER, host TEXT, username TEXT, method TEXT, privilege TEXT,
  session_ref TEXT, note TEXT, found_by_agent TEXT, obtained_at TEXT
);

/* WebShell: an entry point that is already live. Agents can reuse it at any time, so nobody ends up "forgetting the webshell they planted" */
CREATE TABLE IF NOT EXISTS webshell (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER, url TEXT NOT NULL, shell_type TEXT, pass_key TEXT,
  secret_ref TEXT, privilege TEXT,
  status TEXT DEFAULT 'unknown', last_check TEXT, check_note TEXT, latency_ms INTEGER,
  note TEXT, found_by_agent TEXT, created_at TEXT, updated_at TEXT, agent TEXT,
  UNIQUE(url, pass_key)
);

/* Internal tunnels: suo5 / socks5 / ssh -R / frp and friends. Records the entry, the listen address and the reachable segments */
CREATE TABLE IF NOT EXISTS tunnel (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  asset_id INTEGER, webshell_id INTEGER, kind TEXT, listen TEXT,
  entry TEXT, reach TEXT,
  entry_kind TEXT,
  status TEXT DEFAULT 'unknown', last_check TEXT, check_note TEXT, latency_ms INTEGER,
  pid TEXT, command TEXT, note TEXT, found_by_agent TEXT, created_at TEXT, updated_at TEXT, agent TEXT
);

/* HTTP evidence: raw request/response, ready to paste into Burp Suite / Yakit for reproduction */
CREATE TABLE IF NOT EXISTS http_evidence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  vuln_id INTEGER, asset_id INTEGER, label TEXT,
  method TEXT, url TEXT, status INTEGER,
  request TEXT, response TEXT, note TEXT,
  captured_by TEXT, captured_at TEXT
);

/* Attack files: scripts/POCs/exploits that actually worked against a target (only verified ones are recorded) */
CREATE TABLE IF NOT EXISTS attack_file (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target TEXT NOT NULL, target_kind TEXT, name TEXT NOT NULL, kind TEXT,
  path TEXT NOT NULL, description TEXT, evidence TEXT,
  asset_id INTEGER, vuln_id INTEGER, created_by TEXT, created_at TEXT,
  UNIQUE(target, name)
);

/* Attack-chain steps: chain nodes recorded by a human or an agent, used by the attack-chain page and reports.
   The tool/agent/result columns are the proof of "how this step was done": a report explains where the
   account and password came from and how the tunnel was built from the tool and command text on the step. */
CREATE TABLE IF NOT EXISTS attack_step (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  seq INTEGER, stage TEXT, title TEXT, detail TEXT,
  asset_id INTEGER, vuln_id INTEGER, access_id INTEGER, point_id INTEGER,
  evidence_ref TEXT, tool TEXT, agent TEXT, result TEXT,
  recorded_by TEXT, recorded_at TEXT
);

/* Evidence screenshots: the "visible" material behind a scoring result.
   On-disk location: <target dir>/shots/; the store keeps only the filename and metadata — images never go into SQLite.
   kind: screenshot = live capture; card = evidence digest card generated from a record; reports label the two separately. */
CREATE TABLE IF NOT EXISTS shot (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  point_id INTEGER, hit_id INTEGER, asset_id INTEGER, vuln_id INTEGER,
  target TEXT, label TEXT, note TEXT,
  file TEXT NOT NULL,
  kind TEXT DEFAULT 'screenshot',
  mime TEXT, bytes INTEGER, width INTEGER, height INTEGER, sha256 TEXT,
  source_ref TEXT, captured_at TEXT, found_by_agent TEXT, agent TEXT, created_at TEXT,
  UNIQUE(file)
);


CREATE INDEX IF NOT EXISTS ix_asset_segment ON asset(segment_cidr);
CREATE INDEX IF NOT EXISTS ix_asset_ip_int ON asset(ip_int);
CREATE INDEX IF NOT EXISTS ix_port_asset ON port(asset_id);
CREATE INDEX IF NOT EXISTS ix_port_port ON port(port);
CREATE INDEX IF NOT EXISTS ix_service_port ON service(port_id);
CREATE INDEX IF NOT EXISTS ix_service_name ON service(name, product, version);
CREATE INDEX IF NOT EXISTS ix_fp_asset ON fingerprint(asset_id);
CREATE INDEX IF NOT EXISTS ix_fp_product ON fingerprint(product, version);
CREATE INDEX IF NOT EXISTS ix_edge_src ON edge(src_kind, src_id);
CREATE INDEX IF NOT EXISTS ix_edge_dst ON edge(dst_kind, dst_id);
CREATE INDEX IF NOT EXISTS ix_obs_entity ON observation(entity_kind, entity_id);
CREATE INDEX IF NOT EXISTS ix_vuln_asset ON vuln(asset_id);
CREATE INDEX IF NOT EXISTS ix_vuln_sev ON vuln(severity, status);
CREATE INDEX IF NOT EXISTS ix_vuln_cve ON vuln(cve);
CREATE INDEX IF NOT EXISTS ix_cred_host ON credential(host);
CREATE INDEX IF NOT EXISTS ix_access_host ON access_session(host);
CREATE INDEX IF NOT EXISTS ix_webshell_status ON webshell(status);
CREATE INDEX IF NOT EXISTS ix_tunnel_status ON tunnel(status);
CREATE INDEX IF NOT EXISTS ix_shot_point ON shot(point_id);
CREATE INDEX IF NOT EXISTS ix_shot_hit ON shot(hit_id);
CREATE INDEX IF NOT EXISTS ix_shot_asset ON shot(asset_id);
CREATE INDEX IF NOT EXISTS ix_http_vuln ON http_evidence(vuln_id);
CREATE INDEX IF NOT EXISTS ix_http_asset ON http_evidence(asset_id);
CREATE INDEX IF NOT EXISTS ix_step_seq ON attack_step(seq, id);
CREATE INDEX IF NOT EXISTS ix_attack_target ON attack_file(target);
CREATE INDEX IF NOT EXISTS ix_score_hit_point ON score_hit(point_id);
/* Reports / attack chain fetch hits ordered by time (scoreReport's ORDER BY h.recorded_at, h.id) */
CREATE INDEX IF NOT EXISTS ix_score_hit_time ON score_hit(recorded_at, id);
/* The report's "which attack steps this step links to" is resolved back through asset_id / vuln_id / step_id */
CREATE INDEX IF NOT EXISTS ix_score_hit_vuln ON score_hit(vuln_id);
CREATE INDEX IF NOT EXISTS ix_score_hit_step ON score_hit(step_id);
/* Attack steps resolved back by asset/vulnerability (report tracing and #hitTrace's fallback attribution both go here) */
CREATE INDEX IF NOT EXISTS ix_step_asset ON attack_step(asset_id);
CREATE INDEX IF NOT EXISTS ix_step_vuln ON attack_step(vuln_id);
CREATE INDEX IF NOT EXISTS ix_step_recorded ON attack_step(recorded_at);
/* Assets filtered by /24 segment + state (clicking a /24 segment on the left of the asset survey hits this index) */
CREATE INDEX IF NOT EXISTS ix_asset_segment_state ON asset(segment_cidr, state);
/* HTTP evidence matched against the target URL by LIKE as a fallback (used by scoreReport when no explicit link exists) */
CREATE INDEX IF NOT EXISTS ix_http_url ON http_evidence(url);
/* Tunnels/implants queried by asset and state (both the sessions page and the attack chain need it) */
CREATE INDEX IF NOT EXISTS ix_tunnel_asset ON tunnel(asset_id);
CREATE INDEX IF NOT EXISTS ix_webshell_asset ON webshell(asset_id);
CREATE INDEX IF NOT EXISTS ix_credential_asset ON credential(asset_id);
CREATE INDEX IF NOT EXISTS ix_access_asset ON access_session(asset_id);
CREATE INDEX IF NOT EXISTS ix_score_hit_asset ON score_hit(asset_id);

CREATE VIEW IF NOT EXISTS v_asset_summary AS
SELECT a.id, a.ip, a.segment_cidr, a.state, a.primary_name, a.first_seen, a.last_seen,
  (SELECT COUNT(*) FROM port p WHERE p.asset_id = a.id AND p.state = 'open') AS open_ports,
  (SELECT COUNT(*) FROM observation o WHERE o.entity_kind = 'asset' AND o.entity_id = a.id AND o.provenance = 'passive') AS passive_signals,
  (SELECT COUNT(*) FROM observation o WHERE o.entity_kind = 'asset' AND o.entity_id = a.id AND o.provenance = 'active') AS active_signals
FROM asset a;

CREATE VIEW IF NOT EXISTS v_asset_service AS
SELECT p.asset_id, p.port, p.proto, p.provenance AS port_provenance,
       s.name AS service, s.product, s.version, s.provenance AS service_provenance
FROM port p LEFT JOIN service s ON s.port_id = p.id;
`

/* ------------------------------------------------------------------ knowledge base schema */

export const KNOWLEDGE_DDL = `
CREATE TABLE IF NOT EXISTS poc (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,                -- stable identifier (slug) that agents can reference directly
  title TEXT NOT NULL,
  kind TEXT,                         -- poc | exp | script | template | payload
  category TEXT,                     -- classification: rce / deserialization / file-upload / sqli / unauthorized / auth-bypass / weak-password / ssrf / xxe / path-traversal / file-read / info-leak / privesc / tunnel / other
  cve TEXT,                          -- CVE / CNVD / vendor advisory id
  component TEXT,                    -- component/product (Weblogic, Shiro, Weaver OA…)
  versions TEXT,                     -- affected versions
  severity TEXT,
  language TEXT,                     -- python | go | java | bash | http | nuclei | js | php
  source TEXT,                       -- web | self | manual | nuclei-template | kb
  source_url TEXT,
  description TEXT,
  usage TEXT,                        -- usage / command-line example
  content TEXT,                      -- body (script / POC / raw request)
  path TEXT,                         -- on-disk location (pocs/<code>/<file>) so agents can cat it directly
  verified INTEGER DEFAULT 0,        -- whether it has been verified against a live target
  verified_note TEXT,                -- verification evidence (which target, what output)
  hit_count INTEGER DEFAULT 0,       -- reuse count
  used_on TEXT,                      -- which target it was last used on
  -- provenance: which target and which asset this knowledge was found/verified on (see created_at for creation time)
  engagement_id TEXT,
  engagement_name TEXT,
  asset_target TEXT,
  found_by_agent TEXT,
  tags TEXT,
  created_by TEXT, created_at TEXT, updated_at TEXT,
  UNIQUE(code)
);
CREATE INDEX IF NOT EXISTS ix_poc_cve ON poc(cve);
CREATE INDEX IF NOT EXISTS ix_poc_component ON poc(component);
CREATE INDEX IF NOT EXISTS ix_poc_kind ON poc(kind, verified);
/* Note: the classification / source-target indexes **must not** live here — the poc table in an old
   knowledge.db does not have these two columns yet, and CREATE INDEX throws "no such column: category"
   straight out of exec(DDL), before the column-adding migration can even run. They are created after
   migrateKnowledge() has added the columns. */
`

/* ------------------------------------------------------------------ knowledge base classification */



/**
 * Knowledge base classification (aligned with the score-item / attack-surface scheme): an agent has to
 * pick one when writing back, the panel groups by it, so users can review "one class at a time" instead
 * of hundreds of flat rows.
 */
const POC_CATEGORIES = [
  { code: 'rce', name: 'Remote command execution', hint: 'Framework/middleware/component RCE, expression injection, template injection' },
  { code: 'deserialization', name: 'Deserialization', hint: 'Java/PHP/.NET deserialization chains, fastjson/jackson, etc.' },
  { code: 'file-upload', name: 'File upload getshell', hint: 'Upload bypass, parser flaws, re-rendering, race conditions' },
  { code: 'sqli', name: 'SQL injection', hint: 'Injection point validation, database dump, file write, privilege escalation' },
  { code: 'unauthorized', name: 'Unauthorized access', hint: 'Unauthenticated interfaces/services (Redis, Docker, Actuator, Swagger calls)' },
  { code: 'auth-bypass', name: 'Authentication bypass / broken access control', hint: 'Login bypass, JWT flaws, IDOR read/write, logic flaws' },
  { code: 'weak-password', name: 'Weak password / password brute force', hint: 'Weak admin passwords, weak database passwords, default credentials' },
  { code: 'ssrf', name: 'SSRF', hint: 'Server-side request forgery, cloud metadata, intranet probing pivot' },
  { code: 'xxe', name: 'XXE', hint: 'XML external entity reads and SSRF' },
  { code: 'path-traversal', name: 'Directory traversal / arbitrary file read', hint: 'Path traversal, arbitrary file read, source/config read' },
  { code: 'info-leak', name: 'Information leak', hint: 'Config/credential/source/backup leaks (the ones that can be upgraded to score)' },
  { code: 'privesc', name: 'Privilege escalation / lateral movement', hint: 'Local privilege escalation, credential reuse, Pass-the-Hash, lateral tooling' },
  { code: 'tunnel', name: 'Tunnel / proxy', hint: 'suo5, frp, chisel, Neo-ReGeorg, intranet proxy' },
  { code: 'other', name: 'Other', hint: 'Fits none of the above (state the purpose clearly)' },
]
export { POC_CATEGORIES }

/** Category code → display name (unknown values are returned as-is, so user-defined categories are allowed). */
export function pocCategoryName(code) {
  const hit = POC_CATEGORIES.find((c) => c.code === String(code || ''))
  return hit ? hit.name : (code ? String(code) : 'Uncategorized')
}

/**
 * Category guess for old entries (the migration tags entries whose category is empty with it).
 * The signal is keywords in code/title/component — a hit assigns that class, and only a total miss
 * falls back to `other`. Order is priority: the more specific pattern comes first (e.g. "arbitrary
 * file upload" has to beat the generic "upload").
 * New entries are classified by the `category` argument of `redteam_poc_add` and never come through here.
 */
export function guessPocCategory(text) {
  const t = String(text || '').toLowerCase()
  const has = (...words) => words.some((w) => t.includes(w))
  /* i18n: escaped host-language matcher (behavior unchanged) — the \uXXXX keywords still match reasons already
     stored in Chinese; the English keywords are added so English reasons map to the same categories. */
  if (has('\u53cd\u5e8f\u5217\u5316', 'deserial', 'deserialization', 'shiro', 'fastjson', 'weblogic', 'log4j', 'jackson')) return 'deserialization'
  if (has('\u6587\u4ef6\u4e0a\u4f20', 'file-upload', 'fileupload', 'file upload', 'upload', 'getshell', 'webshell', '\u5199\u9a6c')) return 'file-upload'
  if (has('sql \u6ce8\u5165', 'sqli', 'sql\u6ce8\u5165', '\u6ce8\u5165\u62d6\u5e93', 'sql injection', 'database dump', 'union select')) return 'sqli'
  if (has('\u5f31\u53e3\u4ee4', '\u7206\u7834', 'brute', 'weak password', 'password brute', '\u9ed8\u8ba4\u53e3\u4ee4', '\u9ed8\u8ba4\u51ed\u636e', 'default credential', 'hydra')) return 'weak-password'
  if (has('\u96a7\u9053', 'socks', 'suo5', 'frp', 'chisel', 'regeorg', '\u4ee3\u7406', 'tunnel', 'proxy')) return 'tunnel'
  if (has('\u672a\u6388\u6743', 'unauth', '\u514d\u8ba4\u8bc1', '\u514d\u9274\u6743', '\u672a\u9274\u6743', '\u65e0\u9274\u6743', 'unauthenticated', 'no authentication')) return 'unauthorized'
  if (has('\u8d8a\u6743', '\u8ba4\u8bc1\u7ed5\u8fc7', '\u9274\u6743\u7ed5\u8fc7', 'jwt', '\u903b\u8f91\u6f0f\u6d1e', '\u9a8c\u8bc1\u7801\u7ed5\u8fc7', 'auth-bypass', 'access control', 'logic flaw')) return 'auth-bypass'
  if (has('rce', '\u547d\u4ee4\u6267\u884c', '\u4ee3\u7801\u6267\u884c', '\u8868\u8fbe\u5f0f\u6ce8\u5165', '\u6a21\u677f\u6ce8\u5165', 'ssti', '\u547d\u4ee4\u6ce8\u5165', '\u8fdc\u7a0b\u6267\u884c', 'command execution', 'code execution', 'expression injection', 'template injection')) return 'rce'
  if (has('ssrf', '\u670d\u52a1\u7aef\u8bf7\u6c42\u4f2a\u9020', 'server-side request forgery')) return 'ssrf'
  if (has('xxe', '\u5916\u90e8\u5b9e\u4f53', 'external entity')) return 'xxe'
  if (has('\u4efb\u610f\u6587\u4ef6\u8bfb', '\u6587\u4ef6\u8bfb\u53d6', '\u76ee\u5f55\u7a7f\u8d8a', '\u8def\u5f84\u7a7f\u8d8a', 'path traversal', 'lfi', '\u4efb\u610f\u6587\u4ef6\u4e0b\u8f7d', 'directory traversal', 'arbitrary file read')) return 'path-traversal'
  if (has('\u63d0\u6743', '\u6a2a\u5411', 'pass-the-hash', 'mimikatz', 'impacket', '\u51ed\u636e\u590d\u7528', 'privilege escalation', 'lateral movement', 'credential reuse', 'credential dump')) return 'privesc'
  if (has('\u4fe1\u606f\u6cc4\u9732', '\u914d\u7f6e\u6cc4\u9732', '\u654f\u611f\u4fe1\u606f', '\u6e90\u7801\u6cc4\u9732', '\u6cc4\u9732', 'leak', 'information leak', 'sensitive data')) return 'info-leak'
  return 'other'
}

/* ------------------------------------------------------------------ target store migrations */

/**
 * Lightweight migration: add missing columns to an existing store. Check PRAGMA, then ADD COLUMN — safe
 * to repeat. It only runs for columns that are actually new, so an old target store never needs rebuilding.
 */
export function migrate(db) {
  const has = (table, column) => {
    try {
      return db.prepare(`PRAGMA table_info(${table})`).all().some((row) => row.name === column)
    } catch {
      /* An unreadable table structure must return false (= "the column is absent") so ensure() tries the
         ALTER. Returning true silently skips the migration; the code then writes SQL against the new
         column, and the failure shows up as a remote SQL error rather than a failed migration. */
      return false
    }
  }
  const ensure = (table, column, ddl) => {
    if (has(table, column)) return false
    try { db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`) } catch { /* ignore during concurrent migration */ }
    return true
  }
  ensure('vuln', 'target', 'TEXT')
  ensure('vuln', 'found_by_agent', 'TEXT')
  ensure('vuln', 'found_at', 'TEXT')
  ensure('port', 'url', 'TEXT')
  ensure('port', 'title', 'TEXT')
  ensure('asset', 'test_status', "TEXT DEFAULT 'untested'")
  ensure('asset', 'test_notes', 'TEXT')
  ensure('asset', 'test_surface', 'TEXT')
  ensure('asset', 'test_updated_at', 'TEXT')
  ensure('asset', 'test_updated_by', 'TEXT')
  ensure('asset', 'blocked_count', 'INTEGER DEFAULT 0')
  ensure('asset', 'priority', 'TEXT')
  ensure('asset', 'potential', 'TEXT')
  ensure('asset', 'assess_reason', 'TEXT')
  ensure('asset', 'assessed_at', 'TEXT')
  ensure('asset', 'assessed_by', 'TEXT')
  /* Discovery time: when this asset **first entered this store** (not refreshed by repeat collection, so
     "when was this found" stays answerable). Not the same as first_seen (the first-appearance time given
     by the data source/tool) — both are kept. */
  ensure('asset', 'discovered_at', 'TEXT')
  /* Role of the agent that produced this record (recon/assess/vuln-scan/exploit/internal);
     a report has to state "who found it and how it was obtained" */
  ensure('vuln', 'agent', 'TEXT')
  ensure('credential', 'agent', 'TEXT')
  ensure('webshell', 'agent', 'TEXT')
  ensure('tunnel', 'agent', 'TEXT')
  /* Attack steps: which tool/command was used, and who recorded it. "How the tunnel was built, how the implant went in" rests on these three columns */
  ensure('attack_step', 'tool', 'TEXT')
  ensure('attack_step', 'agent', 'TEXT')
  ensure('attack_step', 'result', 'TEXT')
  /* Internal/external dimension: internal (intranet/private address) | external (internet-reachable). A manual value wins over automatic derivation */
  ensure('asset', 'scope', 'TEXT')
  /* What was gained through this vulnerability: account privilege / server access / internal tunnel / score item, etc. */
  ensure('vuln', 'gained', 'TEXT')
  /* Plaintext credential: the panel shows the password directly instead of storing only a reference (the store is local — exporting or committing it is forbidden) */
  ensure('credential', 'secret_value', 'TEXT')
  /* Score items rebuilt around the "Intrusion & Boundary-Breach Scoring Rules" (v0.11.0):
     rule/tier/cap/dedup_scope carry "rule number + tier + that rule's cap + scoring granularity".
     After an old store gains the columns, seedScorePoints() runs a one-off migration (old default items
     become legacy and are disabled, the score items of the 25 rules are added), while user-created score
     items and every historical hit are kept. */
  ensure('score_point', 'rule', 'INTEGER')
  ensure('score_point', 'tier', 'TEXT')
  ensure('score_point', 'cap', 'INTEGER DEFAULT 0')
  ensure('score_point', 'dedup_scope', "TEXT DEFAULT 'service'")
  ensure('score_point', 'legacy', 'INTEGER DEFAULT 0')
  /* builtin: separates built-in items from user-created ones (see the schema comment).
     An old store creates the column as 0, then seedScorePoints backfills it from DEFAULT_SCORE_POINTS' code list. */
  ensure('score_point', 'builtin', 'INTEGER DEFAULT 0')
  ensure('score_point', 'src', 'INTEGER')
  /* G5 / G6 multipliers (column added to old stores; default 1 = no amplification) */
  ensure('score_hit', 'multiplier', 'REAL DEFAULT 1')
  /* Every hit carries its own points (required once the merged edition folds tiers into one row; see the score_hit comment) */
  ensure('score_hit', 'points', 'INTEGER')
  /* Score categories have no count cap (max_hits is kept only for structural compatibility with old stores; scoring no longer uses it) */
  /* Score ↔ vulnerability/step links: used by reports to fetch the raw request and by the flow graph to draw edges */
  ensure('score_hit', 'vuln_id', 'INTEGER')
  ensure('score_hit', 'step_id', 'INTEGER')
  ensure('attack_step', 'point_id', 'INTEGER')
  /* The attack chain was rebuilt from scratch: the old five-stage rows are voided wholesale and the attck column is dropped */
  try {
    /* Note: 'target' has the same name in the old and the new version, so it must be told apart by name;
       otherwise the second open deletes the new stage */
    db.prepare("DELETE FROM stage WHERE code IN ('external','foothold','tunnel','privilege')").run()
    // i18n: escaped host-language matcher (behavior unchanged)
    db.prepare("DELETE FROM stage WHERE code = 'target' AND name = '\u9776\u6807\u7cfb\u7edf\u6743\u9650'").run()
    db.prepare("DELETE FROM stage WHERE code NOT IN ('recon','internet','boundary','internal','target')").run()
  } catch { /* the table does not exist yet, ignore */ }
  if (has('stage', 'attck')) {
    try { db.exec('ALTER TABLE stage DROP COLUMN attck') } catch { /* keep it if the old SQLite does not support this */ }
  }
  /* Stage on attack steps: old values are the previous version's stage codes, cleared so they can be
     remapped from the legacy stage. Note: 'target' is still a valid stage in the new version (⑤ target
     privileges) and must not be cleared with them — otherwise every time a target is opened, steps and
     scores that explicitly said "⑤" fall back to automatic derivation. */
  try {
    db.prepare("UPDATE attack_step SET stage_code = NULL WHERE stage_code IN ('external','foothold','tunnel','privilege')").run()
    db.prepare("UPDATE score_hit SET stage_code = NULL WHERE stage_code IN ('external','foothold','tunnel','privilege')").run()
  } catch { /* ignore */ }
  /* Stage attribution is now derived from each hit; stage_code on score items is deprecated */
  if (has('score_point', 'stage_code')) {
    try { db.exec('ALTER TABLE score_point DROP COLUMN stage_code') } catch { /* ignore */ }
  }
  /* The blue-team view was removed from attack stages: drop that column on old stores (ignore failures, they do not affect use) */
  if (has('stage', 'blue_team')) {
    try { db.exec('ALTER TABLE stage DROP COLUMN blue_team') } catch { /* keep it if the old SQLite does not support this */ }
  }
  /* Stage attribution: a score hit can override it explicitly (automatic derivation by default); attack steps record their stage */
  ensure('score_hit', 'stage_code', 'TEXT')
  /* Self-created account flag: accounts you registered/created yourself do not count as scored privilege, they are process records only (old data defaults to 0) */
  ensure('score_hit', 'self_created', 'INTEGER DEFAULT 0')
  /* Which "service" a score lands on: account-type scores are capped per (asset, port), so one service
     counts only its highest privilege. The port is resolved on write (tool-supplied port → port inside
     target → the asset's only registered port); old data is backfilled once from target when the target is opened. */
  ensure('score_hit', 'port', 'INTEGER')
  try {
    const p = db.prepare("SELECT COUNT(*) AS n FROM score_hit WHERE port IS NULL AND target IS NOT NULL AND target <> ''").get().n
    if (p > 0) {
      const upd = db.prepare('UPDATE score_hit SET port = ? WHERE id = ?')
      for (const row of db.prepare("SELECT id, target FROM score_hit WHERE port IS NULL AND target IS NOT NULL AND target <> ''").all()) {
        const port = parseTargetPort(row.target)
        if (port !== null) upd.run(port, row.id)
      }
    }
  } catch { /* the table does not exist yet, ignore */ }
  /* Tunnel entry ownership: decides whether this channel really crossed the target boundary (self-only is not a breach) */
  ensure('tunnel', 'entry_kind', 'TEXT')
  if (ensure('attack_step', 'stage_code', 'TEXT')) {
    try {
      const stmt = db.prepare('UPDATE attack_step SET stage_code = ? WHERE stage = ?')
      for (const [legacy, code] of Object.entries(LEGACY_STAGE_MAP)) stmt.run(code, legacy)
    } catch { /* ignore */ }
  }
  /* Old-store backfill: derive internal/external from IP ownership */
  try {
    db.exec(`UPDATE asset SET scope = (${SCOPE_SQL}) WHERE scope IS NULL OR scope = ''`)
  } catch { /* the table is empty on first creation, ignore */ }
  /* Old-store discovery time backfill: use first_seen when discovered_at is missing (better than blank) */
  try {
    db.exec("UPDATE asset SET discovered_at = COALESCE(first_seen, last_seen) WHERE discovered_at IS NULL OR discovered_at = ''")
  } catch { /* ignore */ }
}

/* ------------------------------------------------------------------ knowledge base migrations */

/**
 * Lightweight knowledge base migration: add columns to an existing knowledge.db (classification / provenance).
 * Like the target store migration it checks PRAGMA before ADD COLUMN — repeatable, and an old store never needs rebuilding.
 */
export function migrateKnowledge(db) {
  const has = (column) => {
    try {
      return db.prepare('PRAGMA table_info(poc)').all().some((row) => row.name === column)
    } catch { return true }
  }
  const ensure = (column, ddl) => {
    if (has(column)) return
    try { db.exec(`ALTER TABLE poc ADD COLUMN ${column} ${ddl}`) } catch { /* ignore during concurrent migration */ }
  }
  ensure('category', 'TEXT')
  ensure('engagement_id', 'TEXT')
  ensure('engagement_name', 'TEXT')
  ensure('asset_target', 'TEXT')
  ensure('found_by_agent', 'TEXT')
  try { db.exec('CREATE INDEX IF NOT EXISTS ix_poc_category ON poc(category)') } catch { /* ignore */ }
  try { db.exec('CREATE INDEX IF NOT EXISTS ix_poc_engagement ON poc(engagement_id)') } catch { /* ignore */ }
  /* Old entries have no classification: guess one from code/title/component keywords (the guess logic exists once, see guessPocCategory) */
  try {
    const rows = db.prepare("SELECT id, code, title, component FROM poc WHERE COALESCE(category, '') = ''").all()
    const upd = db.prepare('UPDATE poc SET category = ? WHERE id = ?')
    for (const row of rows) {
      upd.run(guessPocCategory([row.code, row.title, row.component].filter(Boolean).join(' ')), row.id)
    }
  } catch { /* ignore */ }
}
