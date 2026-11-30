import { back, guardAdmin } from "@/lib/admin-api";
import { deletePromo, getPromo, setPromoActive, updatePromo } from "@/lib/promos";
import { parsePromoForm } from "@/lib/promo-form";
import { removeImage } from "@/lib/uploads";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const id = Number((await params).id);
  const promo = Number.isInteger(id) ? getPromo(id) : undefined;
  if (!promo) return back(req, "/admin/promo", { error: "Promo tidak ditemukan." });

  const f = await req.formData();
  const action = f.get("_action");
  if (action === "delete") {
    deletePromo(id);
    removeImage(promo.image_path);
    return back(req, "/admin/promo", { ok: `Promo "${promo.title}" dihapus.` });
  }
  if (action === "toggle") {
    setPromoActive(id, !promo.is_active);
    return back(req, "/admin/promo", { ok: promo.is_active ? "Promo dinonaktifkan." : "Promo diaktifkan." });
  }

  const r = await parsePromoForm(f);
  if ("error" in r) return back(req, `/admin/promo/${id}`, { error: r.error });
  let image: string | null | undefined = undefined; // undefined = gambar tidak berubah
  if (r.image) { image = r.image; removeImage(promo.image_path); }
  else if (r.removeImage) { image = null; removeImage(promo.image_path); }
  updatePromo(id, r.data, image);
  return back(req, `/admin/promo/${id}`, { ok: "Perubahan disimpan." });
}
