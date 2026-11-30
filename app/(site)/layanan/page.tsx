import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ServiceExplorer } from "@/components/ServiceExplorer";
import { CtaBanner } from "@/components/CtaBanner";
import { getServices } from "@/lib/catalog";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { rupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Lini Bisnis & Harga Layanan", description: "Daftar lengkap layanan digital ZDE beserta paket dan harga pasti dalam Rupiah." };

export default function LayananPage() {
  const services = getServices();
  const priced = services.filter((s) => !s.contactOnly);
  return (
    <>
      <PageHero title="Lini Bisnis & Harga" subtitle="Semua harga dalam Rupiah dan sudah final — total yang Anda bayar sama dengan yang tertera." crumbs={[{ label: "Lini Bisnis" }]} />
      <section className="bg-brand-50/50 py-8 sm:py-16">
        <div className="container-x"><ServiceExplorer services={services} withSearch /></div>
      </section>
      <section className="py-10 sm:py-16">
        <div className="container-x">
          <h2 className="section-title mb-2">Daftar Harga Lengkap</h2>
          <p className="mb-6 text-slate-600 sm:mb-8">Harga per paket. Tidak ada biaya admin atau PPN tambahan.</p>
          {/* Mobile: kartu per layanan (tabel lebar sulit dibaca di HP) */}
          <ul className="space-y-4 md:hidden">
            {priced.map((s) => (
              <li key={s.slug} className="card overflow-hidden">
                <p className="bg-navy-900 px-4 py-3 text-sm font-semibold text-white">{s.name}<span className="block text-xs font-normal text-white/70">{s.estimate}</span></p>
                <ul className="divide-y divide-slate-100">
                  {s.packages.map((p) => (
                    <li key={p.id}>
                      <Link href={`/pesan/${s.slug}?paket=${p.id}`} className="flex min-h-14 items-center gap-3 px-4 py-3 active:bg-brand-50">
                        <span className="flex-1 text-sm"><span className="block font-medium text-navy-900">{p.name}</span><span className="text-xs text-slate-400">{p.detail}</span></span>
                        <span className="text-sm font-bold whitespace-nowrap text-navy-900">{rupiah(p.price)}</span>
                        <ChevronRight className="size-4 text-slate-300" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="card p-4 text-sm"><span className="font-semibold text-navy-900">Layanan Khusus Sesuai Kebutuhan</span><span className="block text-slate-500">Penawaran tertulis setelah diskusi — <Link href="/hubungi-kami" className="font-semibold text-brand-600">hubungi kami</Link></span></li>
          </ul>
          <div className="card hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-navy-900 text-white">
                <tr><th className="px-5 py-4 font-semibold">Layanan</th><th className="px-5 py-4 font-semibold">Paket</th><th className="px-5 py-4 font-semibold">Estimasi</th><th className="px-5 py-4 text-right font-semibold">Harga</th></tr>
              </thead>
              <tbody>
                {priced.flatMap((s) => s.packages.map((p, i) => (
                  <tr key={s.slug + p.id} className="border-t border-slate-100 even:bg-brand-50/40">
                    <td className="px-5 py-3 font-medium text-navy-900">{i === 0 ? s.name : ""}</td>
                    <td className="px-5 py-3">{p.name}<span className="block text-xs text-slate-400">{p.detail}</span></td>
                    <td className="px-5 py-3 text-slate-500">{s.estimate}</td>
                    <td className="px-5 py-3 text-right font-semibold whitespace-nowrap text-navy-900">{rupiah(p.price)}</td>
                  </tr>
                )))}
                <tr className="border-t border-slate-100"><td className="px-5 py-3 font-medium text-navy-900">Layanan Khusus Sesuai Kebutuhan</td><td className="px-5 py-3" colSpan={2}>Penawaran tertulis setelah diskusi (tanpa pembayaran online)</td><td className="px-5 py-3 text-right font-semibold">Hubungi kami</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
