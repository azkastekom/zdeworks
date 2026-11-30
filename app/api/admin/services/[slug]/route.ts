import { z } from "zod";
import { back, guardAdmin } from "@/lib/admin-api";
import { getAllServices, packageSchema, resetServiceOverride, saveServiceOverride } from "@/lib/catalog";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const { slug } = await params;
  const svc = getAllServices().find((s) => s.slug === slug);
  if (!svc) return back(req, "/admin/layanan", { error: "Layanan tidak ditemukan." });
  const f = await req.formData();

  if (f.get("_action") === "reset") {
    resetServiceOverride(slug);
    return back(req, `/admin/layanan#${slug}`, { ok: `${svc.name}: dikembalikan ke bawaan.` });
  }

  const isActive = f.get("is_active") === "on";
  let packages = null;
  if (!svc.contactOnly) {
    let raw: unknown;
    try { raw = JSON.parse(String(f.get("packages") ?? "[]")); } catch { raw = null; }
    const parsed = z.array(packageSchema).min(1, "Minimal 1 paket").max(10).safeParse(raw);
    if (!parsed.success) return back(req, `/admin/layanan#${slug}`, { error: `${svc.name}: ${parsed.error.issues[0]?.message}` });
    const ids = parsed.data.map((p) => p.id);
    if (new Set(ids).size !== ids.length) return back(req, `/admin/layanan#${slug}`, { error: `${svc.name}: ID paket tidak boleh sama.` });
    packages = parsed.data;
  }
  saveServiceOverride(slug, isActive, packages);
  return back(req, `/admin/layanan#${slug}`, { ok: `${svc.name}: tersimpan.` });
}
