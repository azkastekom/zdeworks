import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { safeNext, setUserCookie, verifyTurnstile } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/security";
import { createUser, registerSchema } from "@/lib/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`register:${ip}`, 5, 60 * 60_000)) return apiError(429, "rate_limited", "Terlalu banyak pendaftaran dari jaringan ini. Coba lagi nanti.");
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (body?.website) return apiError(400, "invalid_input", "Data tidak valid"); // honeypot
  if (!(await verifyTurnstile(body?.turnstile as string, ip))) return apiError(400, "captcha", "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.");
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return apiError(400, "invalid_input", parsed.error.issues[0]?.message ?? "Data tidak valid");
  if (body?.agree !== true) return apiError(400, "invalid_input", "Anda perlu menyetujui Syarat & Ketentuan dan Kebijakan Privasi.");
  try {
    const u = createUser(parsed.data);
    return setUserCookie(NextResponse.json({ ok: true, next: safeNext(body?.next) }), u.id);
  } catch (e) {
    if (e instanceof Error && e.message === "EMAIL_TAKEN") return apiError(409, "email_taken", "Email sudah terdaftar. Silakan masuk atau gunakan Lupa password.");
    throw e;
  }
}
