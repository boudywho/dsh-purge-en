// This module runs in an isolated helper. The browser never provides a path,
// URL, checksum, process name or command. No installer is executed.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
import {assertNoLinkedDescendants} from "./path-boundary.js";
import {removeTreeNoFollowSync} from "./remove-tree.js";
import {requestUpdate} from "./update-http.js";
import {patchOfficialCliCmdText} from "./desktop.js";
import {desktopIdentity} from "./desktop-identity.js";
import {siblingCliText} from "./desktop-runtime.mjs?guard=280-1";
import {windowsRuntimes} from "./windows-runtime-releases.mjs";
import {runtimeVersion, inspectRuntime, repairLock, sha256} from "./windows-runtime-check.mjs";

const stat = file => fs.lstatSync(file,{throwIfNoEntry:false});
export function runtimeTreeDigest(root) {
  const hash = createHash("sha256");
  function visit(dir, prefix) {
    if (!fs.lstatSync(dir).isDirectory()) throw Error("Runtime directory is not a valid directory: " + dir);
    for (const name of fs.readdirSync(dir).sort()) {
      const file = path.join(dir,name);
      const entry = fs.lstatSync(file);
      if (entry.isDirectory()) visit(file,prefix + name + "/");
      else if (entry.isFile() && entry.nlink === 1)
        hash.update(prefix + name + "\0" + entry.size + "\0").update(fs.readFileSync(file));
      else throw Error("Runtime contains a non-regular file or link: " + file);
    }
  }
  visit(root,"");
  return hash.digest("hex");
}

function systemTool(name) {
  return path.join(process.env.SystemRoot,"System32",name);
}

function verifyPublisher(file) {
  const command = `$ErrorActionPreference = 'Stop'
$env:PSModulePath = Join-Path $PSHOME 'Modules'
$s = Get-AuthenticodeSignature -FilePath $env:PURGE_VERIFY_FILE
if ($s.Status -ne 'Valid' -or $s.SignerCertificate.GetNameInfo('SimpleName',$false) -ne 'Hangzhou DeepSeek Artificial Intelligence Co., Ltd.') { exit 1 }`;
  try {
    execFileSync(systemTool("WindowsPowerShell/v1.0/powershell.exe"),
      ["-NoProfile","-NonInteractive","-Command",command],
      {env:{...process.env,PURGE_VERIFY_FILE:file},windowsHide:true,timeout:90000,stdio:"pipe"});
  } catch (error) {
    throw Error("Official installer signature or publisher verification failed; make sure Windows can verify signatures. " + (error.code || error.status));
  }
}

const pinnedInstallers = spec => [spec, ...(spec.alternateInstallers || [])];

function localInstallers(version) {
  const file = "deepseek-harness-" + version + "-win-x64.exe";
  return [
    path.join(os.homedir(),"Downloads",file),
    ...["dsh-desktop-updater","deepseek-harness-updater","@deepseek-aidsh-desktop-updater"].map(folder =>
      path.join(process.env.LOCALAPPDATA || path.join(os.homedir(),"AppData/Local"),folder,"pending",file)),
  ];
}

// For unlisted builds only, the signed installer must contain the very same
// archive. Never authorize a runtime repair from this evidence. Accept only
// the existing NSIS layout and keep the entire 7z stream inside signed data.
function signedPayload(bytes) {
  const pe = bytes.readUInt32LE(60);
  const optional = pe + 24;
  const format = bytes.readUInt16LE(optional);
  if (bytes.readUInt32LE(pe) !== 0x4550 || ![0x10b,0x20b].includes(format))
    throw Error("Unrecognizable Windows installer layout");
  const security = optional + (format === 0x10b ? 96 : 112) + 4 * 8;
  const limit = bytes.readUInt32LE(security);
  const offset = bytes.indexOf(Buffer.from("377abcaf271c","hex"));
  if (limit + bytes.readUInt32LE(security + 4) !== bytes.length ||
      offset < security + 8 || offset > 8 * 1024 * 1024 || offset + 32 >= limit)
    throw Error("Cannot verify the archive location inside the installer");
  const end = BigInt(offset + 32) + bytes.readBigUInt64LE(offset+12) + bytes.readBigUInt64LE(offset+20);
  if (end > BigInt(limit)) throw Error("The archive inside the installer exceeds the signed payload range");
  return bytes.subarray(offset, Number(end));
}

