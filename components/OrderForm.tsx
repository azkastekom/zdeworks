"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Lock, ShieldCheck, ArrowRight } from "lucide-react";
import type { Service } from "@/lib/services";
import { rupiah } from "@/lib/format";
import { MobileActionBar } from "./MobileActionBar";

export interface OrderUser { name: string; email: string; phone: string | null }

export function OrderForm({ service, initialPackage, user }: { service: Service; initialPackage?: string; user: OrderUser }) {
  const [pkgId, setPkgId] = useState(service.packages.find((p) => p.id === initialPackage)?.id ?? service.packages[0]!.id);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pkg = service.packages.find((p) => p.id === pkgId)!;
  const errorRef = useRef<HTMLParagraphElement>(null);

  // di HP, pesan error ada di bawah form — gulir ke sana agar terlihat
  useEffect(() => {
    if (error) errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [error]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    if (!f.get("agree")) return setError("Anda perlu menyetujui Syarat & Ketentuan dan Kebijakan Privasi.");
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: service.slug,
          package: pkgId,
          name: f.get("name"),
          phone: f.get("phone"),
          notes: f.get("notes") ?? "",
          agree: true,
          website: f.get("website") ?? "",
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        window.location.href = `/masuk?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
        return;
      }
      if (!res.ok) throw new Error(data?.error?.message ?? "Gagal membuat pesanan");
      try { localStorage.setItem("zde:last-order", data.invoice); } catch { /* abaikan */ }
      window.location.href = data.payment_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5 sm:gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5 sm:space-y-8">
        <fieldset className="card p-4 sm:p-6">
          <legend className="sr-only">Pilih paket</legend>
          <h2 className="mb-4 flex items-center gap-3 text-lg font-bold"><span className="grid size-7 place-items-center rounded-full bg-accent-500 text-xs text-white">1</span>Pilih paket</h2>
          <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
            {service.packages.map((p) => (
              <label key={p.id} className={`relative cursor-pointer rounded-xl border-2 p-3.5 transition sm:p-4 ${pkgId === p.id ? "border-brand-600 bg-brand-50" : "border-slate-100 hover:border-brand-100"}`}>
                <input type="radio" name="package" value={p.id} checked={pkgId === p.id} onChange={() => setPkgId(p.id)} className="sr-only" />
                <span className="block font-semibold text-navy-900">{p.name}</span>
                <span className="block text-xs text-slate-500">{p.detail}</span>
                <span className="mt-2 block font-display text-lg font-bold text-brand-600">{rupiah(p.price)}</span>
                {pkgId === p.id && <span className="absolute top-3 right-3 size-3 rounded-full bg-brand-600 ring-4 ring-brand-100" aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="card space-y-5 p-4 sm:p-6">
          <legend className="sr-only">Data pemesan</legend>
          <h2 className="flex items-center gap-3 text-lg font-bold"><span className="grid size-7 place-items-center rounded-full bg-accent-500 text-xs text-white">2</span>Data pemesan</h2>
          <div>
            <label htmlFor="name" className="label">Nama lengkap</label>
            <input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" defaultValue={user.name} className="input" placeholder="Nama sesuai identitas" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" type="email" value={user.email} readOnly className="input bg-slate-50 text-slate-500" />
              <p className="mt-1 text-xs text-slate-400">Email akun Anda · hasil & bukti bayar dikirim ke sini</p>
            </div>
            <div>
              <label htmlFor="phone" className="label">Nomor WhatsApp</label>
              <input id="phone" name="phone" type="tel" required inputMode="tel" autoComplete="tel" pattern="^(\+?62|0)8[0-9]{7,12}$" defaultValue={user.phone ? `0${user.phone.replace(/^62/, "")}` : ""} className="input" placeholder="08xxxxxxxxxx" />
            </div>
          </div>
          <div>
            <label htmlFor="notes" className="label">Detail kebutuhan <span className="font-normal text-slate-400">(opsional)</span></label>
            <textarea id="notes" name="notes" rows={4} maxLength={2000} className="input" placeholder={service.slug.includes("vcf") ? "Contoh: jumlah kontak ±800, file dikirim via email setelah bayar" : "Jelaskan kebutuhan Anda secara singkat"} />
            <p className="mt-1 text-xs text-slate-400">
              {service.tool
                ? "Setelah pembayaran lunas, kuota langsung masuk ke dashboard akun Anda dan tool bisa dipakai sendiri kapan saja."
                : "File input dapat dikirim melalui email/WhatsApp CS setelah pembayaran, dengan menyertakan kode order."}
            </p>
          </div>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-navy-900 p-5 text-white">
            <h2 className="font-display font-semibold text-white">Ringkasan pesanan</h2>
          </div>
          <div className="space-y-4 p-5 text-sm">
            <div>
              <p className="font-semibold text-navy-900">{service.name}</p>
              <p className="text-slate-500">{pkg.name}</p>
            </div>
            <dl className="space-y-2 border-y border-dashed border-slate-200 py-4">
              <div className="flex justify-between"><dt className="text-slate-500">Harga paket</dt><dd>{rupiah(pkg.price)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Biaya admin</dt><dd>{rupiah(0)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Estimasi</dt><dd>{service.estimate}</dd></div>
            </dl>
            <div className="flex items-baseline justify-between">
              <span className="font-semibold text-navy-900">Total bayar</span>
              <span className="font-display text-2xl font-bold text-navy-900">{rupiah(pkg.price)}</span>
            </div>
            <label className="flex cursor-pointer gap-3 rounded-xl bg-brand-50 p-3 text-xs leading-relaxed text-slate-600">
              <input type="checkbox" name="agree" required className="mt-0.5 size-5 shrink-0 accent-brand-600 lg:size-4" />
              <span>Saya telah membaca dan menyetujui <Link href="/syarat-ketentuan" target="_blank" className="font-semibold text-brand-600">Syarat &amp; Ketentuan</Link>, <Link href="/kebijakan-privasi" target="_blank" className="font-semibold text-brand-600">Kebijakan Privasi</Link>, serta <Link href="/pengiriman-dan-pengembalian-dana" target="_blank" className="font-semibold text-brand-600">Kebijakan Refund</Link>.</span>
            </label>
            {error && <p ref={errorRef} role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700">{error}</p>}
            <button type="submit" disabled={loading} className="btn-primary hidden w-full py-3.5 lg:flex">
              {loading ? <><Loader2 className="size-4 animate-spin" aria-hidden /> Memproses…</> : <><Lock className="size-4" aria-hidden /> Bayar {rupiah(pkg.price)} <ArrowRight className="size-4" aria-hidden /></>}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400"><ShieldCheck className="size-4" aria-hidden /> Anda akan diarahkan ke halaman pembayaran DOKU</p>
          </div>
        </div>
      </aside>

      <MobileActionBar label={`Total · ${pkg.name}`} value={rupiah(pkg.price)}>
        <button type="submit" disabled={loading} className="btn-primary shrink-0 px-5 py-3.5">
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />} Bayar
        </button>
      </MobileActionBar>
    </form>
  );
}
