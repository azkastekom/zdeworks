import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import { USER_COOKIE, USER_SESSION_DAYS, createUserSession, userFromSession, type User } from "./users";

/** Helper sesi pelanggan untuk halaman & route handler (server saja). */

export async function currentUser(): Promise<User | null> {
  try {
    return userFromSession((await cookies()).get(USER_COOKIE)?.value);
  } catch {
    return null;
  }
}

/** Halaman yang wajib login: arahkan ke /masuk lalu kembali ke `next`. */
export async function requireUser(next: string): Promise<User> {
  const u = await currentUser();
  if (!u) redirect(`/masuk?next=${encodeURIComponent(next)}`);
  return u;
}

export function setUserCookie(res: NextResponse, userId: string) {
  const { token } = createUserSession(userId);
  res.cookies.set(USER_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax", // lax agar tetap login setelah kembali dari Google / DOKU
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: USER_SESSION_DAYS * 86_400,
  });
  return res;
}

export const clearUserCookie = (res: NextResponse) => res.cookies.set(USER_COOKIE, "", { path: "/", maxAge: 0 });

/** Hanya izinkan redirect ke path internal (cegah open redirect). */
export function safeNext(raw: unknown, fallback = "/akun") {
  const s = typeof raw === "string" ? raw : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\") && s.length < 300 ? s : fallback;
}

// ===== Cloudflare Turnstile (opsional: aktif bila kunci diisi) =====
export const turnstileSiteKey = () => process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || process.env.TURNSTILE_SITE_KEY || "";
export const turnstileEnabled = () => !!(turnstileSiteKey() && process.env.TURNSTILE_SECRET_KEY);

export async function verifyTurnstile(token: string | null | undefined, ip?: string) {
  if (!turnstileEnabled()) return true;
  if (!token) return false;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, signal: AbortSignal.timeout(8000) });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

// ===== Google Sign-In (opsional: aktif bila GOOGLE_CLIENT_ID & SECRET diisi) =====
export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
