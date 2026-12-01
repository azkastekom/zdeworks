import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { resetDbForTests } from "@/lib/db";
import { createPromo, getLivePromos, getPromo, promoState, promoInputSchema, safeLink, updatePromo, wibToIso, countPromo } from "@/lib/promos";
import Database from "better-sqlite3";
import { db } from "@/lib/db";
import {
  createService, deleteService, getAdminService, getAllServices, getPackage, getService, getServices, moveService,
  resetService, serviceInputSchema, setServiceActive, slugSchema, slugify, updateService,
} from "@/lib/catalog";
import { baseServices } from "@/lib/services";
import { checkAdminPassword, clearAdminPassword, setAdminPassword } from "@/lib/security";
import { saveSettings } from "@/lib/settings";
import { site } from "@/lib/site";
import { saveImage } from "@/lib/uploads";

beforeEach(() => {
  process.env.DATABASE_PATH = ":memory:";
  resetDbForTests();
  saveSettings({ legalName: "", nib: "", address: "", email: "", whatsapp: "", hours: "" });
});

const base = { kind: "floating", title: "Promo Akhir Tahun", is_active: true, frequency: "session", pages: "all", priority: "0" };
const input = (o: Record<string, unknown> = {}) => promoInputSchema.parse({ ...base, ...o });

describe("promo", () => {
  it("only allows internal paths or http(s) links", () => {
    expect(safeLink("/layanan")).toBe("/layanan");
    expect(safeLink("https://zde.co.id/promo")).toBe("https://zde.co.id/promo");
    expect(safeLink("javascript:alert(1)")).toBeNull();
    expect(safeLink("//evil.com")).toBeNull();
    expect(promoInputSchema.safeParse({ ...base, link_url: "javascript:alert(1)" }).success).toBe(false);
  });

  it("treats admin datetime input as WIB", () => {
    expect(wibToIso("2026-12-01T08:00")).toBe("2026-12-01T01:00:00.000Z");
  });

  it("rejects end before start", () => {
    expect(promoInputSchema.safeParse({ ...base, starts_at: "2026-12-02T08:00", ends_at: "2026-12-01T08:00" }).success).toBe(false);
  });

  it("computes state from active flag and schedule", () => {
    const now = new Date("2026-12-01T00:00:00Z");
    const id = createPromo(input({ starts_at: "2026-12-05T00:00" }), null);
    expect(promoState(getPromo(id)!, now)).toBe("terjadwal");
    updatePromo(id, input({ ends_at: "2026-11-30T00:00" }), undefined);
    expect(promoState(getPromo(id)!, now)).toBe("berakhir");
    updatePromo(id, input({ is_active: false }), undefined);
    expect(promoState(getPromo(id)!, now)).toBe("nonaktif");
  });

  it("serves the highest-priority live promo per kind and hides private fields", () => {
    createPromo(input({ title: "Rendah", priority: "1", link_url: "/layanan" }), "aaaaaaaaaaaaaaaaaaaaaaaa.png");
    createPromo(input({ title: "Tinggi", priority: "9" }), null);
    createPromo(input({ kind: "popup", title: "Popup" }), null);
    createPromo(input({ kind: "popup", title: "Mati", is_active: false, priority: "50" }), null);
    const live = getLivePromos();
    expect(live.map((p) => p.title).sort()).toEqual(["Popup", "Tinggi"]);
    expect(live[0]).not.toHaveProperty("views");
  });

  it("counts views/clicks only for active promos", () => {
    const id = createPromo(input(), null);
    countPromo(id, "views"); countPromo(id, "clicks");
    updatePromo(id, input({ is_active: false }), undefined);
    countPromo(id, "views");
    expect(getPromo(id)).toMatchObject({ views: 1, clicks: 1 });
  });
});

const svcInput = (o: Record<string, unknown> = {}) =>
  serviceInputSchema.parse({
    name: "Desain Logo UMKM", short: "Logo profesional untuk usaha Anda.", description: "Desain logo lengkap dengan 3 konsep awal.",
    type: "Kustom", category: "konsultasi", icon: "user", estimate: "3 hari kerja", input: "Nama usaha", output: "File PNG & SVG",
    benefits: ["3 konsep"], limits: ["Revisi 2x"], packages: [{ id: "basic", name: "Basic", detail: "", price: 150000 }], ...o,
  });

