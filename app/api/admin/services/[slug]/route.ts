import { NextResponse } from "next/server";
import { back, guardAdmin } from "@/lib/admin-api";
import { deleteService, getAdminService, moveService, resetService, serviceInputSchema, setServiceActive, updateService } from "@/lib/catalog";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ slug: string }> };

/**
 * JSON  → simpan isi layanan dari ServiceForm.
 * Form  → aksi cepat dari daftar: _action = toggle | up | down | reset | delete.
 */
export async function POST(req: Request, { params }: Ctx) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const { slug } = await params;
  const svc = getAdminService(slug);

  if (req.headers.get("content-type")?.includes("application/json")) {
    if (!svc) return NextResponse.json({ error: "Layanan tidak ditemukan." }, { status: 404 });
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const input = serviceInputSchema.safeParse(body ?? {});
    if (!input.success) return NextResponse.json({ error: input.error.issues[0]?.message }, { status: 400 });
    updateService(slug, input.data, body?.isActive !== false);
    return NextResponse.json({ ok: `${input.data.name}: tersimpan.`, slug });
  }

  if (!svc) return back(req, "/admin/layanan", { error: "Layanan tidak ditemukan." });
  const action = String((await req.formData()).get("_action") ?? "");
  const to = `/admin/layanan#${slug}`;
  switch (action) {
    case "toggle":
      setServiceActive(slug, !svc.isActive);
      return back(req, to, { ok: `${svc.name}: ${svc.isActive ? "disembunyikan dari situs" : "ditampilkan di situs"}.` });
    case "up":
    case "down":
      moveService(slug, action);
      return back(req, to, {});
    case "reset":
      if (!svc.builtin) return back(req, to, { error: "Hanya layanan bawaan yang bisa dikembalikan." });
      resetService(slug);
      return back(req, to, { ok: `${svc.name}: dikembalikan ke isi & harga bawaan.` });
    case "delete":
      deleteService(slug);
      return back(req, "/admin/layanan", { ok: `${svc.name}: dihapus.` });
    default:
      return back(req, to, { error: "Aksi tidak dikenal." });
  }
}
