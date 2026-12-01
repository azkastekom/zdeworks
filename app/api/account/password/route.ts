import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { clientIp, rateLimit, verifyPasswordHash } from "@/lib/security";
import { passwordSchema, setUserPassword } from "@/lib/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return apiError(401, "unauthorized", "Sesi berakhir. Silakan masuk lagi.");
  if (!rateLimit(`acct-pw:${u.id}:${clientIp(req)}`, 5, 15 * 60_000)) return apiError(429, "rate_limited", "Terlalu banyak percobaan. Coba lagi nanti.");
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (u.password_hash && !verifyPasswordHash(String(body?.current ?? ""), u.password_hash)) return apiError(400, "invalid_input", "Password lama salah.");
  const pw = passwordSchema.safeParse(body?.password);
  if (!pw.success) return apiError(400, "invalid_input", pw.error.issues[0]?.message ?? "Password tidak valid");
  if (body?.password !== body?.confirm) return apiError(400, "invalid_input", "Konfirmasi password tidak sama.");
  setUserPassword(u.id, pw.data);
  return NextResponse.json({ ok: true });
}
