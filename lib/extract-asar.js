import { assertNoLinkedDescendants, assertWithinRoots } from "./path-boundary.js";
import { removeTreeNoFollowSync } from "./remove-tree.js";
import nodeFs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { createRequire } from "node:module";
import { signedSidecars } from "./signed-sidecars.mjs";
import { createHash, randomUUID } from "node:crypto";

let cachedDiskFs;

/**
 * The fs on the real disk.
 * Electron's own fs maps `resources/app` into an `app.asar` that still exists, so creating a file
 * there raises ENOENT. Unpacking directories, and patching while the archive is still present,
 * goes through here.
 * Non-Electron environments have no original-fs, so this falls back to node:fs.
 */
export function diskFs() {
  if (cachedDiskFs) return cachedDiskFs;
  // When `--no-deprecation` is in effect (containers and launchers often set
  // NODE_OPTIONS=--no-deprecation), Node defines it as a read-only data property at startup
  // ({ value: true, writable: false }); assigning to it in an ESM strict-mode module throws
  // TypeError: Cannot assign to read only property.
  // The trigger is "that flag is already active", independent of the Node version (reproducible
  // on Node 22).
  try {
    process.noDeprecation = true;
  } catch {
    /* ignore when read-only: the flag only suppresses deprecation warnings */
  }
  try {
    cachedDiskFs = createRequire(import.meta.url)("original-fs");
  } catch {
    cachedDiskFs = nodeFs;
  }
  return cachedDiskFs;
}

/**
 * asar probe cache (startup performance fix / F14 + F17).
 *
 * `asarShadowsPath()` walks up to 12 levels on every call, with 1~2 original-fs syscalls per
 * level, so **every** call through hostFs turns into about 25 syscalls. Measured:
 *   - findAiBaseWeb's fallback directory scan over 60k directories: bare node:fs 6.2 s → 94 s
 *     through this layer;
 *   - after the fallback scan was fixed, this probe set alone still took 24% of the host's startup
 *     CPU during the remaining module loading (4117 ms / 17226 ms).
 *
 * The cache has two levels:
 *   1) persistent: 5 s TTL. Any **write** through hostFs clears it immediately; the functions that
 *      move app.asar themselves (renameAsarAside / extractAsarToSide / commitExtractedDir / …)
 *      clear it explicitly too.
 *      An out-of-process official updater swapping app.asar is covered by the 5 s TTL, and an
 *      official update restarts the host anyway.
 *   2) scope level: the strong cache explicitly opened and closed by withFsProbeCache(). The scope
 *      must not modify the filesystem; it exists for one-shot bursts like a recursive directory
 *      scan with a hundred thousand calls.
 */

const PROBE_TTL_MS = 5000;
const PROBE_MAX_ENTRIES = 400000;

let probePersist = null;
let probePersistEpoch = 0;
let probeScope = null;

/** Drops the whole asar probe cache. It must be called after any operation that may change
 * app.asar. */
export function invalidateAsarProbes() {
  probeScope?.clear();
  probePersist = new Map();
  probePersistEpoch = Date.now();
}

function activeProbes() {
  if (probeScope) return probeScope;
  const now = Date.now();
  if (!probePersist || now - probePersistEpoch >= PROBE_TTL_MS) invalidateAsarProbes();
  return probePersist;
}

/** Enables the strong cache inside the given synchronous function (the scope must not modify the
 * filesystem). Reentrant. */
export function withFsProbeCache(fn) {
  if (probeScope) return fn();
  probeScope = new Map();
  try {
    return fn();
  } finally {
    probeScope = null;
  }
}

function probeKey(kind, p) {
  return kind + String(p).replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
}

function probeAsarFileIn(dir) {
  try {
    const asar = path.join(dir, "app.asar");
    return diskFs().existsSync(asar) && diskFs().statSync(asar).isFile();
  } catch {
    return false;
  }
}

function asarFileIn(dir) {
  if (!dir) return false;
  const cache = activeProbes();
  const k = probeKey("f:", dir);
  const hit = cache.get(k);
  if (hit !== undefined) return hit;
  const v = probeAsarFileIn(dir);
  if (cache.size < PROBE_MAX_ENTRIES) cache.set(k, v);
  return v;
}

