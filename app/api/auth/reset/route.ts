import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { setUserCookie } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/security";
import { consumePasswordReset, passwordSchema } from "@/lib/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(`reset:${clientIp(req)}`, 10, 15 * 60_000)) return apiError(429, "rate_limited", "Terlalu banyak percobaan. Coba lagi nanti.");
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const pw = passwordSchema.safeParse(body?.password);
  if (!pw.success) return apiError(400, "invalid_input", pw.error.issues[0]?.message ?? "Password tidak valid");
  if (body?.password !== body?.confirm) return apiError(400, "invalid_input", "Konfirmasi password tidak sama.");
  const u = consumePasswordReset(String(body?.token ?? "").slice(0, 100), pw.data);
  if (!u) return apiError(400, "invalid_token", "Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru.");
  return setUserCookie(NextResponse.json({ ok: true, next: "/akun" }), u.id);
}
