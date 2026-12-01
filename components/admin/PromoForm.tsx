/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import { FloatingPanel, PromoPopup } from "@/components/PromoLayer";
import type { PublicPromo } from "@/lib/promos";

export interface PromoFormValues {
  kind: "floating" | "popup";
  title: string;
  subtitle: string;
  link_url: string;
  cta_label: string;
  is_active: boolean;
  starts_at: string;
  ends_at: string;
  frequency: "always" | "session" | "daily" | "once";
  pages: "all" | "home";
  priority: number;
  image: string | null;
}

const FREQ = [
  { v: "session", l: "Sekali per kunjungan (sesi)" },
  { v: "daily", l: "Sekali per hari" },
  { v: "once", l: "Sekali saja per perangkat" },
  { v: "always", l: "Setiap halaman dibuka" },
];

export function PromoForm({ action, initial, isEdit }: { action: string; initial: PromoFormValues; isEdit: boolean }) {
  const [v, setV] = useState(initial);
  const [preview, setPreview] = useState<string | null>(initial.image);
  const [removeImg, setRemoveImg] = useState(false);
  const set = <K extends keyof PromoFormValues>(k: K, val: PromoFormValues[K]) => setV((o) => ({ ...o, [k]: val }));

  useEffect(() => () => { if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview); }, [preview]);

  const pub: PublicPromo = {
    id: 0, kind: v.kind, title: v.title || "Judul promo", subtitle: v.subtitle || null, cta_label: v.cta_label || null,
    frequency: v.frequency, pages: v.pages, updated_at: "", image: removeImg ? null : preview, href: v.link_url ? "#" : null,
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <form method="post" action={action} encType="multipart/form-data" className="card space-y-5 p-5 sm:p-6">
        <fieldset>
          <legend className="label">Jenis tampilan</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["floating", "Panel event kanan bawah", "Lingkaran kecil melayang di pojok kanan bawah, seperti di Shopee. Bisa ditutup pengunjung."],
              ["popup", "Popup promo", "Kotak di tengah layar saat halaman dibuka. Cocok untuk pengumuman/diskon besar."],
            ] as const).map(([k, t, d]) => (
              <label key={k} className={`cursor-pointer rounded-xl border-2 p-4 transition ${v.kind === k ? "border-brand-600 bg-brand-50" : "border-slate-100 hover:border-brand-100"}`}>
                <input type="radio" name="kind" value={k} checked={v.kind === k} onChange={() => set("kind", k)} className="sr-only" />
                <span className="block font-semibold text-navy-900">{t}</span>
                <span className="mt-1 block text-xs text-slate-500">{d}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="title" className="label">Judul</label>
          <input id="title" name="title" required minLength={2} maxLength={80} value={v.title} onChange={(e) => set("title", e.target.value)} className="input" placeholder="Contoh: Diskon 20% Convert VCF" />
        </div>
        <div>
          <label htmlFor="subtitle" className="label">Keterangan <span className="font-normal text-slate-400">(popup)</span></label>
          <textarea id="subtitle" name="subtitle" rows={2} maxLength={200} value={v.subtitle} onChange={(e) => set("subtitle", e.target.value)} className="input" placeholder="Berlaku sampai 31 Desember untuk semua paket." />
        </div>

        <div>
          <span className="label">Gambar <span className="font-normal text-slate-400">(PNG/JPG/WEBP/GIF, maks. 2 MB)</span></span>
          <div className="flex flex-wrap items-center gap-4">
            {preview && !removeImg && <img src={preview} alt="" className="size-20 rounded-xl object-cover ring-1 ring-slate-200" />}
            <input
              type="file" name="image" accept="image/png,image/jpeg,image/webp,image/gif"
              className="text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:font-semibold file:text-brand-600"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPreview(URL.createObjectURL(f)); setRemoveImg(false); } }}
            />
            {isEdit && initial.image && (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                <input type="checkbox" name="remove_image" checked={removeImg} onChange={(e) => setRemoveImg(e.target.checked)} /> Hapus gambar
              </label>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400">Panel kanan bawah: gambar persegi (mis. 300×300). Popup: gambar 4:5 atau 1:1.</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="link_url" className="label">Tautan saat diklik</label>
            <input id="link_url" name="link_url" value={v.link_url} onChange={(e) => set("link_url", e.target.value)} className="input" placeholder="/layanan/convert-txt-vcf atau https://…" />
          </div>
          <div>
            <label htmlFor="cta_label" className="label">Teks tombol</label>
            <input id="cta_label" name="cta_label" maxLength={30} value={v.cta_label} onChange={(e) => set("cta_label", e.target.value)} className="input" placeholder="Cek di sini" />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="starts_at" className="label">Mulai tayang (WIB)</label>
            <input id="starts_at" name="starts_at" type="datetime-local" value={v.starts_at} onChange={(e) => set("starts_at", e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="ends_at" className="label">Selesai tayang (WIB)</label>
            <input id="ends_at" name="ends_at" type="datetime-local" value={v.ends_at} onChange={(e) => set("ends_at", e.target.value)} className="input" />
          </div>
        </div>
        <p className="-mt-3 text-xs text-slate-400">Kosongkan bila ingin langsung tayang / tanpa batas waktu.</p>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="frequency" className="label">Frekuensi</label>
            <select id="frequency" name="frequency" value={v.frequency} onChange={(e) => set("frequency", e.target.value as PromoFormValues["frequency"])} className="input">
              {FREQ.map((f) => <option key={f.v} value={f.v}>{f.l}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pages" className="label">Tampil di</label>
            <select id="pages" name="pages" value={v.pages} onChange={(e) => set("pages", e.target.value as PromoFormValues["pages"])} className="input">
              <option value="all">Semua halaman</option>
              <option value="home">Beranda saja</option>
            </select>
          </div>
          <div>
            <label htmlFor="priority" className="label">Prioritas (0–100)</label>
            <input id="priority" name="priority" type="number" min={0} max={100} value={v.priority} onChange={(e) => set("priority", Number(e.target.value))} className="input" />
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-xl bg-brand-50 p-4 text-sm font-medium text-navy-900">
          <input type="checkbox" name="is_active" checked={v.is_active} onChange={(e) => set("is_active", e.target.checked)} className="size-5 accent-brand-600" />
          Aktifkan promo ini
        </label>

        <button className="btn-primary w-full sm:w-auto">{isEdit ? "Simpan perubahan" : "Buat promo"}</button>
      </form>

      <aside className="xl:sticky xl:top-6 xl:self-start">
        <p className="mb-3 text-sm font-semibold text-slate-500">Pratinjau</p>
        <div className="relative grid min-h-[420px] place-items-center overflow-hidden rounded-3xl border border-slate-200 bg-[linear-gradient(180deg,#f3f7fd,#fff)] p-5">
          {v.kind === "popup" ? (
            <div className="w-full"><PromoPopup p={pub} onClose={() => {}} preview /></div>
          ) : (
            <>
              <div className="absolute inset-x-6 top-6 space-y-3" aria-hidden>
                <div className="h-4 w-2/3 rounded bg-slate-200" /><div className="h-3 w-full rounded bg-slate-100" /><div className="h-3 w-5/6 rounded bg-slate-100" />
                <div className="mt-6 h-24 rounded-2xl bg-slate-100" />
              </div>
              <div className="absolute right-5 bottom-20"><FloatingPanel p={pub} preview /></div>
              <span className="absolute right-5 bottom-5 grid size-12 place-items-center rounded-full bg-[#25D366] text-xs font-semibold text-white" aria-hidden>WA</span>
            </>
          )}
        </div>
        <p className="mt-3 text-xs text-slate-400">Hanya 1 panel & 1 popup yang tayang bersamaan (prioritas tertinggi). Promo disembunyikan otomatis di halaman pesan & pembayaran.</p>
      </aside>
    </div>
  );
}