function computeAsarShadows(raw) {
  let dir = path.normalize(raw);
  for (let i = 0; i < 12; i += 1) {
    const base = path.basename(dir).toLowerCase();
    if ((base === "app" || base.endsWith(".asar")) && asarFileIn(path.dirname(dir))) return true;
    if (asarFileIn(dir)) return true;
    const parent = path.dirname(dir);
    if (!parent || parent === dir) break;
    dir = parent;
  }
  return false;
}

/** This path gets mapped by Electron into the app.asar next to it. False once unpacked and the
 * archive has been moved aside. */
export function asarShadowsPath(targetPath) {
  const raw = String(targetPath || "").trim();
  if (!raw) return false;
  const cache = activeProbes();
  const k = probeKey("s:", raw);
  const hit = cache.get(k);
  if (hit !== undefined) return hit;
  const v = computeAsarShadows(raw);
  if (cache.size < PROBE_MAX_ENTRIES) cache.set(k, v);
  return v;
}

/**
 * Which fs the host files use.
 * With no app.asar (Web, third-party desktop, official package already unpacked with the archive
 * moved aside), keep using node:fs.
 * With the archive still present, where Electron maps resources/app into it, switch to the real
 * disk.
 */
export function fsFor(targetPath) {
  return asarShadowsPath(targetPath) ? diskFs() : nodeFs;
}

function fsForPair(left, right) {
  return asarShadowsPath(left) || asarShadowsPath(right) ? diskFs() : nodeFs;
}

// Re-select the filesystem before writing. Route selection itself fills in old results, so after
// a write (including partial failure) the cache must be cleared again.
// openSync is deliberately left out: it is mostly a read-only open, and including it would flush
// the cache.
const HOST_WRITE = new Set([
  "writeFileSync", "mkdirSync", "chmodSync", "unlinkSync", "rmdirSync", "rmSync",
  "renameSync", "appendFileSync", "symlinkSync", "copyFileSync",
]);

const HOST_PAIR = new Set(["renameSync", "symlinkSync"]);

function route(method, pair) {
  const isWrite = HOST_WRITE.has(method);
  return (first, ...rest) => {
    if (isWrite) invalidateAsarProbes();
    const f = pair ? fsForPair(first, rest[0]) : fsFor(first);
    if (!isWrite) return f[method](first, ...rest);
    try {
      return f[method](first, ...rest);
    } finally {
      invalidateAsarProbes();
    }
  };
}

function routeAsyncWrite(method, pair) {
  return async (first, ...rest) => {
    invalidateAsarProbes();
    const f = pair ? fsForPair(first, rest[0]) : fsFor(first);
    try {
      return await f.promises[method](first, ...rest);
    } finally {
      invalidateAsarProbes();
    }
  };
}

const HOST_SYNC = [
  "existsSync", "statSync", "lstatSync", "readFileSync", "writeFileSync",
  "readdirSync", "mkdirSync", "realpathSync", "chmodSync", "unlinkSync",
  "rmSync", "rmdirSync", "renameSync", "appendFileSync", "openSync", "symlinkSync",
];

/** Picks node:fs or the real disk by path. Patching, probing and status all go through it. */
export const hostFs = {
  // Descriptors opened through original-fs still need a real close. Missing
  // closeSync leaked backup placeholders and made Windows atomic rename EPERM.
  closeSync: (fd) => diskFs().closeSync(fd),
  fsyncSync: (fd) => diskFs().fsyncSync(fd),
  copyFileSync: route("copyFileSync", true),
  promises: {
    readFile: (p, ...args) => fsFor(p).promises.readFile(p, ...args),
    writeFile: routeAsyncWrite("writeFile", false),
    mkdir: routeAsyncWrite("mkdir", false),
    unlink: routeAsyncWrite("unlink", false),
    rm: routeAsyncWrite("rm", false),
    copyFile: routeAsyncWrite("copyFile", true),
    link: routeAsyncWrite("link", true),
    rename: routeAsyncWrite("rename", true),
  },
};
for (const method of HOST_SYNC) hostFs[method] = route(method, HOST_PAIR.has(method));

