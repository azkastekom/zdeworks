import { z } from "zod";
import { db } from "./db";

export type PromoKind = "floating" | "popup";
export type PromoFrequency = "always" | "session" | "daily" | "once";

export interface Promo {
  id: number;
  kind: PromoKind;
  title: string;
  subtitle: string | null;
  image_path: string | null;
  link_url: string | null;
  cta_label: string | null;
  is_active: number;
  starts_at: string | null;
  ends_at: string | null;
  frequency: PromoFrequency;
  pages: "all" | "home";
  priority: number;
  views: number;
  clicks: number;
  created_at: string;
  updated_at: string;
}

/** Data yang dikirim ke browser untuk ditampilkan. */
export type PublicPromo = Pick<Promo, "id" | "kind" | "title" | "subtitle" | "cta_label" | "frequency" | "pages" | "updated_at"> & {
  image: string | null;
  href: string | null;
};

/** Tautan promo hanya boleh path internal (/...) atau URL http(s). */
export const safeLink = (v: string | null | undefined) => {
  const s = (v ?? "").trim();
  if (!s) return null;
  if (s.startsWith("/") && !s.startsWith("//")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
};

/** Input datetime-local dari admin dianggap WIB (UTC+7). */
export const wibToIso = (v: string) => {
  const d = new Date(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? `${v}:00+07:00` : v);
  return Number.isNaN(d.getTime()) ? "invalid" : d.toISOString();
};
/** ISO → nilai untuk input datetime-local (WIB). */
export const isoToWibInput = (iso: string | null) =>
  iso ? new Date(new Date(iso).getTime() + 7 * 3600_000).toISOString().slice(0, 16) : "";

const optDate = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? wibToIso(v) : null))
  .refine((v) => v !== "invalid", "Tanggal tidak valid");

export const promoInputSchema = z
  .object({
    kind: z.enum(["floating", "popup"]),
    title: z.string().trim().min(2, "Judul minimal 2 karakter").max(80),
    subtitle: z.string().trim().max(200).optional().transform((v) => v || null),
    link_url: z.string().trim().max(500).optional().transform((v) => v || null)
      .refine((v) => v === null || safeLink(v) !== null, "Tautan harus diawali / atau https://"),
    cta_label: z.string().trim().max(30).optional().transform((v) => v || null),
    is_active: z.boolean(),
    starts_at: optDate,
    ends_at: optDate,
    frequency: z.enum(["always", "session", "daily", "once"]),
    pages: z.enum(["all", "home"]),
    priority: z.coerce.number().int().min(0).max(100).default(0),
  })
  .refine((p) => !p.starts_at || !p.ends_at || p.starts_at < p.ends_at, { message: "Tanggal selesai harus setelah tanggal mulai", path: ["ends_at"] });

export type PromoInput = z.infer<typeof promoInputSchema>;

export const listPromos = () =>
  db().prepare("SELECT * FROM promos ORDER BY is_active DESC, priority DESC, id DESC").all() as Promo[];

export const getPromo = (id: number) => db().prepare("SELECT * FROM promos WHERE id = ?").get(id) as Promo | undefined;

export function createPromo(p: PromoInput, imagePath: string | null) {
  const r = db().prepare(
    `INSERT INTO promos (kind, title, subtitle, image_path, link_url, cta_label, is_active, starts_at, ends_at, frequency, pages, priority)
     VALUES (@kind, @title, @subtitle, @image_path, @link_url, @cta_label, @is_active, @starts_at, @ends_at, @frequency, @pages, @priority)`,
  ).run({ ...p, image_path: imagePath, is_active: p.is_active ? 1 : 0 });
  return Number(r.lastInsertRowid);
}

export function updatePromo(id: number, p: PromoInput, imagePath: string | null | undefined) {
  db().prepare(
    `UPDATE promos SET kind=@kind, title=@title, subtitle=@subtitle, link_url=@link_url, cta_label=@cta_label, is_active=@is_active,
       starts_at=@starts_at, ends_at=@ends_at, frequency=@frequency, pages=@pages, priority=@priority,
       image_path = CASE WHEN @keep_image = 1 THEN image_path ELSE @image_path END,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
     WHERE id=@id`,
  ).run({ ...p, id, is_active: p.is_active ? 1 : 0, image_path: imagePath ?? null, keep_image: imagePath === undefined ? 1 : 0 });
}

export const setPromoActive = (id: number, active: boolean) =>
  db().prepare("UPDATE promos SET is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(active ? 1 : 0, id);

export const deletePromo = (id: number) => db().prepare("DELETE FROM promos WHERE id = ?").run(id);

export const countPromo = (id: number, field: "views" | "clicks") =>
  db().prepare(`UPDATE promos SET ${field === "views" ? "views = views + 1" : "clicks = clicks + 1"} WHERE id = ? AND is_active = 1`).run(id);

export type PromoState = "aktif" | "terjadwal" | "berakhir" | "nonaktif";

export function promoState(p: Promo, now = new Date()): PromoState {
  if (!p.is_active) return "nonaktif";
  if (p.starts_at && new Date(p.starts_at) > now) return "terjadwal";
  if (p.ends_at && new Date(p.ends_at) <= now) return "berakhir";
  return "aktif";
}

const toPublic = (p: Promo): PublicPromo => ({
  id: p.id,
  kind: p.kind,
  title: p.title,
  subtitle: p.subtitle,
  cta_label: p.cta_label,
  frequency: p.frequency,
  pages: p.pages,
  updated_at: p.updated_at,
  image: p.image_path ? `/api/media/${p.image_path}` : null,
  href: p.link_url ? `/api/promos/${p.id}/click` : null,
});

/** Promo yang sedang tayang: maksimal 1 floating + 1 popup per jenis halaman, prioritas tertinggi. */
export function getLivePromos(now = new Date()) {
  let rows: Promo[] = [];
  try {
    rows = db().prepare("SELECT * FROM promos WHERE is_active = 1 ORDER BY priority DESC, id DESC").all() as Promo[];
  } catch {
    return [];
  }
  const live = rows.filter((p) => promoState(p, now) === "aktif");
  const pick: Promo[] = [];
  for (const kind of ["floating", "popup"] as const) {
    for (const pages of ["home", "all"] as const) {
      const p = live.find((x) => x.kind === kind && x.pages === pages);
      if (p) pick.push(p);
    }
  }
  return pick.map(toPublic);
}
