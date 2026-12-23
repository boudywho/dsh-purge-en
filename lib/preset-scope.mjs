// Only identifiers are saved. Names and order belong to the live DSH registry.
const modes = new Set(["all", "exclude", "allowlist"]);

export function scopeMode(config) {
  const mode = config?.presetMode;
  if (mode === undefined) {
    if (Object.hasOwn(config || {}, "includePresets")) return "allowlist";
    return ids(config?.excludePresets).length ? "exclude" : "all";
  }
  // Never turn an unreadable selection into "all".
  return modes.has(mode) ? mode : "invalid";
}

export function runtimeOnly(config) {
  return !["all", "exclude"].includes(scopeMode(config));
}

function ids(value, lower = false) {
  const items = Array.isArray(value) ? value : [];
  const names = items
    .filter((id) => typeof id === "string" && id.trim())
    .map((id) => id.trim());
  return [...new Set(lower ? names.map((id) => id.toLowerCase()) : names)];
}

export function presetScope(config) {
  return {
    presetMode: scopeMode(config),
    includePresets: ids(config?.includePresets),
    excludePresets: ids(config?.excludePresets, true),
  };
}

export function scopeRevision(config) {
  const { presetMode, includePresets, excludePresets } = presetScope(config);
  return JSON.stringify([
    presetMode,
    includePresets.sort(),
    excludePresets.sort(),
  ]);
}

export function presetDecision(config, raw) {
  const mode = scopeMode(config);
  const id = String(raw || "").trim();
  if (mode === "allowlist" || mode === "invalid") {
    const allowed =
      mode === "allowlist" &&
      id !== "" &&
      ids(config?.includePresets).includes(id);
    return { preset: id, unknown: !id, excluded: !!id && !allowed };
  }
  const preset = id.toLowerCase();
  const ignored = mode === "exclude" ? ids(config?.excludePresets, true) : [];
  return {
    preset,
    unknown: !preset && ignored.length > 0,
    excluded: !!preset && ignored.includes(preset),
  };
}

function label(value) {
  if (typeof value === "string") return value.trim();
  if (value && typeof value === "object")
    return label(value["zh-CN"] || value.zh || value.en);
  return "";
}

export async function listPresets(ctx) {
  const registry =
    typeof ctx.get === "function" ? ctx.get("agentPresets") : ctx.agentPresets;
  if (!registry) throw Error("DSH Agent preset service is not ready yet; refresh later.");
  const result =
    typeof registry.remoteExportList === "function"
      ? await registry.remoteExportList()
      : await registry.list?.();
  const rows = Array.isArray(result) ? result : result?.presets;
  if (!Array.isArray(rows)) throw Error("DSH did not return a valid Agent preset list.");
  const seen = new Set();
  return rows.map((row) => {
    const id = typeof row?.id === "string" ? row.id.trim() : "";
    if (!id || seen.has(id))
      throw Error("Preset IDs returned by DSH are missing or duplicated; refresh and retry.");
    seen.add(id);
    return {
      id,
      name: label(row.name) || id,
      isDefault: row.isDefault === true || registry.defaultId === id,
      broken: row.broken
        ? label(row.broken?.message || row.broken) || "DSH could not load this preset"
        : "",
    };
  });
}

// Check the saved revision again inside configEditor.edit. An older page
// must not implicitly undo a selection saved by another open settings page.
export function scopePatch(current, body, rows) {
  if (!modes.has(body?.presetMode) || typeof body.base !== "string")
    throw Error("Invalid preset mode; refresh.");
  if (scopeRevision(current) !== body.base)
    throw Error("Another page changed the preset scope; refresh and retry.");
  const mode = body.presetMode;
  if (mode === "all") return { presetMode: mode };
  const key = mode === "allowlist" ? "includePresets" : "excludePresets";
  const lower = mode === "exclude";
  const selected = ids(body[key], lower);
  if (!Array.isArray(body[key]) || selected.length !== body[key].length)
    throw Error("The selection contains invalid or duplicate preset IDs; not saved.");
  const saved = new Set(presetScope(current)[key]);
  const available = new Set(
    ids(
      rows.filter((row) => !row.broken).map((row) => row.id),
      lower,
    ),
  );
  if (selected.some((id) => !saved.has(id) && !available.has(id)))
    throw Error("A selected preset was removed or failed to load; refresh the list and retry.");
  return { presetMode: mode, [key]: selected };
}

export const sharedWriteError =
  "Allowlist mode runs session features only for the checked presets; writing host patches shared by all presets was blocked.";