/** Electron disguises app.asar as a directory. Reading an archive must go through original-fs,
 * otherwise isFile is false and nothing unpacks. */
function archiveFs() {
  return diskFs();
}

function renameBusy(error) {
  const code = error && error.code;
  return code === "EBUSY" || code === "EPERM" || code === "EACCES";
}

export function renameAsarAside(asarPath) {
  // This step directly changes whether app.asar exists, so the asar probe cache must be
  // invalidated immediately.
  invalidateAsarProbes();
  const afs = archiveFs();
  if (!asarPath || !afs.existsSync(asarPath)) return { renamed: false };
  const bak = `${asarPath}.bak`;
  try {
    if (afs.existsSync(bak)) afs.rmSync(bak, { force: true });
    afs.renameSync(asarPath, bak);
    return { renamed: true, bak };
  } catch (error) {
    if (renameBusy(error)) return { renamed: false, busy: true, bak };
    throw error;
  }
}

export function asarArchiveIsFile(p) {
  try {
    const afs = archiveFs();
    return Boolean(p) && afs.existsSync(p) && afs.statSync(p).isFile();
  } catch {
    return false;
  }
}

/** Recognizes the same archive by size and modification time. */
export function asarFileIdentity(asarPath) {
  try {
    const st = archiveFs().statSync(asarPath);
    if (!st.isFile()) return null;
    return { size: st.size, mtimeMs: Math.round(st.mtimeMs) };
  } catch {
    return null;
  }
}

export function sameAsarIdentity(left, right) {
  return Boolean(
    left && right
    && left.size === right.size
    && left.mtimeMs === right.mtimeMs,
  );
}

/**
 * A usable directory paired with the same archive: no unpacking.
 * The directory is gone, or the recorded archive size/time changed: unpack once.
 * An upgrade marker on a different archive: unpack once too. The directory is there, nothing was
 * recorded, and this is not an upgrade: accept this archive, no unpacking.
 */
export function shouldExtractAsar({ usable, identity, recorded, upgrade }) {
  if (!identity) return false;
  if (!usable) return true;
  const same = sameAsarIdentity(identity, recorded);
  if (upgrade && !same) return true;
  if (recorded && !same) return true;
  return false;
}

function readHeader(fd, afs, verifySidecars = false) {
  const pre = Buffer.alloc(16);
  if (afs.readSync(fd, pre, 0, 16, 0) !== 16) throw new Error("asar header truncated");
  if (pre.readUInt32LE(0) !== 4) throw new Error("not an asar archive");
  const headerSize = pre.readUInt32LE(4);
  const jsonSize = pre.readUInt32LE(12);
  if (headerSize < 8 + jsonSize || !jsonSize || jsonSize > 256 * 1024 * 1024 || 8 + headerSize > afs.fstatSync(fd).size) throw new Error("asar header size invalid");
  const jsonBuf = Buffer.alloc(jsonSize);
  if (afs.readSync(fd, jsonBuf, 0, jsonSize, 16) !== jsonSize) throw new Error("asar header short");
  const headerSha = verifySidecars ? createHash("sha256").update(jsonBuf).digest("hex") : undefined;
  return {
    header: JSON.parse(jsonBuf.toString("utf8")),
    headerSha,
    signedFiles: verifySidecars ? signedSidecars.get(headerSha) : undefined,
    dataOffset: 8 + headerSize,
  };
}

function safeArchiveName(name) {
  // Reject both platform syntaxes so an archive cannot become unsafe after transfer.
  if (!name || name === "." || name === ".." || /[\\/\x00-\x1f:]/.test(name)
    || /[. ]$/.test(name) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) {
    throw new Error(`Invalid asar entry name: ${JSON.stringify(name)}`);
  }
}
function walk(node, prefix, out, unpacked = false) {
  const files = node && node.files;
  if (!files || typeof files !== "object" || Array.isArray(files)) throw new Error(`Invalid asar directory: ${prefix}`);
  for (const [name, raw] of Object.entries(files)) {
    safeArchiveName(name);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error(`Invalid asar entry: ${name}`);
    const info = {...raw, unpacked: unpacked || raw.unpacked === true};
    const rel = prefix ? `${prefix}/${name}` : name;
    if (info.files) {
      if (info.link !== undefined) throw new Error(`Ambiguous asar entry: ${rel}`);
      out.push({rel, info, directory: true});
      walk(info, rel, out, info.unpacked);
    } else out.push({rel, info});
  }
}
function archiveLinkPath(link) {
  if (typeof link !== "string" || !link) throw new Error("Invalid asar link");
  // ASAR link targets are relative to the archive root (not the link's parent).
  const parts = link.replace(/\\/g, "/").split("/");
  for (const part of parts) safeArchiveName(part);
  return parts.join(path.sep);
}

