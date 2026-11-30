import { z } from "zod";
import { db } from "./db";
import { baseServices, type Service, type ServicePackage } from "./services";

/** Katalog efektif = katalog bawaan + perubahan dari /admin (harga, paket, status aktif). */

interface OverrideRow { slug: string; is_active: number; packages_json: string | null; updated_at: string }

export const packageSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{1,24}$/, "ID paket: huruf kecil/angka/strip"),
  name: z.string().trim().min(2).max(80),
  detail: z.string().trim().max(120).default(""),
  price: z.number().int().min(1000, "Harga minimal Rp 1.000").max(100_000_000),
});

function overrides(): Map<string, OverrideRow> {
  try {
    const rows = db().prepare("SELECT * FROM service_overrides").all() as OverrideRow[];
    return new Map(rows.map((r) => [r.slug, r]));
  } catch {
    return new Map();
  }
}

function apply(s: Service, o?: OverrideRow): Service & { isActive: boolean; customized: boolean } {
  if (!o) return { ...s, isActive: true, customized: false };
  let packages: ServicePackage[] = s.packages;
  if (o.packages_json && !s.contactOnly) {
    const parsed = z.array(packageSchema).safeParse(JSON.parse(o.packages_json));
    if (parsed.success && parsed.data.length) packages = parsed.data;
  }
  return { ...s, packages, isActive: !!o.is_active, customized: true };
}

/** Semua layanan (termasuk nonaktif) — untuk admin. */
export function getAllServices() {
  const ov = overrides();
  return baseServices.map((s) => apply(s, ov.get(s.slug)));
}

/** Layanan aktif — untuk halaman publik & checkout. */
export const getServices = (): Service[] => getAllServices().filter((s) => s.isActive);

export const getService = (slug: string) => getServices().find((s) => s.slug === slug);

export const getPackage = (slug: string, packageId: string) => getService(slug)?.packages.find((p) => p.id === packageId);

export function saveServiceOverride(slug: string, isActive: boolean, packages: ServicePackage[] | null) {
  if (!baseServices.some((s) => s.slug === slug)) throw new Error("unknown service");
  db().prepare(
    `INSERT INTO service_overrides (slug, is_active, packages_json) VALUES (?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET is_active = excluded.is_active, packages_json = excluded.packages_json,
     updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
  ).run(slug, isActive ? 1 : 0, packages ? JSON.stringify(packages) : null);
}

export const resetServiceOverride = (slug: string) => db().prepare("DELETE FROM service_overrides WHERE slug = ?").run(slug);
