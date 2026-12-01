import { z } from "zod";
import { db } from "./db";
import { SERVICE_CATEGORIES, SERVICE_ICONS, SERVICE_TOOLS, SERVICE_TYPES, baseServices, type Service } from "./services";

/**
 * Katalog layanan disimpan di database (tabel `services`) dan diatur penuh dari /admin:
 * tambah, ubah semua isi & harga, urutkan, sembunyikan, hapus.
 * Database kosong diisi otomatis dari katalog bawaan (lib/services.ts) — lihat lib/db.ts.
 */

export type AdminService = Service & { isActive: boolean; sortOrder: number; builtin: boolean };

interface Row { slug: string; data_json: string; is_active: number; sort_order: number }

export const packageSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{1,24}$/, "ID paket: huruf kecil/angka/strip"),
  name: z.string().trim().min(2, "Nama paket minimal 2 huruf").max(80),
  detail: z.string().trim().max(120).default(""),
  price: z.number().int().min(1000, "Harga minimal Rp 1.000").max(100_000_000, "Harga maksimal Rp 100.000.000"),
  quota: z.number().int().min(1, "Kuota minimal 1").max(10_000_000).optional(),
});

const lines = (max: number) => z.array(z.string().trim().min(1).max(160)).max(max);

export const slugSchema = z
  .string()
  .trim()
  .min(3, "Slug minimal 3 karakter")
  .max(60)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan strip (mis. desain-logo)");

/** Isi layanan yang bisa diubah admin (tanpa slug). */
export const serviceInputSchema = z
  .object({
    name: z.string().trim().min(3, "Nama layanan minimal 3 huruf").max(90),
    short: z.string().trim().min(10, "Deskripsi singkat minimal 10 huruf").max(200),
    description: z.string().trim().min(10, "Deskripsi lengkap minimal 10 huruf").max(2000),
    type: z.enum(SERVICE_TYPES, "Jenis layanan tidak valid"),
    category: z.enum(SERVICE_CATEGORIES, "Kategori tidak valid"),
    icon: z.enum(SERVICE_ICONS, "Ikon tidak valid"),
    estimate: z.string().trim().min(2, "Estimasi waktu wajib diisi").max(60),
    badge: z.string().trim().max(24).optional(),
    featured: z.boolean().optional(),
    contactOnly: z.boolean().optional(),
    tool: z.enum(SERVICE_TOOLS).optional(),
    input: z.string().trim().max(200),
    output: z.string().trim().max(200),
    benefits: lines(12),
    limits: lines(12),
    packages: z.array(packageSchema).max(10, "Maksimal 10 paket"),
  })
  .superRefine((s, ctx) => {
    if (!s.contactOnly && s.packages.length === 0)
      ctx.addIssue({ code: "custom", path: ["packages"], message: "Minimal 1 paket harga (atau centang \"Tanpa pembayaran online\")" });
    const ids = s.packages.map((p) => p.id);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", path: ["packages"], message: "ID paket tidak boleh sama" });
    if (s.tool && !s.contactOnly && s.packages.some((p) => !p.quota))
      ctx.addIssue({ code: "custom", path: ["packages"], message: "Isi kuota di setiap paket (layanan ini membuka tool di dashboard pelanggan)" });
  })
  .transform((s) => ({
    ...s,
    badge: s.badge || undefined,
    featured: s.featured || undefined,
    contactOnly: s.contactOnly || undefined,
    tool: s.contactOnly ? undefined : s.tool,
    packages: s.contactOnly ? [] : s.tool ? s.packages : s.packages.map(({ quota: _q, ...p }) => p),
  }));

export type ServiceInput = z.output<typeof serviceInputSchema>;

const builtinSlugs = new Set(baseServices.map((s) => s.slug));

function toService(r: Row): AdminService | null {
  try {
    const data = JSON.parse(r.data_json) as Omit<Service, "slug">;
    return { ...data, slug: r.slug, isActive: !!r.is_active, sortOrder: r.sort_order, builtin: builtinSlugs.has(r.slug) };
  } catch {
    return null;
  }
}

/** Semua layanan (termasuk yang disembunyikan), urut sesuai admin — untuk /admin. */
export function getAllServices(): AdminService[] {
  try {
    const rows = db().prepare("SELECT slug, data_json, is_active, sort_order FROM services ORDER BY sort_order, created_at").all() as Row[];
    return rows.map(toService).filter((s): s is AdminService => s !== null);
  } catch {
    // DB belum tersedia (mis. saat build) → katalog bawaan
    return baseServices.map((s, i) => ({ ...s, isActive: true, sortOrder: i, builtin: true }));
  }
}

/** Layanan yang tampil — untuk halaman publik & checkout. */
export const getServices = (): Service[] => getAllServices().filter((s) => s.isActive);

export const getService = (slug: string) => getServices().find((s) => s.slug === slug);

export const getAdminService = (slug: string) => getAllServices().find((s) => s.slug === slug);

export const getPackage = (slug: string, packageId: string) => getService(slug)?.packages.find((p) => p.id === packageId);

/** Ubah teks bebas jadi slug URL. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");

export function createService(slug: string, input: ServiceInput, isActive = true) {
  const d = db();
  if (d.prepare("SELECT 1 FROM services WHERE slug = ?").get(slug)) throw new Error("SLUG_TAKEN");
  const max = (d.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM services").get() as { m: number }).m;
  d.prepare("INSERT INTO services (slug, data_json, is_active, sort_order) VALUES (?, ?, ?, ?)").run(slug, JSON.stringify(input), isActive ? 1 : 0, max + 10);
}

export function updateService(slug: string, input: ServiceInput, isActive: boolean) {
  const r = db()
    .prepare("UPDATE services SET data_json = ?, is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE slug = ?")
    .run(JSON.stringify(input), isActive ? 1 : 0, slug);
  if (!r.changes) throw new Error("NOT_FOUND");
}

export function setServiceActive(slug: string, isActive: boolean) {
  db().prepare("UPDATE services SET is_active = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE slug = ?").run(isActive ? 1 : 0, slug);
}

export const deleteService = (slug: string) => db().prepare("DELETE FROM services WHERE slug = ?").run(slug).changes > 0;

/** Kembalikan layanan bawaan ke isi & harga aslinya (urutan dan status tampil tetap). */
export function resetService(slug: string) {
  const base = baseServices.find((s) => s.slug === slug);
  if (!base) throw new Error("NOT_BUILTIN");
  const { slug: _s, ...data } = base;
  db().prepare("UPDATE services SET data_json = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE slug = ?").run(JSON.stringify(data), slug);
}

/** Geser urutan satu langkah ke atas/bawah. */
export function moveService(slug: string, dir: "up" | "down") {
  const d = db();
  const list = getAllServices();
  const i = list.findIndex((s) => s.slug === slug);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  const up = d.prepare("UPDATE services SET sort_order = ? WHERE slug = ?");
  d.transaction(() => list.forEach((s, k) => up.run((k + 1) * 10, s.slug)))();
}
