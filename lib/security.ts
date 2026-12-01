import crypto from "node:crypto";
import { db } from "./db";

/** Rate limiter sederhana in-memory (per proses). Untuk multi-instance, ganti dengan Redis. */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  b.count++;
  if (buckets.size > 10_000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
  return b.count <= limit;
}

export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";

// ===== Sesi admin (cookie bertanda tangan HMAC) =====
export const ADMIN_COOKIE = "zde_admin";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

const sessionSecret = () => process.env.SESSION_SECRET || "";

export function createSession() {
  const exp = Date.now() + SESSION_TTL_MS;
  const sig = crypto.createHmac("sha256", sessionSecret()).update(String(exp)).digest("base64url");
  return `${exp}.${sig}`;
}

export function verifySession(token: string | undefined) {
  if (!token || !sessionSecret()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = crypto.createHmac("sha256", sessionSecret()).update(exp).digest("base64url");
  return expected.length === sig.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

// ===== Password admin =====
// Password yang diganti dari /admin → Pengaturan (hash scrypt di DB) mengalahkan ADMIN_PASSWORD di env.
const PW_KEY = "admin_password_hash";
export const MIN_ADMIN_PASSWORD = 12;

function storedHash(): string | null {
  try {
    return (db().prepare("SELECT value FROM settings WHERE key = ?").get(PW_KEY) as { value: string } | undefined)?.value ?? null;
  } catch {
    return null;
  }
}

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 32);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export function verifyPasswordHash(pw: string, stored: string) {
  const [alg, salt, key] = stored.split("$");
  if (alg !== "scrypt" || !salt || !key) return false;
  const expected = Buffer.from(key, "base64url");
  const actual = crypto.scryptSync(pw, Buffer.from(salt, "base64url"), expected.length);
  return crypto.timingSafeEqual(actual, expected);
}

const envPassword = () => process.env.ADMIN_PASSWORD || "";

export const adminPasswordSource = (): "admin" | "env" | "none" =>
  storedHash() ? "admin" : envPassword().length >= MIN_ADMIN_PASSWORD ? "env" : "none";

export function checkAdminPassword(input: string) {
  if (!sessionSecret()) return false;
  const stored = storedHash();
  if (stored) return verifyPasswordHash(input, stored);
  const pw = envPassword();
  if (pw.length < MIN_ADMIN_PASSWORD) return false;
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(pw).digest();
  return crypto.timingSafeEqual(a, b);
}

export function setAdminPassword(pw: string) {
  db()
    .prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')")
    .run(PW_KEY, hashPassword(pw));
}

/** Kembali memakai ADMIN_PASSWORD dari environment server. */
export const clearAdminPassword = () => db().prepare("DELETE FROM settings WHERE key = ?").run(PW_KEY);
