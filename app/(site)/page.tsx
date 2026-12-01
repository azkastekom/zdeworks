import Link from "next/link";
import { ArrowRight, Zap, ShieldCheck, Eye, Timer, MapPin, Lock, Tag, Link2, Lightbulb, TrendingUp, Info } from "lucide-react";
import { HeroGlobe } from "@/components/HeroGlobe";
import { Reveal } from "@/components/Reveal";
import { ServiceExplorer } from "@/components/ServiceExplorer";
import { OrderSteps } from "@/components/OrderSteps";
import { DokuBadge, PaymentMethods } from "@/components/PaymentMethods";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CtaBanner } from "@/components/CtaBanner";
import { CountUp } from "@/components/CountUp";
import { VcfPlayground } from "@/components/VcfPlayground";
import { LegalCard } from "@/components/LegalCard";
import { startingPrice } from "@/lib/services";
import { getServices } from "@/lib/catalog";
import { homeFaqs } from "@/lib/faq";
import { activeChannelGroups } from "@/lib/payment-channels";
import { rupiah } from "@/lib/format";

const FEATURES = [
  { icon: Zap, title: "Cepat", desc: "Proses instan sampai 1×24 jam", tone: "bg-brand-50 text-brand-600" },
  { icon: ShieldCheck, title: "Aman", desc: "Data dilindungi sesuai UU PDP", tone: "bg-accent-100 text-accent-600" },
  { icon: Eye, title: "Transparan", desc: "Harga jelas sebelum bayar", tone: "bg-brand-50 text-brand-600" },
  { icon: Timer, title: "Terukur", desc: "Estimasi waktu di tiap layanan", tone: "bg-accent-100 text-accent-600" },
];

const VALUES = [
  { icon: Link2, title: "Connect", desc: "Menghubungkan bisnis dengan teknologi yang tepat guna." },
  { icon: Lightbulb, title: "Innovate", desc: "Mengembangkan solusi praktis untuk pekerjaan berulang." },
  { icon: TrendingUp, title: "Grow", desc: "Membantu pelanggan tumbuh lewat efisiensi operasional." },
];

function SectionHead({ eyebrow, title, sub, light = false }: { eyebrow: string; title: string; sub?: string; light?: boolean }) {
  return (
    <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
      <span className={`eyebrow ${light ? "bg-white/10 text-accent-500" : ""}`}>{eyebrow}</span>
      <h2 className={`section-title mt-4 ${light ? "text-white" : ""}`}>{title}</h2>
      {sub && <p className={`mt-3 ${light ? "text-white/70" : "text-slate-600"}`}>{sub}</p>}
    </Reveal>
  );
}

