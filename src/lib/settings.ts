import { getDb } from "./db";
import { DEFAULT_SETTINGS } from "./constants";
import type { ShopSettings } from "./types";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function deepMerge<T>(base: T, override: unknown): T {
  if (!isPlainObject(override)) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override)) {
    const current = out[key];
    if (isPlainObject(current) && isPlainObject(value)) {
      out[key] = deepMerge(current, value);
    } else if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as T;
}

export async function getSettings(): Promise<ShopSettings> {
  const db = await getDb();
  const row = await db.prepare("SELECT value FROM settings WHERE key = ?").get<{ value: string }>("shop");
  let stored: unknown = {};
  if (row) {
    try {
      stored = JSON.parse(row.value);
    } catch {
      stored = {};
    }
  }
  return deepMerge(DEFAULT_SETTINGS, stored);
}

export async function saveSettings(patch: unknown): Promise<ShopSettings> {
  const current = await getSettings();
  const next = deepMerge(current, patch);
  const db = await getDb();
  await db
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run("shop", JSON.stringify(next));
  return next;
}

export async function getAdminHash(): Promise<string | null> {
  const db = await getDb();
  const row = await db
    .prepare("SELECT value FROM settings WHERE key = ?")
    .get<{ value: string }>("admin_pass_hash");
  return row?.value ?? null;
}

export async function setAdminHash(hash: string): Promise<void> {
  const db = await getDb();
  await db
    .prepare(
      "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
    )
    .run("admin_pass_hash", hash);
}