describe("catalog (database)", () => {
  it("seeds the built-in services once, in order", () => {
    expect(getAllServices().map((s) => s.slug)).toEqual(baseServices.map((s) => s.slug));
    expect(getService("convert-txt-vcf")?.badge).toBe("Hasil instan");
  });

  it("price changes from admin reach checkout lookups; reset restores defaults", () => {
    const s = getAdminService("konversi-dokumen")!;
    updateService("konversi-dokumen", svcInput({ ...s, packages: [{ id: "10", name: "1–10 halaman", detail: "", price: 12000 }] }), true);
    expect(getPackage("konversi-dokumen", "10")?.price).toBe(12000);
    expect(getPackage("konversi-dokumen", "50")).toBeUndefined();
    resetService("konversi-dokumen");
    expect(getPackage("konversi-dokumen", "50")?.price).toBe(40000);
  });

  it("admin can add, edit, reorder, hide and delete services", () => {
    createService("desain-logo", svcInput());
    expect(getServices().at(-1)?.slug).toBe("desain-logo");
    expect(getPackage("desain-logo", "basic")?.price).toBe(150000);
    expect(() => createService("desain-logo", svcInput())).toThrow("SLUG_TAKEN");

    updateService("desain-logo", svcInput({ name: "Desain Logo Pro", estimate: "5 hari" }), true);
    expect(getService("desain-logo")).toMatchObject({ name: "Desain Logo Pro", estimate: "5 hari" });

    moveService("desain-logo", "up");
    const order = getAllServices().map((s) => s.slug);
    expect(order.indexOf("desain-logo")).toBe(order.length - 2);

    setServiceActive("desain-logo", false);
    expect(getService("desain-logo")).toBeUndefined();
    expect(getAdminService("desain-logo")?.isActive).toBe(false);

    expect(deleteService("desain-logo")).toBe(true);
    expect(getAdminService("desain-logo")).toBeUndefined();
  });

  it("deleted built-in services disappear from the site and checkout", () => {
    deleteService("api-txt-vcf");
    expect(getService("api-txt-vcf")).toBeUndefined();
    expect(getServices().some((s) => s.slug === "api-txt-vcf")).toBe(false);
  });

  it("migrates old price overrides into the services table", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zde-db-"));
    const file = path.join(dir, "old.db");
    const old = new Database(file);
    old.exec("CREATE TABLE service_overrides (slug TEXT PRIMARY KEY, is_active INTEGER NOT NULL DEFAULT 1, packages_json TEXT, updated_at TEXT)");
    old.prepare("INSERT INTO service_overrides (slug, is_active, packages_json) VALUES (?, ?, ?)").run("konsultasi-teknis", 0, JSON.stringify([{ id: "1h", name: "Sesi 1 jam", detail: "", price: 99000 }]));
    old.close();
    process.env.DATABASE_PATH = file;
    resetDbForTests();
    const s = getAdminService("konsultasi-teknis")!;
    expect(s.isActive).toBe(false);
    expect(s.packages).toEqual([{ id: "1h", name: "Sesi 1 jam", detail: "", price: 99000 }]);
    resetDbForTests();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("validates admin input", () => {
    expect(slugSchema.safeParse("Desain Logo").success).toBe(false);
    expect(slugify("Konversi & Pengolahan Dokumen!")).toBe("konversi-dan-pengolahan-dokumen");
    expect(serviceInputSchema.safeParse({ ...svcInput(), packages: [] }).success).toBe(false);
    expect(serviceInputSchema.safeParse({ ...svcInput(), packages: [], contactOnly: true }).success).toBe(true);
    expect(serviceInputSchema.safeParse({ ...svcInput(), packages: [{ id: "a", name: "Murah", detail: "", price: 500 }] }).success).toBe(false);
    const dup = [{ id: "a", name: "Satu", detail: "", price: 5000 }, { id: "a", name: "Dua", detail: "", price: 6000 }];
    expect(serviceInputSchema.safeParse({ ...svcInput(), packages: dup }).success).toBe(false);
    expect(serviceInputSchema.parse({ ...svcInput(), contactOnly: true }).packages).toEqual([]);
  });
});

describe("admin password", () => {
  it("uses ADMIN_PASSWORD until changed from the admin panel", () => {
    process.env.SESSION_SECRET = "test-secret-test-secret";
    process.env.ADMIN_PASSWORD = "password-dari-env";
    expect(checkAdminPassword("password-dari-env")).toBe(true);
    setAdminPassword("password-baru-admin");
    expect(db().prepare("SELECT value FROM settings WHERE key = 'admin_password_hash'").get()).not.toMatchObject({ value: "password-baru-admin" });
    expect(checkAdminPassword("password-dari-env")).toBe(false);
    expect(checkAdminPassword("password-baru-admin")).toBe(true);
    clearAdminPassword();
    expect(checkAdminPassword("password-dari-env")).toBe(true);
    delete process.env.ADMIN_PASSWORD;
    delete process.env.SESSION_SECRET;
  });
});

describe("settings", () => {
  it("WhatsApp defaults to the CS number and ignores the old placeholder env", () => {
    process.env.COMPANY_WHATSAPP = "6280000000000";
    expect(site.whatsapp).toBe("6285640877469");
    saveSettings({ whatsapp: "6281111111111" });
    expect(site.whatsapp).toBe("6281111111111");
    delete process.env.COMPANY_WHATSAPP;
  });
});

describe("uploads", () => {
  it("accepts real PNG and rejects disguised files", async () => {
    process.env.DATABASE_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "zde-")), "zde.db");
    const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
    const name = await saveImage(new File([png], "x.png"));
    expect(name).toMatch(/^[a-f0-9]{24}\.png$/);
    await expect(saveImage(new File(["<svg onload=alert(1)>"], "x.png"))).rejects.toThrow();
    process.env.DATABASE_PATH = ":memory:";
  });
});
