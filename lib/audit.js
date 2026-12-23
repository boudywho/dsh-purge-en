// Audit log: every action the plugin takes that "changes the host / a preset / a switch" leaves a
// record.
//
// Boundary worth noting: host patches are **written into the DSH source**, so at runtime the
// plugin cannot see "which patch let a given tool call through". What is recorded here is the
// observable part — who changed what, when, and how it turned out — which is enough to establish
// "did this apply not take effect" or "did someone turn boost off".
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const AUDIT_FILE = "audit.jsonl";
export const AUDIT_MAX_BYTES = 1024 * 1024;
export const AUDIT_KEEP = 2;

function dshHome(explicit) {
  const env = String(process.env.DSH_HOME || "").trim();
  if (env) return env;
  return path.join(os.homedir(), ".dsh");
}

function auditPath(home) {
  return path.join(home || dshHome(), "dsh-purge-community", AUDIT_FILE);
}

// Operate only on known audit files, never recursively on backup/config directories.
function fileHandle(file, flags, owner) {
  try { if (fs.lstatSync(file).isSymbolicLink()) throw Error('the audit file may not be a symlink'); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  const fd = fs.openSync(file, flags | (fs.constants.O_NOFOLLOW || 0) | (fs.constants.O_NONBLOCK || 0), 0o600);
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.nlink !== 1) throw Error('the audit file must be a regular file and may not be a hard link');
    if (owner && st.uid !== owner.uid) {
      if (st.uid !== 0) throw Error('audit file owner mismatch, nothing changed automatically');
      fs.fchownSync(fd, owner.uid, owner.gid);
    }
    return fd;
  } catch (e) { fs.closeSync(fd); throw e; }
}
function checkExisting(file, owner) {
  try { fs.closeSync(fileHandle(file, fs.constants.O_RDONLY, owner)); }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
}
function rotate(file) {
  let st;
  try { st = fs.statSync(file); } catch (e) { if (e.code === 'ENOENT') return; throw e; }
  if (st.size < AUDIT_MAX_BYTES) return;
  for (let i = AUDIT_KEEP; i >= 1; i -= 1) {
    const from = i === 1 ? file : `${file}.${i - 1}`;
    try { fs.renameSync(from, `${file}.${i}`); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
}
/**
 * Append one audit record. A failed write never interrupts the main flow (auditing must not
 * become an availability risk).
 * @param event - event name, e.g. apply/revert/uninstall/boost/probe/preset/reanchor
 * @param data - extra fields (stored verbatim, so do not put secrets in)
 */
let warnedAuditFailure = false;

function auditOwner(home) {
  if (typeof process.getuid !== 'function' || process.getuid() !== 0) return null;
  const st = fs.statSync(home);
  const uidText = process.env.PURGE_AUDIT_UID, gidText = process.env.PURGE_AUDIT_GID;
  if (uidText !== undefined || gidText !== undefined) {
    if (![uidText, gidText].every(v => /^\d+$/.test(v || '') && Number(v) > 0 && Number(v) < 2 ** 32 - 1))
      throw Error('PURGE_AUDIT_UID / PURGE_AUDIT_GID must both specify valid non-root numeric IDs');
    if (st.uid !== 0 && st.uid !== Number(uidText)) throw Error('the audit runtime user does not match the DSH_HOME owner');
    return { uid: Number(uidText), gid: Number(gidText) };
  }
  // A root-owned container mount is ambiguous: keep ownership, do not guess a user.
  return { uid: st.uid, gid: st.gid };
}
function openAuditDir(file) {
  const home = fs.realpathSync(path.dirname(path.dirname(file)));
  const dir = path.join(home, 'dsh-purge-community');
  const owner = auditOwner(home);
  if (owner && owner.uid !== 0 && process.platform !== 'linux')
    throw Error('cross-user audit repair is currently Linux-only; let the runtime user own the directory and the log');
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (fs.lstatSync(dir).isSymbolicLink()) throw Error('the audit directory may not be a symlink');
  if (process.platform === 'win32') return { fd: null, file: path.join(dir, AUDIT_FILE), owner: null };
  const fd = fs.openSync(dir, fs.constants.O_RDONLY | (fs.constants.O_DIRECTORY || 0) | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isDirectory()) throw Error('the audit path is not a directory');
    if (owner && st.uid !== owner.uid) {
      if (process.platform !== 'linux') throw Error('cross-user audit directory repair is currently Linux-only; let the runtime user manage the directory');
      if (st.uid !== 0) throw Error('audit directory owner mismatch, nothing changed automatically');
      fs.fchownSync(fd, owner.uid, owner.gid);
    }
    // Pin Linux operations to the opened directory even if its pathname is replaced.
    const base = process.platform === 'linux' ? `/proc/self/fd/${fd}` : dir;
    return { fd, file: path.join(base, AUDIT_FILE), owner };
  } catch (e) { fs.closeSync(fd); throw e; }
}

export function logAudit(event, data = {}, home) {
  try {
    const store = openAuditDir(auditPath(home));
    try {
      for (let i = 0; i <= AUDIT_KEEP; i++) checkExisting(store.file + (i ? `.${i}` : ''), store.owner);
      rotate(store.file);
      const fd = fileHandle(store.file, fs.constants.O_WRONLY | fs.constants.O_APPEND | fs.constants.O_CREAT, store.owner);
      try {
        const row = { at: new Date().toISOString(), event, pid: process.pid, ...data };
        fs.writeFileSync(fd, JSON.stringify(row) + "\n");
      } finally { fs.closeSync(fd); }
    } finally { if (store.fd !== null) fs.closeSync(store.fd); }
    return true;
  } catch (e) {
    // A failed audit write is not fatal, but it must not be silent: callers see false and only
    // then notice that "recent actions" is empty.
    if (!warnedAuditFailure) {
      warnedAuditFailure = true;
      try {
        console.error(`[dsh-purge] audit write failed: ${e && e.message ? e.message : e}`);
      } catch {
        /* if even stderr is unavailable, give up */
      }
    }
    return false;
  }
}

export function readAudit({ limit = 50, home } = {}) {
  const file = auditPath(home);
  let text = "";
  try {
    text = fs.readFileSync(file, "utf8");
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw Error(`failed to read the audit log (${e.code || 'unknown'}); check the DSH runtime user and the audit file owner`);
  }
  const rows = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    try {
      rows.push(JSON.parse(line));
    } catch {
      /* a half line (write interrupted) is simply skipped */
    }
  }
  const n = Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 500) : 50;
  return rows.slice(-n).reverse();
}
