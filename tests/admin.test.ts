import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { resetDbForTests } from "@/lib/db";
import { createPromo, getLivePromos, getPromo, promoState, promoInputSchema, safeLink, updatePromo, wibToIso, countPromo } from "@/lib/promos";
import { getPackage, getService, getServices, saveServiceOverride, resetServiceOverride } from "@/lib/catalog";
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

describe("catalog overrides", () => {
  it("price changes from admin reach checkout lookups", () => {
    expect(getPackage("konversi-dokumen", "10")?.price).toBe(15000);
    saveServiceOverride("konversi-dokumen", true, [{ id: "10", name: "1–10 halaman", detail: "", price: 12000 }]);
    expect(getPackage("konversi-dokumen", "10")?.price).toBe(12000);
    expect(getPackage("konversi-dokumen", "50")).toBeUndefined();
    resetServiceOverride("konversi-dokumen");
    expect(getPackage("konversi-dokumen", "50")?.price).toBe(40000);
  });

  it("hidden services cannot be ordered", () => {
    saveServiceOverride("api-txt-vcf", false, null);
    expect(getService("api-txt-vcf")).toBeUndefined();
    expect(getServices().some((s) => s.slug === "api-txt-vcf")).toBe(false);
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
