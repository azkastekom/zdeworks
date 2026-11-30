import { back, guardAdmin } from "@/lib/admin-api";
import { createPromo } from "@/lib/promos";
import { parsePromoForm } from "@/lib/promo-form";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const r = await parsePromoForm(await req.formData());
  if ("error" in r) return back(req, "/admin/promo/baru", { error: r.error });
  const id = createPromo(r.data, r.image ?? null);
  return back(req, `/admin/promo/${id}`, { ok: "Promo dibuat." });
}
