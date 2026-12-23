import path from "node:path";
import {diskFs} from "./extract-asar.js";

// A package manager can alias the *installation* directory (Scoop's current).
// Never equate installations by version or by the name of the executable.
// Resolve disk paths only up to resources, never virtual entries inside ASAR.
export function physicalResources(directory, io = diskFs()) {
  if (!path.isAbsolute(directory) || path.basename(directory).toLowerCase() !== "resources" ||
      !io.lstatSync(directory).isDirectory()) {
    throw Error("Desktop resources path is not a standalone directory " + directory);
  }
  return io.realpathSync(directory);
}

export function windowsDesktopPaths(directory, exe, io = diskFs()) {
  const resources = physicalResources(directory, io);
  if (!path.isAbsolute(exe) || !io.lstatSync(exe).isFile()) throw Error("Invalid desktop executable path " + exe);
  const physicalExe = io.realpathSync(exe);
  if (path.relative(resources, path.join(path.dirname(physicalExe), "resources"))) {
    throw Error("The current desktop does not match the selected target; stopped. Check the desktop executable and resources directory " + physicalExe + " / " + resources);
  }
  return {resources, exe:physicalExe};
}
