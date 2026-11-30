import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Zap, ShieldCheck, Eye, Timer, MapPin, Lock, BadgeCheck } from "lucide-react";
import { OrbitGlobe } from "@/components/OrbitGlobe";
import { Reveal } from "@/components/Reveal";
import { ServiceExplorer } from "@/components/ServiceExplorer";
import { OrderSteps } from "@/components/OrderSteps";
import { PaymentMethods } from "@/components/PaymentMethods";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CtaBanner } from "@/components/CtaBanner";
import { CountUp } from "@/components/CountUp";
import { VcfPlayground } from "@/components/VcfPlayground";
import { services } from "@/lib/services";
import { faqs } from "@/lib/faq";
import { activeChannelGroups } from "@/lib/payment-channels";

const FEATURES = [
  { icon: Zap, title: "Cepat", desc: "Proses instan sampai 1×24 jam" },
  { icon: ShieldCheck, title: "Aman", desc: "Data dilindungi sesuai UU PDP" },
  { icon: Eye, title: "Transparan", desc: "Harga jelas sebelum bayar" },
  { icon: Timer, title: "Terukur", desc: "Estimasi waktu di tiap layanan" },
];

export default function HomePage() {
  const channelCount = activeChannelGroups().reduce((n, g) => n + g.channels.length, 0);
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-100),transparent_55%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(11_46_107/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(11_46_107/0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="container-x relative grid items-center gap-6 pt-8 pb-6 sm:gap-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div>
            <Reveal>
              <span className="eyebrow"><MapPin className="size-3.5" aria-hidden /> Semarang, Jawa Tengah</span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-4 text-[2.05rem] leading-[1.12] sm:mt-5 font-extrabold tracking-tight sm:text-5xl lg:text-[2.6rem] xl:text-[2.95rem]">
                Solusi Layanan Digital &amp; Otomasi Terpadu untuk{" "}
                <span className="relative inline-block bg-gradient-to-r from-brand-600 to-brand-500 bg-clip-text text-transparent">
                  Kebutuhan Bisnis Anda
                  <svg className="absolute -bottom-2 left-0 h-3 w-full text-accent-500" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 9 Q 150 -2 298 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="320" strokeDashoffset="320" style={{ animation: "dash 1.4s .6s ease forwards" }} />
                  </svg>
                </span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:mt-7 sm:text-lg">
                Menyediakan layanan pengelolaan sistem digital, konversi dokumen, dan perangkat lunak pendukung operasional yang cepat, aman, dan transparan.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
              <Link href="/layanan" className="btn-secondary px-4 whitespace-nowrap sm:px-6">Lihat Lini Bisnis</Link>
              <Link href="/layanan" className="btn-primary px-4 whitespace-nowrap sm:px-6">Pesan Sekarang <ArrowRight className="hidden size-4 sm:block" aria-hidden /></Link>
            </Reveal>
            <Reveal delay={320} className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 sm:mt-10 sm:gap-x-6 sm:text-sm">
              <span className="flex items-center gap-2"><Lock className="size-4 text-brand-600" aria-hidden /> Pembayaran via DOKU</span>
              <span className="flex items-center gap-2"><BadgeCheck className="size-4 text-brand-600" aria-hidden /> Harga final, tanpa biaya tersembunyi</span>
            </Reveal>
          </div>

          <Reveal delay={150} className="relative mx-auto aspect-square w-full max-w-[340px] sm:max-w-[560px]">
            <div className="absolute inset-[6%] rounded-full bg-gradient-to-br from-brand-50 to-brand-100" aria-hidden />
            <OrbitGlobe />
            {[
              { label: "Aman", pos: "top-[10%] right-[6%]", delay: "0s" },
              { label: "Cepat", pos: "top-[30%] left-0", delay: "1.5s" },
              { label: "Transparan", pos: "bottom-[14%] right-[2%]", delay: "3s" },
            ].map((b) => (
              <span key={b.label} className={`absolute ${b.pos} flex animate-float items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs sm:gap-2 sm:px-4 sm:py-2 sm:text-sm font-semibold text-navy-900 shadow-lift backdrop-blur`} style={{ animationDelay: b.delay }}>
                <span className="size-2.5 rounded-full bg-accent-500" aria-hidden />{b.label}
              </span>
            ))}
            <p className="absolute bottom-0 left-1/2 hidden -translate-x-1/2 text-xs text-slate-400 sm:block">Seret globe untuk memutar</p>
          </Reveal>
        </div>

        {/* 4 keunggulan */}
        <div className="container-x relative pb-12 sm:pb-16">
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 90}>
                <div className="group card flex h-full flex-col items-start gap-3 p-4 transition sm:flex-row sm:items-center sm:gap-4 sm:p-5 hover:-translate-y-1 hover:border-brand-100 hover:shadow-lift">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:rotate-6 group-hover:bg-brand-600 group-hover:text-white">
                    <f.icon className="size-6" aria-hidden />
                  </span>
                  <div>
                    <h2 className="font-bold">{f.title}</h2>
                    <p className="text-sm text-slate-500">{f.desc}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* MITRA DIGITAL */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white to-brand-100 p-6 shadow-soft sm:p-10">
              <Image src="/images/zde-icon.png" alt="" width={400} height={309} className="mx-auto w-4/5 animate-float drop-shadow-xl" />
              <div className="absolute right-6 bottom-6 rounded-2xl bg-navy-900 px-5 py-3 text-white shadow-lift">
                <p className="font-display font-semibold">Semarang</p>
                <p className="text-xs text-white/70">Jawa Tengah</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <span className="eyebrow">Tentang ZDE</span>
            <h2 className="section-title mt-4">Mitra Digital Anda</h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              Zan Digital Ekonomi adalah penyedia layanan solusi digital dan jasa berbasis teknologi yang berfokus pada efisiensi operasional, pengolahan data, dan kebutuhan layanan digital pelanggan di Indonesia.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              Kami beroperasi sesuai regulasi yang berlaku dan mengutamakan keakuratan serta keamanan data setiap pengguna.
            </p>
            <dl className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
              <div className="rounded-2xl bg-white p-3 text-center shadow-soft sm:p-4">
                <dt className="text-xs text-slate-500">Lini layanan</dt>
                <dd className="font-display text-2xl font-bold text-navy-900 sm:text-3xl"><CountUp to={services.length} /></dd>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-soft sm:p-4">
                <dt className="text-xs text-slate-500">Metode bayar</dt>
                <dd className="font-display text-2xl font-bold text-navy-900 sm:text-3xl"><CountUp to={channelCount} /></dd>
              </div>
              <div className="rounded-2xl bg-white p-3 text-center shadow-soft sm:p-4">
                <dt className="text-xs text-slate-500">Maks. waktu dokumen</dt>
                <dd className="font-display text-2xl font-bold text-navy-900 sm:text-3xl"><CountUp to={24} /><span className="text-base sm:text-xl"> jam</span></dd>
              </div>
            </dl>
            <Link href="/tentang-kami" className="btn-secondary mt-8">Selengkapnya <ArrowRight className="size-4" aria-hidden /></Link>
          </Reveal>
        </div>
      </section>

      {/* LINI BISNIS */}
      <section id="lini-bisnis" className="py-14 sm:py-20">
        <div className="container-x">
          <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <span className="eyebrow">Layanan</span>
            <h2 className="section-title mt-4">Lini Bisnis Kami</h2>
            <p className="mt-3 text-slate-600">Beragam layanan digital dalam satu tempat. Harga dalam Rupiah, rincian ditampilkan sebelum pembayaran.</p>
          </Reveal>
          <ServiceExplorer services={services} mobileCarousel />
        </div>
      </section>

      {/* PLAYGROUND */}
      <section className="relative overflow-hidden bg-navy-900 py-14 sm:py-20">
        <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="container-x relative">
          <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <span className="eyebrow bg-white/10 text-accent-500">Coba Gratis</span>
            <h2 className="section-title mt-4 text-white">Pratinjau Konversi TXT ke VCF</h2>
            <p className="mt-3 text-white/70">Tempel daftar kontak Anda dan lihat hasilnya langsung — nomor dinormalisasi ke +62 dan duplikat dibuang otomatis.</p>
          </Reveal>
          <Reveal delay={100}><VcfPlayground /></Reveal>
        </div>
      </section>

      {/* CARA PEMESANAN */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="container-x">
          <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <span className="eyebrow">Mudah &amp; Cepat</span>
            <h2 className="section-title mt-4">Cara Pemesanan</h2>
          </Reveal>
          <OrderSteps />
        </div>
      </section>

      {/* METODE PEMBAYARAN */}
      <section className="py-14 sm:py-20">
        <div className="container-x">
          <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
            <span className="eyebrow">Pembayaran</span>
            <h2 className="section-title mt-4">Metode Pembayaran</h2>
            <p className="mt-3 text-slate-600">Pembayaran aman melalui payment gateway resmi DOKU dengan banyak pilihan metode.</p>
          </Reveal>
          <Reveal delay={100}><PaymentMethods /></Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <Reveal className="mb-10 text-center">
            <span className="eyebrow">FAQ</span>
            <h2 className="section-title mt-4">Pertanyaan yang Sering Diajukan</h2>
          </Reveal>
          <FaqAccordion items={faqs.slice(0, 4)} />
          <div className="mt-8 text-center">
            <Link href="/faq" className="btn-secondary">Lihat Semua FAQ</Link>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
