import Link from "next/link";
import { ArrowRight, Zap, ShieldCheck, Eye, Timer, MapPin, Link2, Lightbulb, TrendingUp, Info } from "lucide-react";
import { HeroPreview } from "@/components/HeroPreview";
import { Reveal } from "@/components/Reveal";
import { ServiceExplorer } from "@/components/ServiceExplorer";
import { OrderSteps } from "@/components/OrderSteps";
import { DokuBadge, PaymentMethods } from "@/components/PaymentMethods";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CtaBanner } from "@/components/CtaBanner";
import { VcfPlayground } from "@/components/VcfPlayground";
import { LegalCard } from "@/components/LegalCard";
import { startingPrice } from "@/lib/services";
import { getServices } from "@/lib/catalog";
import { homeFaqs } from "@/lib/faq";
import { activeChannelGroups } from "@/lib/payment-channels";
import { rupiah } from "@/lib/format";

const FEATURES = [
  { icon: Zap, title: "Cepat", figure: "Instan", desc: "Konversi kontak langsung jadi, dokumen maks. 1×24 jam" },
  { icon: Eye, title: "Harga jelas", figure: "Rp0", desc: "Biaya tambahan di luar harga paket" },
  { icon: Timer, title: "Terukur", figure: "Per layanan", desc: "Estimasi waktu tertulis di setiap kartu layanan" },
  { icon: ShieldCheck, title: "Aman", figure: "UU PDP", desc: "Data hanya dipakai untuk pesanan Anda, pembayaran lewat DOKU" },
];

const VALUES = [
  { icon: Link2, title: "Connect", desc: "Menghubungkan usaha dengan teknologi yang tepat guna" },
  { icon: Lightbulb, title: "Innovate", desc: "Membuat solusi praktis untuk pekerjaan berulang" },
  { icon: TrendingUp, title: "Grow", desc: "Membantu pelanggan tumbuh lewat operasional yang efisien" },
];

function SectionHead({ eyebrow, title, sub, light = false }: { eyebrow: string; title: string; sub?: string; light?: boolean }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
      <p className={`eyebrow ${light ? "text-white/60" : ""}`}>{eyebrow}</p>
      <h2 className={`section-title mt-3 ${light ? "text-white" : ""}`}>{title}</h2>
      {sub && <p className={`mt-3 text-base ${light ? "text-white/70" : "text-ink-600"}`}>{sub}</p>}
    </div>
  );
}