function copyRange(afs, fd, offset, size, outPath, mode = 0o644) {
  const outFs = diskFs();
  const out = outFs.openSync(outPath, "wx", mode);
  try {
    const buf = Buffer.alloc(Math.min(1024 * 1024, Math.max(size, 1)));
    let left = size;
    let pos = offset;
    while (left > 0) {
      const n = afs.readSync(fd, buf, 0, Math.min(buf.length, left), pos);
      if (n <= 0) throw new Error(`asar short read at ${outPath}`);
      let written = 0;
      while (written < n) {
        const bytes = outFs.writeSync(out, buf, written, n - written);
        if (!bytes) throw new Error(`asar short write at ${outPath}`);
        written += bytes;
      }
      pos += n;
      left -= n;
    }
  } finally {
    outFs.closeSync(out);
  }
}

/** Native files marked unpacked live outside the archive body. They must be added to
 * resources/app before the unpacked directory starts. */
export function overlayAsarUnpacked(asarPath, destDir) {
  const outFs = diskFs();
  const unpacked = `${asarPath}.unpacked`;
  if (!destDir) throw new Error("Missing extraction destination");
  try { outFs.lstatSync(unpacked); }
  catch (error) { if (error.code === "ENOENT") return { copied: 0, missing: true }; throw error; }
  assertNoLinkedDescendants(unpacked, unpacked, outFs);
  assertNoLinkedDescendants(destDir, destDir, outFs);
  let copied = 0;
  const walk = (dir) => {
    for (const ent of outFs.readdirSync(dir, { withFileTypes: true })) {
      const from = path.join(dir, ent.name);
      const to = path.join(destDir, path.relative(unpacked, from));
      assertNoLinkedDescendants(unpacked, from, outFs);
      assertNoLinkedDescendants(destDir, to, outFs);
      if (ent.isDirectory()) {
        outFs.mkdirSync(to, { recursive: true });
        walk(from);
      } else if (ent.isFile()) {
        if (outFs.existsSync(to)) continue;
        outFs.mkdirSync(path.dirname(to), { recursive: true });
        outFs.copyFileSync(from, to);
        copied += 1;
      }
    }
  };
  walk(unpacked);
  return { copied };
}

function fileDigest(disk, file, buffer) {
  const fd = disk.openSync(file, "r");
  try {
    const hash = createHash("sha256");
    let bytes;
    while ((bytes = disk.readSync(fd, buffer, 0, buffer.length, null)) > 0) {
      hash.update(buffer.subarray(0, bytes));
    }
    return hash.digest("hex");
  } finally {
    disk.closeSync(fd);
  }
}

function verifyFileDigest(disk, file, digest, buffer) {
  if (fileDigest(disk, file, buffer) !== digest) throw new Error("SHA256 mismatch, file digest does not match");
}

// Diagnostics continue past bad entries, so check parents even if an earlier directory failed.
// Never include an absolute path or an underlying filesystem error message in the report.
function inspectUnpacked(entries, root, disk, buffer) {
  const stale = [];
  for (const { rel, directory, info } of entries) {
    if (directory || info.link !== undefined || !info.unpacked) continue;
    try {
      const file = assertNoLinkedDescendants(root, path.join(root, rel), disk);
      const stat = disk.lstatSync(file);
      const { integrity } = info;
      if (!stat.isFile()) {
        stale.push({ rel, problem: "not-a-file" });
      } else if (!Number.isSafeInteger(info.size) || info.size < 0 ||
        (integrity && (integrity.algorithm !== "SHA256" || !/^[0-9a-f]{64}$/i.test(integrity.hash)))) {
        stale.push({ rel, problem: "invalid-metadata" });
      } else if (stat.size !== info.size) {
        stale.push({ rel, headerSize: info.size, diskSize: stat.size });
      } else if (integrity && fileDigest(disk, file, buffer) !== integrity.hash.toLowerCase()) {
        stale.push({ rel, problem: "hash" });
      }
    } catch (error) {
      stale.push({ rel, problem: error.code === "ENOENT" ? "missing" : "unreadable-or-linked" });
    }
  }
  return stale;
}

