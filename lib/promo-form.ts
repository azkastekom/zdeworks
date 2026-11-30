import { promoInputSchema } from "./promos";
import { saveImage } from "./uploads";

const str = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : undefined;
};

/** Ubah FormData form promo → input tervalidasi + gambar (bila diunggah). */
export async function parsePromoForm(f: FormData) {
  const parsed = promoInputSchema.safeParse({
    kind: str(f, "kind"),
    title: str(f, "title"),
    subtitle: str(f, "subtitle"),
    link_url: str(f, "link_url"),
    cta_label: str(f, "cta_label"),
    is_active: f.get("is_active") === "on",
    starts_at: str(f, "starts_at"),
    ends_at: str(f, "ends_at"),
    frequency: str(f, "frequency"),
    pages: str(f, "pages"),
    priority: str(f, "priority") || "0",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data promo tidak valid" } as const;
  const file = f.get("image");
  let image: string | undefined;
  if (file instanceof File && file.size > 0) {
    try { image = await saveImage(file); } catch (e) { return { error: (e as Error).message } as const; }
  }
  return { data: parsed.data, image, removeImage: f.get("remove_image") === "on" } as const;
}