export default function HomePage() {
  const channelCount = activeChannelGroups().reduce((n, g) => n + g.channels.length, 0);
  const services = getServices();
  const minPrice = Math.min(...services.map(startingPrice).filter((p): p is number => p !== null));

  return (
    <>
      {/* HERO */}
      <section className="border-b border-ink-900/8 bg-brand-50">
        <div className="container-x grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:py-24">
          <div className="enter">
            <p className="eyebrow"><MapPin className="size-4" strokeWidth={1.5} aria-hidden /> Zan Digital Ekonomi · Semarang</p>
            <h1 className="mt-5 text-[2.25rem] leading-[1.08] font-semibold sm:text-5xl sm:tracking-[-0.02em] xl:text-[3.5rem] xl:tracking-[-0.03em]">
              Data kontak, dokumen, dan administrasi usaha Anda, kami rapikan
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-600">
              Konversi TXT ke VCF, pengolahan dokumen, otomasi data, dan konsultasi teknis untuk perorangan dan UMKM. Harga tertera sebelum bayar, pembayaran lewat DOKU.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="#layanan" className="btn-primary min-h-12 px-6 text-base">Lihat layanan &amp; harga <ArrowRight className="size-[18px]" strokeWidth={1.75} aria-hidden /></Link>
              <Link href="#coba" className="btn-ghost min-h-12 px-6 text-base">Coba konversi gratis</Link>
            </div>
            <p className="mt-6 text-sm text-ink-500">Mulai <span className="font-medium text-ink-900">{rupiah(minPrice)}</span> · {channelCount} metode bayar · data dilindungi sesuai UU PDP</p>
          </div>
          <div className="enter [animation-delay:60ms]">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* KENAPA ZDE */}
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHead eyebrow="Kenapa ZDE" title="Harga, waktu, dan hasil jelas sejak awal" />
          <dl className="grid gap-px overflow-hidden rounded-2xl border border-ink-900/8 bg-ink-900/8 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-white p-6">
                <dt className="flex items-center gap-2 text-sm text-ink-500"><f.icon className="size-[18px]" strokeWidth={1.5} aria-hidden /> {f.title}</dt>
                <dd className="mt-4 text-[1.75rem] leading-none font-semibold text-ink-900">{f.figure}</dd>
                <dd className="mt-2 text-sm text-ink-600">{f.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* TENTANG */}
      <section id="tentang" className="scroll-mt-20 border-t border-ink-900/8 py-16 sm:py-24">
        <div className="container-x grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <Reveal>
            <p className="eyebrow">Tentang ZDE</p>
            <h2 className="section-title mt-3">Mitra digital untuk perorangan, UMKM, hingga perusahaan</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-600">
              Zan Digital Ekonomi (ZDE) menyediakan layanan solusi digital dan jasa berbasis teknologi yang berfokus pada efisiensi operasional dan pengolahan data. Berbasis di Semarang, kami melayani pelanggan di seluruh Indonesia secara daring.
            </p>
            <ul className="mt-8 divide-y divide-ink-900/8 border-y border-ink-900/8">
              {VALUES.map((v) => (
                <li key={v.title} className="flex gap-4 py-4">
                  <v.icon className="mt-0.5 size-[18px] shrink-0 text-ink-500" strokeWidth={1.5} aria-hidden />
                  <span><span className="block font-medium text-ink-900">{v.title}</span><span className="text-sm text-ink-600">{v.desc}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}><LegalCard /></Reveal>
        </div>
      </section>

      {/* LAYANAN */}
      <section id="layanan" className="scroll-mt-20 border-t border-ink-900/8 bg-brand-50 py-16 sm:py-24">
        <div className="container-x">
          <SectionHead eyebrow="Layanan & Harga" title={`${services.length} layanan dengan harga tertera`} sub="Harga dalam Rupiah. Rincian lengkap tampil sebelum Anda membayar" />
          <ServiceExplorer services={services} />
          <p className="mt-8 flex items-start justify-center gap-2 text-center text-sm text-ink-500">
            <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.5} aria-hidden /> Total harga final tampil di halaman pemesanan sebelum pembayaran
          </p>
        </div>
      </section>

      {/* PRATINJAU GRATIS */}
      <section id="coba" className="scroll-mt-20 bg-navy-900 py-16 sm:py-24">
        <div className="container-x">
          <SectionHead light eyebrow="Coba gratis" title="Coba konversi TXT ke VCF di sini" sub="Tempel daftar kontak dan lihat hasilnya langsung. Nomor dirapikan ke +62 dan baris duplikat dibuang" />
          <Reveal delay={100}><VcfPlayground /></Reveal>
        </div>
      </section>

      {/* CARA PESAN */}
      <section id="cara-pesan" className="scroll-mt-20 py-16 sm:py-24">
        <div className="container-x">
          <SectionHead eyebrow="Cara pesan" title="Dari memilih paket sampai hasil diterima" />
          <OrderSteps />
        </div>
      </section>

      {/* PEMBAYARAN */}
      <section id="pembayaran" className="scroll-mt-20 bg-brand-50 py-16 sm:py-24">
        <div className="container-x">
          <SectionHead eyebrow="Pembayaran" title={`${channelCount} metode pembayaran lewat DOKU`} sub="E-wallet, QRIS, virtual account bank, kartu, dan gerai ritel" />
          <Reveal className="-mt-2 mb-8"><DokuBadge /></Reveal>
          <Reveal delay={100}><PaymentMethods /></Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-16 sm:py-24">
        <div className="container-x max-w-3xl">
          <SectionHead eyebrow="FAQ" title="Pertanyaan yang sering ditanyakan" />
          <FaqAccordion items={homeFaqs} />
          <div className="mt-8 text-center">
            <Link href="/faq" className="btn-ghost min-h-12">Lihat semua pertanyaan</Link>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