/** Read-only inventory for the maintainer tool. A mismatch alone proves nothing about provenance. */
export function scanStaleUnpacked(asarPath) {
  const afs = archiveFs();
  const fd = afs.openSync(asarPath, "r");
  try {
    const { header, headerSha } = readHeader(fd, afs, true);
    const entries = [];
    walk(header, "", entries);
    const stale = inspectUnpacked(entries, `${asarPath}.unpacked`, diskFs(), Buffer.allocUnsafe(256 * 1024));
    return { headerSha, stale };
  } finally { afs.closeSync(fd); }
}

function unpackedDetails(headerSha, stale) {
  const limit = 8;
  const list = stale.slice(0, limit).map(({ rel, problem, headerSize, diskSize }) =>
    problem ? `${rel} (${problem})` : `${rel} (header ${headerSize} B / staged ${diskSize} B)`);
  if (stale.length > limit) list.push(`plus ${stale.length - limit} more`);
  return `. Unlisted header SHA256=${headerSha}; the staging directory has ${stale.length} abnormal unpacked entries: ${list.join("; ")}. ` +
    "Check the installer package integrity and try upgrading the plugin. Maintainers can use scripts/gen-signed-sidecars.mjs to verify against the verified official release packages.";
}

// Read Apple's sealed SHA-256 values BEFORE creating a sibling staging
// directory inside the app. A valid signature on a loose .node alone is
// insufficient: the same signed bundle must also seal the exact archive.
function macBundleDigests(archive, names) {
  const app = path.resolve(archive, "../../..");
  if (!app.endsWith(".app") || path.join(app, "Contents/Resources/app.asar") !== archive)
    throw Error("A complete official .app is required");
  const options = {timeout: 60000, encoding: "utf8", stdio: "pipe"};
  const publisher = 'anchor apple generic and certificate leaf[subject.OU] = "NAN929V4UM"';
  const seal = path.join(app, "Contents/_CodeSignature/CodeResources");
  const disk = diskFs();
  assertNoLinkedDescendants(app, seal, disk);
  const buffer = Buffer.allocUnsafe(256 * 1024);
  const before = fileDigest(disk, seal, buffer);
  execFileSync("/usr/bin/codesign", ["--verify", "--strict", "--deep",
    '-R=' + publisher + ' and identifier "com.deepseek.dsh"', app], options);
  function sealedHash(name) {
    const key = "Print :files2:Resources/" + name + ":hash2";
    const xml = execFileSync("/usr/libexec/PlistBuddy", ["-x", "-c", key, seal], options);
    const hash = xml.match(/<data>\s*([A-Za-z0-9+/]{43}=)\s*<\/data>/)?.[1];
    if (!hash) throw Error("Signature manifest is missing SHA256 for " + name);
    return Buffer.from(hash, "base64").toString("hex");
  }
  const asar = sealedHash("app.asar");
  const files = new Map();
  for (const name of names) {
    const file = assertNoLinkedDescendants(app, path.join(archive + ".unpacked", name), disk);
    execFileSync("/usr/bin/codesign", ["--verify", "--strict", "-R=" + publisher, file], options);
    files.set(name, sealedHash("app.asar.unpacked/" + name));
  }
  verifyFileDigest(disk, seal, before, buffer);
  return {asar, files};
}