export function signedInstallerDigests(archive, names) {
  const version = runtimeVersion(path.dirname(archive));
  if (!/^\d+\.\d+\.\d+(?:-[a-z]+\.\d+)?$/.test(version) ||
      names.some(name => !/^lib\/native\/win32-x64\/[a-z-]+\.node$/.test(name)))
    throw Error("Cannot verify the desktop version or native module paths");
  const candidates = localInstallers(version);
  const source = candidates.find(file => stat(file));
  if (!source) throw Error("Place the same-version official signed installer in the download directory and retry: " + path.basename(candidates[0]));
  const entry = stat(source);
  if (!entry.isFile() || entry.size > 512 * 1024 * 1024) throw Error("Abnormal local installer: " + source);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "purge-signed-"));
  try {
    const copy = path.join(root,"installer.exe");
    fs.copyFileSync(source,copy,fs.constants.COPYFILE_EXCL);
    verifyPublisher(copy);
    const payload = path.join(root,"app.7z");
    fs.writeFileSync(payload,signedPayload(fs.readFileSync(copy)),{flag:"wx"});
    // Read only fixed members to stdout. No archive-supplied path is written.
    const digest = (name, maxBuffer) => sha256(execFileSync(systemTool("tar.exe"),
      ["-xOf",payload,"resources/" + name],
      {cwd:root, windowsHide:true, timeout:120000, maxBuffer, stdio:"pipe"}));
    const asar = digest("app.asar",512 * 1024 * 1024);
    const files = new Map(names.map(name => [name, digest("app.asar.unpacked/" + name,16 * 1024 * 1024)]));
    return {asar, files};
  } finally {
    removeTreeNoFollowSync(root,{fs});
  }
}

async function obtainInstaller(version, spec, progress) {
  const file = "deepseek-harness-" + version + "-win-x64.exe";
  for (const candidate of localInstallers(version)) {
    const entry = stat(candidate);
    if (!entry) continue;
    if (!entry.isFile() || !pinnedInstallers(spec).some(record => entry.size === record.size)) throw Error("Local installer with the same name does not match; verify it and retry: " + candidate);
    return fs.readFileSync(candidate);
  }
  progress("Downloading the matching signed installer from DeepSeek…");
  const url = "https://download.deepseek.com/dsh-desk/bin/win-x64/" + spec.channel + file;
  const result = await requestUpdate(url,{authoritative:true,allowedHosts:new Set(["download.deepseek.com"]),
    maxBytes:spec.size,timeout:300000});
  return result.body;
}

export async function extractVerifiedRuntime(root, version, progress) {
  const spec = windowsRuntimes.get(version);
  const bytes = await obtainInstaller(version,spec,progress);
  progress("Verifying the full installer and publisher signature…");
  const hash = sha256(bytes);
  const payload = pinnedInstallers(spec).find(record => record.size === bytes.length && record.installer === hash);
  if (!payload)
    throw Error("Installer SHA256 does not match the verified Windows x64 release; stopped");
  const installer = path.join(root,"installer.exe");
  fs.writeFileSync(installer,bytes,{flag:"wx"});
  verifyPublisher(installer);
  const archive = path.join(root,"runtime.7z");
  fs.writeFileSync(archive,bytes.subarray(payload.offset,payload.offset+payload.length),{flag:"wx"});
  progress("Extracting and verifying Node, pnpm, Python, and the desktop CLI…");
  execFileSync(systemTool("tar.exe"),["-xf",archive,"-C",root,"resources/runtime"],
    {cwd:root,windowsHide:true,timeout:240000,stdio:"pipe"});
}

function checkStage(root, version, digest) {
  const runtime = assertNoLinkedDescendants(root,path.join(root,"runtime"));
  if (runtimeTreeDigest(runtime) !== digest) throw Error("Runtime file list or full SHA256 does not match: " + runtime);
  const problem = inspectRuntime(root,version,null,"x64");
  if (problem) throw Error(problem.error);
}

// Only the direct, recognized primary-runtime junction may be archived. Never
// recurse through that entry or an unknown nested junction.
function inspectPrevious(runtime, target) {
  const primary = path.join(runtime,"primary-runtime");
  const check = dir => {
    if (!fs.lstatSync(dir).isDirectory()) throw Error("Original runtime path is not a real directory: " + dir);
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir,name);
      const info = fs.lstatSync(file);
      if (info.isDirectory()) check(file);
      else if (!info.isFile() && !(file === primary && target && info.isSymbolicLink() && fs.readlinkSync(file) === target))
        throw Error("Original runtime contains an unrecognized link or file; stopped: " + file);
    }
  };
  check(runtime);
}

