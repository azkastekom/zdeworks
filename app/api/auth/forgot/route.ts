import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { verifyTurnstile } from "@/lib/auth";
import { mailEnabled, resetMailText, sendMail } from "@/lib/mailer";
import { clientIp, rateLimit } from "@/lib/security";
import { site } from "@/lib/site";
import { createPasswordReset, getUserByEmail } from "@/lib/users";

export const runtime = "nodejs";

/** Selalu jawab sama (tidak membocorkan email terdaftar atau tidak). */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`forgot:${ip}`, 5, 60 * 60_000)) return apiError(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi nanti.");
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!(await verifyTurnstile(body?.turnstile as string, ip))) return apiError(400, "captcha", "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.");
  if (!mailEnabled()) return apiError(503, "mail_unavailable", "Reset lewat email belum aktif. Hubungi CS via WhatsApp untuk dibantu reset password.");
  const email = String(body?.email ?? "").trim().toLowerCase().slice(0, 150);
  const u = email ? getUserByEmail(email) : undefined;
  if (u && !u.is_disabled && rateLimit(`forgot:${email}`, 3, 60 * 60_000)) {
    const token = createPasswordReset(u.id);
    await sendMail(u.email, `Atur ulang password ${site.legalName}`, resetMailText(u.name, `${site.baseUrl}/reset-password?token=${token}`));
  }
  return NextResponse.json({ ok: true });
}