// Bind any fallback to one extraction, never populate the global trust table.
// Known builds and archives with no post-sign changes keep the original path.
export async function prepareArchiveVerification(archive) {
  const regular = stage => verifyStagedAsar(archive, stage);
  const target = process.platform + "-" + process.arch;
  if (!["darwin-arm64", "win32-x64"].includes(target) || path.basename(archive) !== "app.asar") return regular;
  const afs = archiveFs();
  const fd = afs.openSync(archive, "r");
  let record;
  try { record = readHeader(fd, afs, true); } finally { afs.closeSync(fd); }
  if (record.signedFiles) return regular;
  const entries = [];
  walk(record.header, "", entries);
  const buffer = Buffer.allocUnsafe(256 * 1024);
  const stale = inspectUnpacked(entries, archive + ".unpacked", diskFs(), buffer);
  if (!stale.length) return regular;
  const expected = ["frame-forwarding", "shared-texture-hop", "shared-texture-ingress"]
    .map(name => "lib/native/" + target + "/" + name + ".node");
  // A change to any other entry, a read error or a new layout requires review.
  if (stale.some(row => row.problem || !expected.includes(row.rel))) return regular;
  const names = stale.map(row => row.rel);
  try {
    const proof = process.platform === "darwin"
      ? macBundleDigests(archive, names)
      : (await import("./windows-runtime-repair.mjs?verification=588")).signedInstallerDigests(archive, names);
    const check = () => verifyFileDigest(afs, archive, proof.asar, buffer);
    check();
    return stage => {
      check();
      verifyManifest(archive, stage, {headerSha:record.headerSha, files:proof.files});
    };
  } catch (cause) {
    throw Error("Unable to verify the new host signature or file ownership; package swap cancelled. " + cause.message +
      unpackedDetails(record.headerSha, stale), {cause});
  }
}

/** Check the complete manifest after copying external unpacked entries and before renaming any live directory. */
export function verifyStagedAsar(asarPath, stage) {
  return verifyManifest(asarPath, stage);
}

function verifyManifest(asarPath, stage, proof) {
  const afs = archiveFs();
  const disk = diskFs();
  const fd = afs.openSync(asarPath, "r");
  try {
    const { header, headerSha, signedFiles: pinned } = readHeader(fd, afs, true);
    if (proof && headerSha !== proof.headerSha) throw Error("The archive was replaced during verification");
    const signedFiles = pinned ?? proof?.files;
    const buffer = Buffer.allocUnsafe(256 * 1024);
    const entries = [];
    walk(header, "", entries);
    if (!disk.lstatSync(stage).isDirectory()) throw new Error("Invalid staging directory");
    // walk emits each parent first. A symlink in place of a directory fails before its children are visited.
    for (const { rel, directory, info } of entries) {
      const file = path.join(stage, rel);
      const source = path.basename(asarPath) + (info.unpacked ? ".unpacked/" : "/") + rel;
      try {
        const stat = disk.lstatSync(file);
        const expected = directory ? "directory" : info.link !== undefined ? "link" : "file";
        const actual = stat.isDirectory() ? "directory" : stat.isSymbolicLink() ? "link" : stat.isFile() ? "file" : "special file";
        if (actual !== expected) {
          throw new Error(`unexpected entry type, expected ${expected}, got ${actual}`);
        }
        if (directory) continue;
        if (info.link !== undefined) {
          if (path.resolve(path.dirname(file), disk.readlinkSync(file)) !== path.resolve(stage, archiveLinkPath(info.link))) {
            throw new Error("unexpected entry link target, link target does not match");
          }
          continue;
        }
        const signedDigest = info.unpacked && signedFiles?.get(rel);
        if (signedDigest) {
          verifyFileDigest(disk, file, signedDigest, buffer);
        } else if (stat.size !== info.size) {
          const reason = `unexpected entry size, expected ${info.size} bytes, actual ${stat.size} bytes`;
          const details = info.unpacked && !signedFiles
            ? unpackedDetails(headerSha, inspectUnpacked(entries, stage, disk, buffer)) : "";
          throw new Error(reason + details);
        } else if (info.unpacked && info.integrity) {
          if (info.integrity.algorithm !== "SHA256" || !/^[0-9a-f]{64}$/i.test(info.integrity.hash)) {
            throw new Error("invalid unpacked integrity, integrity record is invalid");
          }
          verifyFileDigest(disk, file, info.integrity.hash.toLowerCase(), buffer);
        }
      } catch (error) {
        const reason = error.code === "ENOENT" ? "staged entry missing (ENOENT)"
          : error.code ? `staged entry read failed (${error.syscall || "read"} ${error.code})` : error.message;
        throw new Error(`${source} — ${reason}`, { cause: error });
      }
    }
  } catch (error) {
    throw new Error(`Unpacking incomplete, package swap cancelled: ${error.message}`, { cause: error });
  } finally {
    afs.closeSync(fd);
  }
}

