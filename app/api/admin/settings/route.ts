import { z } from "zod";
import { back, guardAdmin } from "@/lib/admin-api";
import { SETTING_KEYS, saveSettings, type SettingKey } from "@/lib/settings";
import { normalizePhone } from "@/lib/orders";

export const runtime = "nodejs";

const schema = z.object({
  legalName: z.string().trim().max(120),
  nib: z.string().trim().max(60),
  address: z.string().trim().max(250),
  email: z.union([z.literal(""), z.string().trim().email("Email tidak valid").max(150)]),
  whatsapp: z.union([z.literal(""), z.string().trim().regex(/^(\+?62|0)8\d{7,12}$/, "Nomor WhatsApp tidak valid (contoh 085640877469)")]),
  hours: z.string().trim().max(80),
});

export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const f = await req.formData();
  const raw = Object.fromEntries(SETTING_KEYS.map((k) => [k, String(f.get(k) ?? "")]));
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return back(req, "/admin/pengaturan", { error: parsed.error.issues[0]?.message });
  const values: Partial<Record<SettingKey, string>> = { ...parsed.data };
  if (values.whatsapp) values.whatsapp = normalizePhone(values.whatsapp);
  saveSettings(values);
  return back(req, "/admin/pengaturan", { ok: "Pengaturan disimpan." });
}
