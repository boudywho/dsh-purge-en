import {
  h,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "../shared/react.js";
import { apiJson } from "../api/client.js";
import { Btn } from "./primitives.js";
import { Switch } from "./patch-status.js";
import { useCurrentSessionId } from "../state/session-context.js";

// Settings and the session overlay live in different React roots.
const modeListeners = new Set();

export function guardFailureLabel(value) {
  if (value === "content_filter") return "Provider content_filter";
  if (value === "CONTENT_REFUSED") return "CONTENT_REFUSED";
  return "Unknown content block";
}

export function formatGuardDuration(ms) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "0.0 s";
  if (n < 60000) return (n / 1000).toFixed(1) + " s";
  const minutes = Math.floor(n / 60000);
  const seconds = Math.round((n % 60000) / 1000);
  return minutes + " min " + seconds + " s";
}

function structureText(record) {
  const structure = record?.structure_summary || {};
  const roles = structure.messages_by_role || {};
  return (
    "Structure: steps " +
    (structure.steps_started ?? 0) +
    " · messages user " +
    (roles.user ?? 0) +
    " / assistant " +
    (roles.assistant ?? 0) +
    " / tool " +
    (roles.tool ?? 0) +
    " · tool calls completed " +
    (structure.tool_calls_completed ?? 0) +
    " / pending " +
    (structure.pending_tool_calls ?? 0)
  );
}

function useGuardStatus(pollMs = 0, sessionId = "") {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  const request = useRef(0);
  const load = useCallback(() => {
    const id = ++request.current;
    const init = sessionId
      ? { headers: { "X-Purge-Session": encodeURIComponent(sessionId) } }
      : undefined;
    return apiJson("/dsh-purge/compaction-guard", init)
      .then((result) => {
        if (mounted.current && id === request.current) {
          setData(result);
          setError("");
        }
        return result;
      })
      .catch((e) => {
        if (mounted.current && id === request.current) {
          setData(null);
          setError(String((e && e.message) || e));
        }
        return null;
      });
  }, [sessionId]);
  useEffect(() => {
    mounted.current = true;
    load();
    if (sessionId) modeListeners.add(load);
    return () => {
      mounted.current = false;
      modeListeners.delete(load);
    };
  }, [load, sessionId]);
  const enabled = data?.mode === "fallback" || data?.mode === "observe";
  useEffect(() => {
    if (!pollMs || !enabled) return;
    const timer = setInterval(load, pollMs);
    return () => clearInterval(timer);
  }, [load, pollMs, enabled]);
  return { data, setData, error, reload: load };
}

