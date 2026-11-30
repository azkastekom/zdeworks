import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/security";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(20).optional().default(""),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  if (!rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60_000))
    return NextResponse.json({ error: { code: "rate_limited", message: "Terlalu banyak pesan. Coba lagi nanti." } }, { status: 429 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: { code: "invalid_input", message: parsed.error.issues[0]?.message ?? "Data tidak valid" } }, { status: 400 });
  const m = parsed.data;
  db().prepare("INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)")
    .run(m.name, m.email, m.phone, m.subject, m.message);
  return NextResponse.json({ ok: true });
}
