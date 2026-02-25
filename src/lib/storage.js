import { normalizeHistoryEntry } from "./entrySchema";

const HISTORY_KEY = "placement_history_v1";
const SELECTED_ID_KEY = "placement_selected_result_id_v1";

function readHistoryRaw() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return { ok: true, value: [] };
    return { ok: true, value: JSON.parse(raw) };
  } catch {
    return { ok: false, value: [] };
  }
}

function writeHistory(entries) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

export function getHistoryState() {
  const parsed = readHistoryRaw();
  if (!parsed.ok) return { entries: [], hasCorrupted: true };
  if (!Array.isArray(parsed.value)) return { entries: [], hasCorrupted: true };

  let hasCorrupted = false;
  const entries = parsed.value
    .map((entry) => {
      const normalized = normalizeHistoryEntry(entry);
      if (!normalized) hasCorrupted = true;
      return normalized;
    })
    .filter(Boolean);

  return { entries, hasCorrupted };
}

export function getHistory() {
  return getHistoryState().entries;
}

export function saveHistoryEntry(entry) {
  const normalized = normalizeHistoryEntry(entry);
  if (!normalized) return false;
  const { entries } = getHistoryState();
  const updated = [normalized, ...entries];
  writeHistory(updated);
  setSelectedResultId(normalized.id);
  return true;
}

export function updateHistoryEntry(id, updater) {
  const { entries } = getHistoryState();
  let changed = false;
  const updated = entries.map((entry) => {
    if (entry.id !== id) return entry;
    changed = true;
    const next = typeof updater === "function" ? updater(entry) : { ...entry, ...updater };
    return normalizeHistoryEntry(next) || entry;
  });
  if (changed) writeHistory(updated);
  return changed;
}

export function setSelectedResultId(id) {
  localStorage.setItem(SELECTED_ID_KEY, id || "");
}

export function getSelectedResultId() {
  return localStorage.getItem(SELECTED_ID_KEY) || "";
}

export function getResultById(id) {
  return getHistory().find((item) => item.id === id) || null;
}

export function getLatestResult() {
  return getHistory()[0] || null;
}
