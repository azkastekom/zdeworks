import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { phoneSchema, updateProfile } from "@/lib/users";

export const runtime = "nodejs";

const schema = z.object({ name: z.string().trim().min(2, "Nama minimal 2 huruf").max(100), phone: phoneSchema });

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return apiError(401, "unauthorized", "Sesi berakhir. Silakan masuk lagi.");
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return apiError(400, "invalid_input", parsed.error.issues[0]?.message ?? "Data tidak valid");
  updateProfile(u.id, parsed.data);
  return NextResponse.json({ ok: true });
}