function discardDir(dir) {
  if (!dir) return;
  try { removeTreeNoFollowSync(dir, { fs: diskFs() }); } catch { /* leftovers are cleared next time */ }
}

/** Unpacks into a directory beside the target. On failure the half-built copy is deleted and the
 * one in use is left untouched. */
export function extractAsarToSide(asarPath, destDir) {
  const disk = diskFs();
  const usual = `${destDir}.dshpurge-next`;
  // A failed commit may have left the only complete staged copy here, even
  // when the recovery record could not be written.
  // Never take paths from the marker as filesystem instructions.
  disk.mkdirSync(path.dirname(usual), { recursive: true });
  let next;
  if (disk.existsSync(`${destDir}.dshpurge-recover.json`)) {
    next = disk.mkdtempSync(usual + "-");
  } else {
    try {
      disk.mkdirSync(usual);
      next = usual;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      next = disk.mkdtempSync(usual + "-");
    }
  }
  try {
    const count = extractAsar(asarPath, next);
    return { next, count };
  } catch (error) {
    discardDir(next);
    throw error;
  }
}

function restoreFromPrev(fs, destDir, prev) {
  if (!prev || fs.existsSync(destDir)) return false;
  try {
    fs.renameSync(prev, destDir);
    return true;
  } catch {
    return false;
  }
}

/** Only after unpacking completes is the old directory moved aside and the new one put in place.
 * If the swap fails the old directory goes back; if that fails too, recover.json is written and
 * nextDir is kept for the next attempt. */
export function commitExtractedDir(destDir, nextDir) {
  const fs = diskFs();
  if (!nextDir || !fs.existsSync(nextDir)) throw new Error("Unpacked directory does not exist");
  const recover = `${destDir}.dshpurge-recover.json`;
  let prev = "";
  let oldMoved = false;
  let operation = "activate-stage";
  try {
    if (fs.existsSync(destDir)) {
      prev = `${destDir}.dshpurge-prev`;
      if (fs.existsSync(prev)) prev += `-${randomUUID()}`;
      operation = "preserve-current";
      fs.renameSync(destDir, prev);
      oldMoved = true;
      operation = "activate-stage";
    }
    fs.renameSync(nextDir, destDir);
  } catch (cause) {
    const prevRestored = oldMoved && restoreFromPrev(fs, destDir, prev);
    const record = {
      when: new Date().toISOString(), destDir, nextDir, prev: oldMoved ? prev : "", prevRestored,
      operation,
      code: cause.code, syscall: cause.syscall, source: cause.path, destination: cause.dest,
      error: cause.message,
    };
    const temporary = recover + "." + randomUUID();
    let recordError;
    try {
      fs.writeFileSync(temporary, JSON.stringify(record, null, 2), { flag: "wx" });
      fs.renameSync(temporary, recover);
    } catch (error) {
      recordError = error;
      try { fs.unlinkSync(temporary); } catch { /* temporary file may not exist */ }
    }
    const details = recordError ? `recovery record unavailable: ${recordError.message}` : `recover=${recover}`;
    const hint = ["EPERM", "EACCES", "EBUSY"].includes(cause.code)
      ? ". Check whether the reported path is in use and whether the current account may rename that directory; release the contention and retry."
      : "";
    const err = new Error(`commitExtractedDir failed; nextDir kept at ${nextDir}; ${details}; ${cause.message}${hint}`, { cause });
    err.code = cause.code;
    err.keepStage = true;
    if (!recordError) err.recover = recover;
    throw err;
  }
  // A successful rename commits the new directory. Failure to remove an old
  // status file must not send the caller down the rollback path.
  try { fs.unlinkSync(recover); } catch (error) {
    if (error.code !== "ENOENT") process.emitWarning(`Package swap already completed; the old recovery record was not removed: ${error.message}`);
  }
  return { prev };
}

