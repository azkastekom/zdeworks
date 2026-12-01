import type { Metadata } from "next";
import Image from "next/image";
import { Target, Rocket, ShieldCheck, Handshake, Lightbulb, TrendingUp, Building2 } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { CtaBanner } from "@/components/CtaBanner";
import { Reveal } from "@/components/Reveal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Tentang Kami", description: "Profil Zan Digital Ekonomi (ZDE), penyedia layanan digital & otomasi data dari Semarang." };

const VALUES = [
  { icon: Handshake, title: "Connect", desc: "Menghubungkan bisnis dengan teknologi yang tepat guna." },
  { icon: Lightbulb, title: "Innovate", desc: "Mengembangkan solusi praktis untuk pekerjaan berulang." },
  { icon: TrendingUp, title: "Grow", desc: "Membantu pelanggan tumbuh lewat efisiensi operasional." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Tentang ZDE" subtitle="Connect · Innovate · Grow — mitra layanan digital untuk bisnis Indonesia." crumbs={[{ label: "Tentang Kami" }]} />
      <section className="py-10 sm:py-16">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <h2 className="section-title">Zan Digital Ekonomi</h2>
            <p className="mt-5 leading-relaxed text-slate-600">Zan Digital Ekonomi (ZDE) adalah penyedia layanan solusi digital dan jasa berbasis teknologi yang berfokus pada efisiensi operasional, pengolahan data, dan kebutuhan layanan digital pelanggan di Indonesia. Berbasis di Semarang, Jawa Tengah, kami melayani pelanggan perorangan, UMKM, hingga perusahaan secara daring.</p>
            <p className="mt-4 leading-relaxed text-slate-600">Kami beroperasi sesuai regulasi yang berlaku, menampilkan harga secara transparan, dan mengutamakan keakuratan serta keamanan data setiap pengguna.</p>
          </Reveal>
          <Reveal delay={120} className="rounded-3xl bg-gradient-to-br from-brand-50 to-brand-100 p-10">
            <Image src="/images/zde-logo.png" alt="Logo ZDE Zan Digital Ekonomi" width={900} height={273} className="w-full" />
          </Reveal>
        </div>
      </section>
      <section className="bg-brand-50 py-10 sm:py-16">
        <div className="container-x grid gap-6 md:grid-cols-2">
          <Reveal className="card p-8"><Target className="size-8 text-brand-600" aria-hidden /><h3 className="mt-4 text-xl font-bold">Visi</h3><p className="mt-2 text-slate-600">Menjadi mitra layanan digital terpercaya yang membantu pelaku usaha Indonesia bekerja lebih efisien.</p></Reveal>
          <Reveal delay={100} className="card p-8"><Rocket className="size-8 text-accent-500" aria-hidden /><h3 className="mt-4 text-xl font-bold">Misi</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600"><li>Menyediakan layanan digital yang cepat, aman, dan terjangkau.</li><li>Menjaga transparansi harga dan proses.</li><li>Melindungi data pelanggan sesuai UU PDP.</li></ul></Reveal>
        </div>
        <div className="container-x mt-6 grid gap-6 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 100} className="card p-6 text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-navy-900 text-white"><v.icon className="size-6" aria-hidden /></span>
              <h3 className="mt-4 font-bold">{v.title}</h3><p className="mt-1 text-sm text-slate-600">{v.desc}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="py-10 sm:py-16">
        <div className="container-x max-w-3xl">
          <div className="card p-8">
            <h2 className="flex items-center gap-3 text-xl font-bold"><Building2 className="size-6 text-brand-600" aria-hidden /> Legalitas &amp; Identitas Usaha</h2>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-[180px_1fr]">
              <dt className="text-slate-500">Nama usaha</dt><dd className="font-medium text-navy-900">{site.legalName}</dd>
              {site.nib && <><dt className="text-slate-500">NIB</dt><dd className="font-medium text-navy-900">{site.nib}</dd></>}
              <dt className="text-slate-500">Bidang usaha</dt><dd className="font-medium text-navy-900">Jasa layanan digital &amp; pengolahan data</dd>
              <dt className="text-slate-500">Alamat</dt><dd className="font-medium text-navy-900">{site.address}</dd>
              <dt className="text-slate-500">Email</dt><dd className="font-medium text-navy-900">{site.email}</dd>
              <dt className="text-slate-500">Jam operasional</dt><dd className="font-medium text-navy-900">{site.hours}</dd>
              <dt className="text-slate-500">Pembayaran</dt><dd className="flex items-center gap-2 font-medium text-navy-900"><ShieldCheck className="size-4 text-emerald-500" aria-hidden /> Diproses oleh DOKU (payment gateway berizin Bank Indonesia)</dd>
            </dl>
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  );
}
