import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { safeNext, setUserCookie, verifyTurnstile } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/security";
import { authenticate } from "@/lib/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 150);
  if (!rateLimit(`login:${ip}`, 20, 15 * 60_000) || !rateLimit(`login:${email}`, 8, 15 * 60_000))
    return apiError(429, "rate_limited", "Terlalu banyak percobaan masuk. Coba lagi 15 menit lagi.");
  if (!(await verifyTurnstile(body?.turnstile as string, ip))) return apiError(400, "captcha", "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.");
  const u = email ? authenticate(email, String(body?.password ?? "")) : null;
  if (!u) return apiError(401, "invalid_credentials", "Email atau password salah.");
  if (u.is_disabled) return apiError(403, "disabled", "Akun ini dinonaktifkan. Hubungi CS kami.");
  return setUserCookie(NextResponse.json({ ok: true, next: safeNext(body?.next) }), u.id);
}
