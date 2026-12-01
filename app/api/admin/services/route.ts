import { NextResponse } from "next/server";
import { guardAdmin } from "@/lib/admin-api";
import { createService, serviceInputSchema, slugSchema } from "@/lib/catalog";

export const runtime = "nodejs";

/** Tambah layanan baru (JSON dari ServiceForm). */
export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Data tidak valid." }, { status: 400 });
  const slug = slugSchema.safeParse(body.slug);
  if (!slug.success) return NextResponse.json({ error: slug.error.issues[0]?.message }, { status: 400 });
  const input = serviceInputSchema.safeParse(body);
  if (!input.success) return NextResponse.json({ error: input.error.issues[0]?.message }, { status: 400 });
  try {
    createService(slug.data, input.data, body.isActive !== false);
  } catch (e) {
    if (e instanceof Error && e.message === "SLUG_TAKEN") return NextResponse.json({ error: `Slug "${slug.data}" sudah dipakai layanan lain.` }, { status: 409 });
    throw e;
  }
  return NextResponse.json({ ok: `${input.data.name}: ditambahkan.`, slug: slug.data });
}