/** The old directory an upgrade script moved aside earlier. Used to put it back when the patches
 * were not fully written. */
export function newestPreservedDir(destDir) {
  const fs = diskFs();
  const parent = path.dirname(destDir);
  const prefix = `${path.basename(destDir)}.dshpurge-prev`;
  let names = [];
  try { names = fs.readdirSync(parent); } catch { return ""; }
  let best = "";
  let bestTime = -1;
  for (const name of names) {
    if (name !== prefix && !name.startsWith(`${prefix}-`)) continue;
    const full = path.join(parent, name);
    let time = 0;
    try { time = fs.statSync(full).mtimeMs; } catch { continue; }
    if (time >= bestTime) {
      best = full;
      bestTime = time;
    }
  }
  return best;
}

/** Puts the directory that was just moved aside back where it was when the patches were not fully
 * written. */
export function restoreExtractedDir(destDir, prev) {
  const fs = diskFs();
  if (!prev || !fs.existsSync(prev)) return false;
  let failed = "";
  if (fs.existsSync(destDir)) {
    failed = `${destDir}.dshpurge-failed-${Date.now()}`;
    fs.renameSync(destDir, failed);
  }
  try {
    fs.renameSync(prev, destDir);
  } catch (error) {
    if (failed && !fs.existsSync(destDir)) {
      try { fs.renameSync(failed, destDir); } catch { /* the old directory is still at prev */ }
    }
    throw error;
  }
  if (failed) {
    try { removeTreeNoFollowSync(failed, { fs }); } catch { /* keeping the bad directory does not affect the copy put back */ }
  }
  return true;
}

export function extractAsar(asarPath, destDir) {
  const afs = archiveFs();
  const fd = afs.openSync(asarPath, "r");
  let count = 0;
  try {
    const { header, dataOffset } = readHeader(fd, afs);
    const entries = [];
    walk(header, "", entries);
    const outFs = diskFs();
    const archiveSize = afs.fstatSync(fd).size;
    // Validate the entire plan before creating any output. No partial-success skip.
    for (const entry of entries) {
      entry.outPath = assertNoLinkedDescendants(destDir, path.resolve(destDir, ...entry.rel.split("/")), outFs);
      const info = entry.info;
      if (typeof info.link === "string") {
        entry.linkPath = assertNoLinkedDescendants(destDir, path.resolve(destDir, archiveLinkPath(info.link)), outFs);
      } else if (!entry.directory && !info.unpacked) {
        const size = info.size;
        const offset = Number(info.offset);
        if (!Number.isSafeInteger(size) || size < 0 || !/^\d+$/.test(String(info.offset))
          || !Number.isSafeInteger(offset) || offset < 0 || offset + size > archiveSize - dataOffset) {
          throw new Error(`Invalid asar data range: ${entry.rel}`);
        }
      }
    }
    outFs.mkdirSync(destDir, { recursive: true });
    for (const entry of entries) {
      const {info, outPath} = entry;
      assertNoLinkedDescendants(destDir, outPath, outFs);
      if (info.unpacked || entry.linkPath) continue;
      if (entry.directory) { outFs.mkdirSync(outPath, {recursive: true}); continue; }
      outFs.mkdirSync(path.dirname(outPath), { recursive: true });
      assertNoLinkedDescendants(destDir, outPath, outFs);
      copyRange(afs, fd, dataOffset + Number(info.offset), info.size, outPath, info.executable ? 0o755 : 0o644);
      count += 1;
    }
    // Create links last: no archive file writes can traverse an archive-created link.
    for (const {outPath, linkPath, info} of entries) {
      if (!linkPath || info.unpacked) continue;
      assertNoLinkedDescendants(destDir, outPath, outFs);
      assertWithinRoots(linkPath, [destDir], outFs);
      outFs.mkdirSync(path.dirname(outPath), {recursive: true});
      outFs.symlinkSync(path.relative(path.dirname(outPath), linkPath), outPath);
    }
  } finally {
    afs.closeSync(fd);
  }
  return count;
}
