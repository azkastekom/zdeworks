import crypto from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { hashPassword, verifyPasswordHash } from "./security";
import { normalizePhone } from "./orders";

/** Akun pelanggan: daftar/masuk, sesi (cookie acak, hash di DB), reset password. */

export const USER_COOKIE = "zde_user";
export const USER_SESSION_DAYS = 30;
export const MIN_USER_PASSWORD = 8;

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string | null;
  google_sub: string | null;
  is_disabled: number;
  last_login_at: string | null;
  created_at: string;
}
export type PublicUser = Pick<User, "id" | "name" | "email" | "phone"> & { hasPassword: boolean; google: boolean };

export const toPublicUser = (u: User): PublicUser => ({
  id: u.id, name: u.name, email: u.email, phone: u.phone, hasPassword: !!u.password_hash, google: !!u.google_sub,
});

const now = () => new Date().toISOString();
const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
const newToken = () => crypto.randomBytes(32).toString("base64url");

export const phoneSchema = z.string().trim().regex(/^(\+?62|0)8\d{7,12}$/, "Nomor WhatsApp tidak valid (contoh 081234567890)");
export const passwordSchema = z.string().min(MIN_USER_PASSWORD, `Password minimal ${MIN_USER_PASSWORD} karakter`).max(200);

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 huruf").max(100),
  email: z.string().trim().toLowerCase().email("Email tidak valid").max(150),
  phone: z.union([z.literal(""), phoneSchema]).optional(),
  password: passwordSchema,
});

export const getUserById = (id: string) => db().prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
export const getUserByEmail = (email: string) =>
  db().prepare("SELECT * FROM users WHERE email = ?").get(email.trim().toLowerCase()) as User | undefined;

export function createUser(input: { name: string; email: string; phone?: string | null; password?: string | null; googleSub?: string | null }) {
  const id = "USR-" + crypto.randomUUID().replace(/-/g, "").slice(0, 16).toUpperCase();
  try {
    db().prepare("INSERT INTO users (id, name, email, phone, password_hash, google_sub) VALUES (?, ?, ?, ?, ?, ?)").run(
      id,
      input.name.trim(),
      input.email.trim().toLowerCase(),
      input.phone ? normalizePhone(input.phone) : null,
      input.password ? hashPassword(input.password) : null,
      input.googleSub ?? null,
    );
  } catch (e) {
    if (String(e).includes("UNIQUE")) throw new Error("EMAIL_TAKEN");
    throw e;
  }
  return getUserById(id)!;
}

/** Cek email+password. Waktu respons dibuat mirip walau email tidak terdaftar. */
export function authenticate(email: string, password: string): User | null {
  const u = getUserByEmail(email);
  if (!u?.password_hash) {
    verifyPasswordHash(password, "scrypt$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA");
    return null;
  }
  return verifyPasswordHash(password, u.password_hash) ? u : null;
}

export function updateProfile(id: string, p: { name: string; phone: string }) {
  db().prepare("UPDATE users SET name = ?, phone = ? WHERE id = ?").run(p.name.trim(), normalizePhone(p.phone), id);
}

export function setUserPassword(id: string, password: string) {
  db().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), id);
}

export const setUserDisabled = (id: string, disabled: boolean) => {
  db().prepare("UPDATE users SET is_disabled = ? WHERE id = ?").run(disabled ? 1 : 0, id);
  if (disabled) revokeAllSessions(id);
};

/** Masuk/daftar lewat Google: cocokkan google_sub, lalu email (email Google sudah terverifikasi). */
export function upsertGoogleUser(p: { sub: string; email: string; name: string }) {
  const d = db();
  const bySub = d.prepare("SELECT * FROM users WHERE google_sub = ?").get(p.sub) as User | undefined;
  if (bySub) return bySub;
  const byEmail = getUserByEmail(p.email);
  if (byEmail) {
    d.prepare("UPDATE users SET google_sub = ? WHERE id = ?").run(p.sub, byEmail.id);
    return getUserById(byEmail.id)!;
  }
  return createUser({ name: p.name || p.email.split("@")[0]!, email: p.email, googleSub: p.sub });
}

// ===== Sesi =====
export function createUserSession(userId: string) {
  const token = newToken();
  const expires = new Date(Date.now() + USER_SESSION_DAYS * 86_400_000).toISOString();
  const d = db();
  d.prepare("INSERT INTO user_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha256(token), userId, expires);
  d.prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(now(), userId);
  d.prepare("DELETE FROM user_sessions WHERE expires_at < ?").run(now());
  return { token, expires };
}

export function userFromSession(token: string | undefined | null): User | null {
  if (!token || token.length > 100) return null;
  const row = db()
    .prepare("SELECT u.* FROM user_sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?")
    .get(sha256(token), now()) as User | undefined;
  return row && !row.is_disabled ? row : null;
}

export const revokeSession = (token: string | undefined | null) => {
  if (token) db().prepare("DELETE FROM user_sessions WHERE token_hash = ?").run(sha256(token));
};
export const revokeAllSessions = (userId: string) => db().prepare("DELETE FROM user_sessions WHERE user_id = ?").run(userId);

// ===== Reset password =====
export const RESET_TTL_MINUTES = 60;

export function createPasswordReset(userId: string, ttlMinutes = RESET_TTL_MINUTES) {
  const token = newToken();
  const d = db();
  d.prepare("DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?").run(userId, now());
  d.prepare("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    sha256(token), userId, new Date(Date.now() + ttlMinutes * 60_000).toISOString(),
  );
  return token;
}

export function resetUserFromToken(token: string): User | null {
  const row = db()
    .prepare("SELECT user_id FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?")
    .get(sha256(token), now()) as { user_id: string } | undefined;
  return row ? getUserById(row.user_id) ?? null : null;
}

/** Pakai token reset sekali: ganti password + keluarkan semua sesi lama. */
export function consumePasswordReset(token: string, password: string) {
  const d = db();
  return d.transaction(() => {
    const u = resetUserFromToken(token);
    if (!u) return null;
    d.prepare("UPDATE password_resets SET used_at = ? WHERE token_hash = ?").run(now(), sha256(token));
    setUserPassword(u.id, password);
    revokeAllSessions(u.id);
    return u;
  })();
}

// ===== Admin =====
export function listUsers(q?: string, limit = 100, offset = 0) {
  const where = q ? "WHERE u.email LIKE ? OR u.name LIKE ? OR u.phone LIKE ?" : "";
  const args = q ? [`%${q}%`, `%${q}%`, `%${q}%`] : [];
  return db()
    .prepare(
      `SELECT u.*, COUNT(o.id) AS order_count,
         COALESCE(SUM(CASE WHEN o.status IN ('PAID','PROCESSING','DELIVERED') THEN o.amount END), 0) AS paid_total
       FROM users u LEFT JOIN orders o ON o.user_id = u.id ${where}
       GROUP BY u.id ORDER BY u.created_at DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, limit, offset) as (User & { order_count: number; paid_total: number })[];
}
