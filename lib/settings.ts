import { db } from "./db";

/** Pengaturan situs yang bisa diubah dari /admin (menimpa environment variable). */
export const SETTING_KEYS = ["legalName", "nib", "address", "email", "whatsapp", "hours"] as const;
export type SettingKey = (typeof SETTING_KEYS)[number];

let cache: { at: number; values: Partial<Record<SettingKey, string>> } | null = null;
const TTL_MS = 5_000;

function load() {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.values;
  const values: Partial<Record<SettingKey, string>> = {};
  try {
    const rows = db().prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
    for (const r of rows) if ((SETTING_KEYS as readonly string[]).includes(r.key)) values[r.key as SettingKey] = r.value;
  } catch {
    // DB belum tersedia (mis. saat build) → pakai env/bawaan
  }
  cache = { at: Date.now(), values };
  return values;
}

export const getSetting = (key: SettingKey) => load()[key]?.trim() || "";
export const getAllSettings = () => ({ ...load() });

export function saveSettings(values: Partial<Record<SettingKey, string>>) {
  const d = db();
  const up = d.prepare(
    "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')",
  );
  const del = d.prepare("DELETE FROM settings WHERE key = ?");
  d.transaction(() => {
    for (const k of SETTING_KEYS) {
      if (!(k in values)) continue;
      const v = values[k]?.trim() ?? "";
      if (v) up.run(k, v); else del.run(k);
    }
  })();
  cache = null;
}
