"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PackageEditor } from "./PackageEditor";
import { ServiceCard } from "@/components/ServiceCard";
import { ServiceIcon } from "@/components/ServiceIcon";
import { SERVICE_CATEGORIES, SERVICE_ICONS, SERVICE_TOOLS, SERVICE_TYPES, TOOL_INFO, type Service, type ServicePackage } from "@/lib/services";

export interface ServiceFormValue extends Service {
  isActive: boolean;
}

const TYPE_HELP: Record<Service["type"], string> = {
  "Web & API": "Konversi (web)",
  API: "API",
  Dokumen: "Dokumen",
  Otomasi: "Otomasi",
  Konsultasi: "Konsultasi",
  Kustom: "Kustom",
};
const CATEGORY_LABEL: Record<Service["category"], string> = {
  konversi: "Konversi & Dokumen",
  otomasi: "Otomasi",
  konsultasi: "Konsultasi & Kustom",
};
const ICON_LABEL: Record<Service["icon"], string> = {
  contact: "Kontak", code: "Kode", file: "Dokumen", workflow: "Alur", settings: "Gerigi", user: "Orang",
};

const toSlug = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/&/g, " dan ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

/** Form tambah/ubah layanan lengkap + pratinjau kartu langsung. */
export function ServiceForm({ initial, isEdit }: { initial: ServiceFormValue; isEdit: boolean }) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [benefits, setBenefits] = useState(initial.benefits.join("\n"));
  const [limits, setLimits] = useState(initial.limits.join("\n"));
  const [packages, setPackages] = useState<ServicePackage[]>(initial.packages);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = <K extends keyof ServiceFormValue>(k: K, val: ServiceFormValue[K]) => setV((x) => ({ ...x, [k]: val }));
  const splitLines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);
  const preview: Service = { ...v, benefits: splitLines(benefits), limits: splitLines(limits), packages: v.contactOnly ? [] : packages };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const body = { ...preview, isActive: v.isActive };
    try {
      const res = await fetch(isEdit ? `/api/admin/services/${initial.slug}` : "/api/admin/services", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.redirected) return void (window.location.href = res.url);
      const data = (await res.json().catch(() => ({}))) as { ok?: string; error?: string; slug?: string };
      if (!res.ok || data.error) return setError(data.error || "Gagal menyimpan.");
      router.push(`/admin/layanan?ok=${encodeURIComponent(data.ok || "Tersimpan.")}#${data.slug ?? ""}`);
      router.refresh();
    } catch {
      setError("Koneksi gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-bold">Info utama</h2>
          <div>
            <label htmlFor="name" className="label">Nama layanan</label>
            <input id="name" required maxLength={90} value={v.name} className="input" placeholder="mis. Desain Logo UMKM"
              onChange={(e) => { set("name", e.target.value); if (!slugTouched) set("slug", toSlug(e.target.value)); }} />
          </div>
          <div>
            <label htmlFor="slug" className="label">Alamat halaman (slug)</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">/layanan/</span>
              <input id="slug" required value={v.slug} disabled={isEdit} className="input disabled:bg-slate-50 disabled:text-slate-500" pattern="[a-z0-9]+(-[a-z0-9]+)*"
                onChange={(e) => { setSlugTouched(true); set("slug", e.target.value.toLowerCase()); }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">{isEdit ? "Slug tidak bisa diubah agar tautan & pesanan lama tetap valid." : "Huruf kecil, angka, strip. Terisi otomatis dari nama."}</p>
          </div>
          <div>
            <label htmlFor="short" className="label">Deskripsi singkat (tampil di kartu)</label>
            <textarea id="short" required maxLength={200} rows={2} value={v.short} onChange={(e) => set("short", e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="description" className="label">Deskripsi lengkap (halaman detail)</label>
            <textarea id="description" required maxLength={2000} rows={5} value={v.description} onChange={(e) => set("description", e.target.value)} className="input" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="label">Filter kategori</label>
              <select id="category" value={v.category} onChange={(e) => set("category", e.target.value as Service["category"])} className="input">
                {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="type" className="label">Label jenis di kartu</label>
              <select id="type" value={v.type} onChange={(e) => set("type", e.target.value as Service["type"])} className="input">
                {SERVICE_TYPES.map((t) => <option key={t} value={t}>{TYPE_HELP[t]}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500">Jenis &quot;API&quot; / &quot;Konversi (web)&quot; juga muncul di filter Web &amp; API.</p>
            </div>
            <div>
              <label htmlFor="estimate" className="label">Estimasi waktu</label>
              <input id="estimate" required maxLength={60} value={v.estimate} onChange={(e) => set("estimate", e.target.value)} className="input" placeholder="mis. Instan – maks. 1×24 jam" />
            </div>
            <div>
              <label htmlFor="badge" className="label">Pita sorotan (opsional)</label>
              <input id="badge" maxLength={24} value={v.badge ?? ""} onChange={(e) => set("badge", e.target.value)} className="input" placeholder="mis. Hasil instan / Terlaris" />
            </div>
          </div>
          <fieldset>
            <legend className="label">Ikon</legend>
            <div className="flex flex-wrap gap-2">
              {SERVICE_ICONS.map((i) => (
                <label key={i} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm ${v.icon === i ? "border-brand-600 bg-brand-50 text-brand-600" : "border-slate-200"}`}>
                  <input type="radio" name="icon" value={i} checked={v.icon === i} onChange={() => set("icon", i)} className="sr-only" />
                  <ServiceIcon kind={i} className="size-5" /> {ICON_LABEL[i]}
                </label>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-bold">Harga & paket</h2>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={!!v.contactOnly} onChange={(e) => set("contactOnly", e.target.checked)} className="size-5 accent-brand-600" />
            Tanpa pembayaran online (harga &quot;Sesuai kebutuhan&quot;, tombol Konsultasi)
          </label>
          {!v.contactOnly && (
            <div>
              <label htmlFor="tool" className="label">Tool di dashboard pelanggan</label>
              <select id="tool" value={v.tool ?? ""} onChange={(e) => set("tool", (e.target.value || undefined) as Service["tool"])} className="input">
                <option value="">Tidak ada (layanan dikerjakan tim)</option>
                {SERVICE_TOOLS.map((t) => <option key={t} value={t}>{TOOL_INFO[t].name} — kuota per {TOOL_INFO[t].unit}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500">Bila dipilih, kuota paket masuk ke akun pelanggan setelah lunas dan tool bisa dipakai sendiri dari menu Akun.</p>
            </div>
          )}
          {!v.contactOnly && (
            <>
              <p className="text-xs text-slate-500">Harga di sini = harga yang ditagihkan lewat DOKU. Harga terendah tampil sebagai &quot;Mulai Rp …&quot; di kartu.</p>
              <PackageEditor initial={initial.packages} onChange={setPackages} quotaUnit={v.tool ? TOOL_INFO[v.tool].unit : undefined} />
            </>
          )}
        </section>

        <section className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-bold">Detail (halaman layanan)</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="input" className="label">Yang perlu disiapkan pelanggan</label>
              <textarea id="input" maxLength={200} rows={2} value={v.input} onChange={(e) => set("input", e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="output" className="label">Hasil yang diterima</label>
              <textarea id="output" maxLength={200} rows={2} value={v.output} onChange={(e) => set("output", e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="benefits" className="label">Yang didapat (satu per baris)</label>
              <textarea id="benefits" rows={5} value={benefits} onChange={(e) => setBenefits(e.target.value)} className="input" />
            </div>
            <div>
              <label htmlFor="limits" className="label">Batasan / ketentuan (satu per baris)</label>
              <textarea id="limits" rows={5} value={limits} onChange={(e) => setLimits(e.target.value)} className="input" />
            </div>
          </div>
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
        <div className="card space-y-3 p-5">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={v.isActive} onChange={(e) => set("isActive", e.target.checked)} className="size-5 accent-brand-600" /> Tampil di situs
          </label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <button disabled={busy} className="btn-primary w-full">{busy ? "Menyimpan…" : isEdit ? "Simpan perubahan" : "Tambah layanan"}</button>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">Pratinjau kartu</p>
          <div className="pointer-events-none mt-4">
            <ServiceCard s={preview} />
          </div>
        </div>
      </aside>
    </form>
  );
}