export default function HomePage() {
  const channelCount = activeChannelGroups().reduce((n, g) => n + g.channels.length, 0);
  const services = getServices();
  const minPrice = Math.min(...services.map(startingPrice).filter((p): p is number => p !== null));
  const stats = [
    { value: services.length, unit: "", label: "Lini layanan digital" },
    { value: channelCount, unit: "", label: "Metode pembayaran" },
    { value: 24, unit: "jam", label: "Maks. waktu konversi dokumen" },
    { value: 0, unit: "Rp", label: "Biaya tersembunyi", prefix: true },
  ];

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-brand-100),transparent_55%)]" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgb(11_46_107/0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgb(11_46_107/0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden />
        <div className="container-x relative grid items-center gap-4 pt-4 pb-12 sm:gap-10 sm:py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <Reveal delay={80} className="lg:order-2">
            <HeroGlobe priceFrom={rupiah(minPrice)} />
          </Reveal>
          <div className="lg:order-1">
            <Reveal>
              <span className="eyebrow normal-case tracking-normal"><MapPin className="size-3.5" aria-hidden /> Semarang, Jawa Tengah</span>
            </Reveal>
            <Reveal delay={80}>
              <h1 className="mt-4 text-[2.15rem] leading-[1.1] font-extrabold tracking-tight sm:mt-5 sm:text-5xl xl:text-[3.4rem]">
                Layanan Digital &amp; Otomasi Data,{" "}
                <span className="relative inline-block text-brand-600">
                  Beres Cepat.
                  <svg className="absolute -bottom-2 left-0 h-3 w-full text-accent-500" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 9 Q 150 -2 298 7" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" strokeDasharray="320" strokeDashoffset="320" style={{ animation: "dash 600ms 400ms ease forwards" }} />
                  </svg>
                </span>
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Konversi kontak &amp; dokumen, integrasi dan otomasi data, hingga konsultasi teknis. Harga jelas sebelum bayar, data Anda terlindungi.
              </p>
            </Reveal>
            <Reveal delay={240} className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/layanan" className="btn-primary min-h-[52px] rounded-2xl px-7 text-base">Pesan Sekarang <ArrowRight className="size-5" aria-hidden /></Link>
              <Link href="#layanan" className="btn-ghost min-h-[52px] rounded-2xl px-7 text-base">Lihat Layanan &amp; Harga</Link>
            </Reveal>
            <Reveal delay={320}>
              <ul className="mt-6 space-y-2 text-sm text-slate-600">
                <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-emerald-500" aria-hidden /> Data dilindungi UU PDP</li>
                <li className="flex items-center gap-2"><Lock className="size-4 text-emerald-500" aria-hidden /> Pembayaran via DOKU</li>
                <li className="flex items-center gap-2"><Tag className="size-4 text-emerald-500" aria-hidden /> Harga final, tanpa biaya tersembunyi</li>
              </ul>
              <p className="mt-6 flex items-center gap-3 text-xs font-bold tracking-[0.3em] text-navy-900">
                CONNECT <span className="text-accent-500">•</span> INNOVATE <span className="text-accent-500">•</span> GROW
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* KENAPA ZDE */}
      <section className="bg-brand-50 py-14 sm:py-20">
        <div className="container-x">
          <SectionHead eyebrow="Kenapa ZDE" title="4 alasan pelanggan memilih kami" />
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <Reveal as="li" key={f.title} delay={i * 80}>
                <div className="group card h-full p-4 transition duration-200 hover:-translate-y-1.5 hover:shadow-lift active:-translate-y-[3px] sm:p-6">
                  <span className={`grid size-11 place-items-center rounded-xl transition duration-200 group-hover:rotate-6 ${f.tone}`}><f.icon className="size-5" aria-hidden /></span>
                  <h3 className="mt-4 font-bold">{f.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </ul>
          <dl className="mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:gap-4 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 80}>
                <div className="relative h-full overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 to-brand-600 p-4 text-white shadow-lift sm:p-6">
                  <span className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full border-[10px] border-white/10" aria-hidden />
                  <dd className="font-display text-3xl font-bold sm:text-4xl">
                    {s.prefix && <span className="mr-1 text-base font-semibold text-white/80">{s.unit}</span>}
                    <CountUp to={s.value} />
                    {!s.prefix && s.unit && <span className="ml-1 text-base font-semibold text-white/80">{s.unit}</span>}
                  </dd>
                  <dt className="mt-1 text-xs text-white/75 sm:text-sm">{s.label}</dt>
                </div>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>

      {/* TENTANG */}
      <section id="tentang" className="scroll-mt-20 py-14 sm:py-20">
        <div className="container-x grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
          <Reveal>
            <span className="eyebrow">Tentang ZDE</span>
            <h2 className="section-title mt-4">Mitra digital untuk perorangan, UMKM, hingga perusahaan</h2>
            <p className="mt-4 leading-relaxed text-slate-600">
              Zan Digital Ekonomi (ZDE) menyediakan layanan solusi digital dan jasa berbasis teknologi yang berfokus pada efisiensi operasional dan pengolahan data. Berbasis di Semarang, kami melayani pelanggan di seluruh Indonesia secara daring.
            </p>
            <ul className="mt-6 space-y-3">
              {VALUES.map((v) => (
                <li key={v.title} className="flex gap-4 rounded-2xl bg-brand-50 p-4 transition duration-200 hover:bg-brand-100/60">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm"><v.icon className="size-5" aria-hidden /></span>
                  <span><span className="block font-semibold text-navy-900">{v.title}</span><span className="text-sm text-slate-600">{v.desc}</span></span>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}><LegalCard /></Reveal>
        </div>
      </section>

      {/* LAYANAN */}
      <section id="layanan" className="scroll-mt-20 bg-brand-50/60 py-14 sm:py-20">
        <div className="container-x">
          <SectionHead eyebrow="Layanan & Harga" title={`${services.length} layanan, harga jelas di depan`} sub="Harga dalam Rupiah. Rincian lengkap tampil sebelum Anda membayar." />
          <ServiceExplorer services={services} />
          <p className="mt-6 flex items-start justify-center gap-2 text-center text-sm text-slate-500">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> Rincian dan total harga final tampil di halaman pemesanan sebelum pembayaran, tanpa biaya tersembunyi.
          </p>
        </div>
      </section>

      {/* PRATINJAU GRATIS */}
      <section className="relative overflow-hidden bg-navy-900 py-14 sm:py-20">
        <div className="pointer-events-none absolute -top-32 -left-32 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
        <div className="container-x relative">
          <SectionHead light eyebrow="Coba Gratis" title="Pratinjau Konversi TXT ke VCF" sub="Tempel daftar kontak dan lihat hasilnya langsung — nomor dinormalisasi ke +62 dan duplikat dibuang otomatis." />
          <Reveal delay={100}><VcfPlayground /></Reveal>
        </div>
      </section>

      {/* CARA PESAN */}
      <section id="cara-pesan" className="scroll-mt-20 py-14 sm:py-20">
        <div className="container-x">
          <SectionHead eyebrow="Mudah & Cepat" title="Pesan dalam 4 langkah" />
          <OrderSteps />
        </div>
      </section>

      {/* PEMBAYARAN */}
      <section id="pembayaran" className="scroll-mt-20 bg-brand-50 py-14 sm:py-20">
        <div className="container-x">
          <SectionHead eyebrow="Pembayaran" title="Bayar dengan cara favorit Anda" sub={`${channelCount} metode pembayaran resmi, diproses aman oleh payment gateway DOKU.`} />
          <Reveal className="-mt-2 mb-8"><DokuBadge /></Reveal>
          <Reveal delay={100}><PaymentMethods /></Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 py-14 sm:py-20">
        <div className="container-x max-w-3xl">
          <SectionHead eyebrow="FAQ" title="Pertanyaan yang sering diajukan" />
          <FaqAccordion items={homeFaqs} />
          <div className="mt-8 text-center">
            <Link href="/faq" className="btn-ghost min-h-12">Lihat Semua FAQ</Link>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