// Move the old directory as a unit, outside the installation and on the same
// volume. Never clean up the backup on a failed rollback.
export function publishRuntime(resources, root, issue, verify) {
  const runtime = path.join(resources,"runtime");
  const staged = path.join(root,"resources/runtime");
  const previous = path.join(root,"previous");
  const original = stat(runtime);
  if (original) inspectPrevious(runtime,issue.target);
  if (stat(previous)) throw Error("Backup directory already exists: " + previous);
  let moved = false, published = false;
  try {
    if (original) { fs.renameSync(runtime,previous); moved = true; }
    fs.renameSync(staged,runtime);
    published = true;
    verify(runtime);
    if (issue.target) {
      const old = path.join(previous,"primary-runtime");
      if (!fs.lstatSync(old).isSymbolicLink() || fs.readlinkSync(old) !== issue.target)
        throw Error("Original junction changed; repair cancelled: " + old);
      fs.writeFileSync(path.join(root,"previous-link.json"),JSON.stringify({target:issue.target}),{flag:"wx"});
      // Only after complete verification. Never delete the external data.
      fs.unlinkSync(old);
    }
    return moved ? previous : null;
  } catch (error) {
    try {
      if (published) fs.renameSync(runtime,staged);
      if (moved) fs.renameSync(previous,runtime);
      const restored = stat(runtime);
      if (original ? !restored || restored.ino !== original.ino || restored.dev !== original.dev : restored)
        throw Error("Original directory verification failed");
      if (issue.target && fs.readlinkSync(path.join(runtime,"primary-runtime")) !== issue.target)
        throw Error("Original junction verification failed");
    } catch (rollback) {
      throw Object.assign(Error(error.message + ". Rollback failed; state preserved at " + root + "; " + rollback.message),
        {preserveStage:true});
    }
    throw Error(error.message + ". Original runtime state was preserved");
  }
}

export async function repairWindowsRuntime(resources,home,version,progress=()=>{}) {
  const spec = windowsRuntimes.get(version);
  if (process.platform !== "win32" || process.arch !== "x64" || !spec) throw Error("Unsupported desktop version or architecture");
  const install = path.dirname(resources);
  assertNoLinkedDescendants(install,resources);
  const lock = repairLock(resources);
  const inspect = () => {
    assertNoLinkedDescendants(install,resources);
    if (desktopIdentity(resources)?.kind !== "bundled-host" || runtimeVersion(resources) !== version)
      throw Error("Desktop version or install location changed; stopped");
    const issue = inspectRuntime(resources,version,home);
    if (!issue?.repairable) throw Error(issue?.error || "Runtime has already been restored; re-check");
    return issue;
  };
  const issue = inspect();
  const parent = path.dirname(install);
  if (!fs.lstatSync(parent).isDirectory()) throw Error("Cannot safely create a same-drive backup: " + parent);
  const root = fs.mkdtempSync(path.join(parent,".purge-repair-"));
  try { fs.writeFileSync(lock,root,{flag:"wx"}); }
  catch (error) { fs.rmdirSync(root); throw error; }
  let result, failure;
  const warnings = [];
  try {
    progress("Checking the local installer…");
    await extractVerifiedRuntime(root,version,progress);
    checkStage(path.join(root,"resources"),version,spec.tree);
    if (JSON.stringify(inspect()) !== JSON.stringify(issue)) throw Error("Runtime state changed; re-check");
    progress("Backing up the old directory and re-verifying the repair…");
    const backup = publishRuntime(resources,root,issue,()=>{
      checkStage(resources,version,spec.tree);
      const cli = path.join(resources,"app/dsh/node_modules/@deepseek-ai/dsh-desktop-host/lib/cli.js");
      if (!stat(path.join(resources,"app.asar"))) {
        assertNoLinkedDescendants(resources,cli);
        siblingCliText(fs.readFileSync(cli,"utf8"),false,cli);
        const shim = path.join(resources,"runtime/cli/bin/dsh.cmd");
        const updated = patchOfficialCliCmdText(fs.readFileSync(shim,"utf8"));
        if (!updated.changed && !updated.already) throw Error("Could not verify the repaired desktop entry point: " + shim);
        if (updated.changed) fs.writeFileSync(shim,updated.text);
        if (fs.readFileSync(shim,"utf8") !== updated.text) throw Error("Desktop entry point write is incomplete: " + shim);
      }
    });
    result = {backup,version};
  } catch (error) {
    failure = error;
  } finally {
    // Preserve previous/ and any recovery evidence, even on rollback failure.
    for (const item of ["installer.exe","runtime.7z","resources"]) {
      if (failure?.preserveStage && item === "resources") continue;
      const file = path.join(root,item);
      try { if (stat(file)) removeTreeNoFollowSync(file); }
      catch (error) { warnings.push("Failed to clean temporary file " + file + " " + error.message); }
    }
    try { if (!fs.readdirSync(root).length) fs.rmdirSync(root); }
    catch (error) { warnings.push("Could not clean the staging directory: " + error.message); }
    try { fs.unlinkSync(lock); }
    catch (error) { warnings.push("Could not clean the repair lock: " + error.message); }
  }
  if (failure) {
    if (warnings.length) failure.message += ". " + warnings.join(". ");
    throw failure;
  }
  return {...result,warnings};
}
