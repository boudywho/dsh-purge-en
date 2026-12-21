import path from "node:path";
import {fork} from "node:child_process";
import {fileURLToPath} from "node:url";
import {desktopResourcesForHost} from "./instance.js";
import {windowsDesktopPaths} from "./windows-runtime-paths.mjs";
import {runtimeIssue} from "./windows-runtime-check.mjs";
import {manualApplyProfileError} from "./manual-apply-profile.js";

const key = Symbol.for("dsh-purge.windows-runtime-job");
export const repairJob = () => globalThis[key] || null;

// Only a confirmed owner action on the selected Desktop may start the worker.
// Retain the job through panel reloads and browser disconnects.
export function startRepair(state, version) {
  const profileError = manualApplyProfileError(state);
  if (profileError) throw Error(profileError);
  const exe = state.desktop_exe;
  const selected = desktopResourcesForHost(state.ai_base) || (!state.ai_base && exe && path.join(path.dirname(exe),"resources"));
  if (process.platform !== "win32" || !exe || !selected ||
      path.basename(exe).toLowerCase() !== "deepseek harness.exe")
    throw Error("Could not verify the current Windows desktop instance; stopped");
  const {resources} = windowsDesktopPaths(selected,exe);
  const issue = runtimeIssue(state);
  if (!issue?.repairable || issue.version !== version || repairJob()?.running)
    throw Error(issue?.error || "Runtime state changed; re-check");
  const child = fork(fileURLToPath(new URL("./windows-runtime-worker.mjs",import.meta.url)),
    [resources,state.dsh_home,version],{execArgv:[],windowsHide:true,silent:true,
      env:{...process.env,ELECTRON_RUN_AS_NODE:"1"}});
  const job = globalThis[key] = {running:true,step:"Preparing runtime repair…"};
  let stderr = "", result, failure;
  child.stdout.resume();
  child.stderr.on("data",chunk=>{stderr=(stderr+chunk).slice(-1200);});
  child.on("message",msg=>{
    if (msg.step) job.step=msg.step;
    if (msg.result) result=msg.result;
    if (msg.error) failure=msg.error;
  });
  child.once("error",error=>{failure=error.message;});
  child.once("close",code=>{
    job.running=false;
    if (code===0 && result && !failure) job.result=result;
    else job.error=failure || "Runtime repair helper stopped, exit code " + code + " " + stderr;
  });
  return job;
}
