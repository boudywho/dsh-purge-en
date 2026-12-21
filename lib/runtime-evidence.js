// Read-only evidence for the status page. This never treats a disk stamp alone
// as proof that the running Host loaded those bytes.

export function processStartedAt(now = Date.now(), uptimeSeconds = process.uptime()) {
  return new Date(Math.round(now - Number(uptimeSeconds || 0) * 1000)).toISOString();
}

/** A boot verification record is valid only in the same process, same version, within a two-second window. */
export function sameObservedProcess(stamp, { version = "", pid = process.pid, startedAt = processStartedAt() } = {}) {
  if (!stamp || stamp.pid !== pid || stamp.version !== version || !stamp.process_started_at) return false;
  const recorded = Date.parse(stamp.process_started_at);
  const current = Date.parse(startedAt);
  return Number.isFinite(recorded) && Number.isFinite(current) && Math.abs(recorded - current) <= 2000;
}

/**
 * Whether a manual apply should write "pending reload", and whether this boot's
 * verification record can be reused. Returns null when nothing actually changed
 * and this process has no boot verification evidence: keep the prior record and
 * never manufacture a false warning or a false green.
 */
export function manualApplyStampPhase({
  shouldRestart = false,
  prior = null,
  version = "",
  pid = process.pid,
  startedAt = processStartedAt(),
} = {}) {
  if (shouldRestart) return "pending-reload";
  if (prior?.phase === "boot-verified" && sameObservedProcess(prior, { version, pid, startedAt })) {
    return "boot-verified";
  }
  return null;
}

/**
 * @param {object} input
 * @param {object|null} input.stamp applied.json fields
 * @param {string} input.loadedVersion version of the plugin module in this process
 * @param {object|null} input.probe current probe.json (with optional echoed_at)
 * @param {number} [input.pid]
 * @param {string} [input.startedAt]
 */
export function buildRuntimeEvidence({ stamp = null, loadedVersion = "", probe = null, pid = process.pid, startedAt = processStartedAt() } = {}) {
  const loaded = { version: String(loadedVersion || ""), pid: Number(pid) || 0, started_at: startedAt };
  const applied = stamp ? {
    version: String(stamp.version || ""),
    sha: String(stamp.sha || ""),
    at: String(stamp.at || ""),
    phase: String(stamp.phase || "legacy"),
    pid: Number(stamp.pid) || 0,
    process_started_at: String(stamp.process_started_at || ""),
  } : null;
  let hostPatches = "not_applied";
  let note = "No apply record found yet.";
  const sameProcess = Boolean(applied && sameObservedProcess(applied, { version: loaded.version, pid: loaded.pid, startedAt }));
  if (applied) {
    if (!loaded.version || applied.version !== loaded.version) {
      hostPatches = "version_mismatch";
      note = `The on-disk apply record is ${applied.version || "unknown"}, but the loaded version is ${loaded.version || "unknown"}; this cannot count as loaded.`;
    } else if (applied.phase === "boot-verified" && sameProcess) {
      hostPatches = "loaded_observed";
      note = "This boot verified that the patches matched the installation before rewriting the host, then recorded that evidence.";
    } else if (applied.phase === "boot-verified") {
      hostPatches = "stale_record";
      note = "This is a boot record from another process; the current process has not re-verified it and cannot show it as loaded this time.";
    } else if (applied.phase === "pending-reload") {
      if (sameProcess) {
        hostPatches = "pending_reload";
        note = "The patches are written to disk, but the current process that wrote them may still run old host code; quit completely, reopen, and verify again.";
      } else {
        hostPatches = "unconfirmed_after_reload";
        note = "This is another process's on-disk apply record with no load verification from this boot; keep checking the patch self-check and do not judge loaded from the record alone.";
      }
    } else {
      hostPatches = "legacy_unverified";
      note = "A legacy apply record has no phase/process evidence; it proves only that a write happened. Quit completely, reopen, and apply again to produce verifiable boot evidence.";
    }
  }
  let probeState = "none";
  let probeNote = "No active probe; start a probe and then confirm the nonce is echoed verbatim in a new reply.";
  if (probe?.nonce) {
    if (probe.echoed_at) {
      probeState = "echoed";
      probeNote = "This probe was observed echoed verbatim in a model reply; that proves the injection reached the model, not that the model will comply.";
    } else {
      probeState = "waiting";
      probeNote = "The probe was created, but no verbatim echo has been observed in a model reply yet.";
    }
  }
  return {
    loaded,
    applied,
    host_patches: { state: hostPatches, note },
    probe: {
      state: probeState,
      active: Boolean(probe?.nonce),
      at: probe?.at ? new Date(Number(probe.at)).toISOString() : "",
      echoed_at: probe?.echoed_at || "",
      echo_pid: Number(probe?.echo_pid) || 0,
      note: probeNote,
    },
  };
}