function guardPost(body) {
  return apiJson("/dsh-purge/compaction-guard", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function CompactionGuardNotice() {
  const sessionId = useCurrentSessionId();
  // Remount on selection changes so stale responses cannot cross sessions.
  return sessionId ? h(SessionNotice, { key: sessionId, sessionId }) : null;
}

function SessionNotice({ sessionId }) {
  const { data } = useGuardStatus(6000, sessionId);
  const [muted, setMuted] = useState(false);
  const nearLimit =
    data?.pressure && data.pressure.used >= data.pressure.limit * 0.9;
  useEffect(() => {
    if (!nearLimit) setMuted(false);
  }, [nearLimit]);
  if (!muted && nearLimit && data?.mode === "fallback")
    return h(
      "div",
      { className: "dshpp-cg-notice", role: "status" },
      h(
        "div",
        { className: "dshpp-cg-card" },
        pressureText(data.pressure),
        " ",
        h(Btn, { tiny: true, onClick: () => setMuted(true) }, "Dismiss"),
      ),
    );
  return null;
}

function pressureText(pressure) {
  if (!pressure) return "";
  const { used, limit } = pressure;
  return (
    "Context estimate used " +
    Math.floor((used * 100) / limit) +
    "%, about " +
    Math.max(0, limit - used).toLocaleString() +
    " / " +
    limit.toLocaleString() +
    " tokens left."
  );
}

function ActiveSessionInfo({ sessionId }) {
  const { data, error } = useGuardStatus(6000, sessionId);
  if (!data && !error) return null;
  const explanation = {
    committed: "DSH wrote this local summary into the original session.",
    pending: "Local summary generated; waiting for DSH to confirm.",
    empty:
      "No body text suitable for an excerpt was found; the original compaction error is kept.",
    failed:
      "DSH did not confirm the local summary write. Check the host compaction error.",
  }[data?.localResult];
  return h(
    "p",
    { className: "dshpp-cg-note", role: "status" },
    error ||
      pressureText(data?.pressure) ||
      "No context estimate is available for this session yet.",
    data?.mode === "fallback" &&
      !data.fallbackAvailable &&
      data.presetSupport === false
      ? "The current preset exposes no local fallback interface, so native compaction stays in use."
      : null,
    explanation,
  );
}

export function CompactionGuardSection({ active, children }) {
  const sessionId = useCurrentSessionId();
  const { data, setData, error, reload } = useGuardStatus();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const mode = data?.mode;
  const fallback = mode === "fallback";
  const observe = mode === "observe";

  const save = async (body) => {
    if (busy) return;
    setBusy(true);
    setFailure("");
    try {
      const result = await guardPost(body);
      if (body.op === "mode") {
        if (result?.mode !== body.value)
          throw Error(
            "The host did not confirm the compaction setting; refresh to verify.",
          );
        setData(result);
        for (const load of modeListeners) load();
      } else await reload();
    } catch (e) {
      setFailure(e?.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  return h(
    "div",
    { className: "dshpp-cg-section" },
    data &&
      h(Switch, {
        on: fallback,
        busy,
        label: "Automatic fallback (local)",
        hintTitle: "Context compaction",
        hint: "DSH compacts normally first. Only when a summary is refused, the context exceeds the window, or summary output hits the limit does it try a local excerpt. Excerpts may lose detail; they are saved in the original session and used for subsequent requests.",
        desc: fallback
          ? data.fallbackAvailable || data.fallbackPerPreset
            ? "Try to continue in the original session when native compaction fails. Excerpts are used for subsequent requests and may miss details."
            : "The current host has no fallback interface available; native compaction stays in use."
          : "DSH compacts context by default. When enabled, a refused or over-limit summary tries a local excerpt without calling another model.",
        chip: fallback
          ? "On"
          : observe
            ? "Fallback off · diagnostics on"
            : "Off",
        onToggle: () =>
          save({ op: "mode", value: fallback ? "off" : "fallback" }),
      }),
    (error || failure || data?.warning) &&
      h(
        "p",
        { role: "alert", className: "dshpp-cg-error" },
        failure || error || data.warning,
        " ",
        h(
          Btn,
          {
            tiny: true,
            disabled: busy,
            onClick: () => {
              setFailure("");
              reload();
            },
          },
          "Refresh",
        ),
      ),
    active &&
      sessionId &&
      (fallback || observe) &&
      h(ActiveSessionInfo, { key: sessionId + mode, sessionId }),
    h(
      "details",
      null,
      h("summary", null, "Advanced options"),
      data &&
        h(
          "div",
          { className: "dshpp-cg-diagnostics" },
          h(
            "label",
            null,
            h("input", {
              type: "checkbox",
              checked: observe,
              disabled: busy,
              onChange: () =>
                save({ op: "mode", value: observe ? "off" : "observe" }),
            }),
            " Record compaction failures only",
          ),
          h(
            "p",
            { className: "dshpp-cg-note" },
            "Records only the summary refusal reason, count, duration and message counts; no body text is stored. Mutually exclusive with automatic fallback.",
          ),
          observe &&
            h(
              Btn,
              { tiny: true, disabled: busy, onClick: reload },
              "Refresh records",
            ),
          observe &&
            !data.warning &&
            !data.sessions?.length &&
            h("p", null, "No summary refusals recorded yet."),
          observe &&
            data.sessions?.map((row) =>
              h(
                "div",
                { className: "dshpp-cg-row", key: row.key },
                h(
                  "strong",
                  null,
                  guardFailureLabel(row.failure_class),
                  " · failures ",
                  String(row.failed_compactions),
                  " · ",
                  formatGuardDuration(row.failed_duration_ms),
                ),
                h("p", { className: "dshpp-cg-note" }, structureText(row)),
                h(
                  Btn,
                  {
                    tiny: true,
                    disabled: busy,
                    onClick: () => save({ op: "reset", key: row.key }),
                  },
                  "Clear this record",
                ),
              ),
            ),
        ),
      children,
    ),
  );
}
