import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Clock, FileInput, FileOutput, AlertTriangle, RotateCcw, ArrowRight, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ServiceCard } from "@/components/ServiceCard";
import { VcfPlayground } from "@/components/VcfPlayground";
import { Reveal } from "@/components/Reveal";
import { getService, getServices } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import { policy, waLink } from "@/lib/site";
import { MobileActionBar } from "@/components/MobileActionBar";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  return s ? { title: s.name, description: s.short } : {};
}

export default async function ServiceDetail({ params }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  const others = getServices().filter((x) => x.slug !== s.slug).slice(0, 3);

  return (
    <>
      <PageHero title={s.name} subtitle={s.short} crumbs={[{ href: "/layanan", label: "Lini Bisnis" }, { label: s.name }]} />
      <section className="py-8 sm:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[1fr_380px] lg:gap-10">
          <div className="space-y-10">
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="grid size-14 place-items-center rounded-2xl bg-brand-600 text-white shadow-soft"><ServiceIcon kind={s.icon} className="size-7" /></span>
                <div>
                  <p className="text-sm text-slate-500">Tipe layanan</p>
                  <p className="font-semibold text-navy-900">{s.type}</p>
                </div>
              </div>
              <p className="mt-6 text-lg leading-relaxed text-slate-600">{s.description}</p>
            </Reveal>

            <Reveal>
              <h2 className="text-xl font-bold">Apa yang Anda dapatkan</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {s.benefits.map((b) => (
                  <li key={b} className="flex gap-3 rounded-xl bg-brand-50 p-4 text-sm"><Check className="size-5 shrink-0 text-emerald-500" aria-hidden />{b}</li>
                ))}
              </ul>
            </Reveal>

            <Reveal className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
              <div className="card p-4 sm:p-5"><FileInput className="size-6 text-brand-600" aria-hidden /><h3 className="mt-3 font-semibold">Format input</h3><p className="mt-1 text-sm text-slate-600">{s.input}</p></div>
              <div className="card p-4 sm:p-5"><FileOutput className="size-6 text-brand-600" aria-hidden /><h3 className="mt-3 font-semibold">Format output</h3><p className="mt-1 text-sm text-slate-600">{s.output}</p></div>
              <div className="card p-4 sm:p-5"><AlertTriangle className="size-6 text-accent-500" aria-hidden /><h3 className="mt-3 font-semibold">Batasan</h3>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-sm text-slate-600">{s.limits.map((l) => <li key={l}>{l}</li>)}</ul></div>
              <div className="card p-4 sm:p-5"><RotateCcw className="size-6 text-accent-500" aria-hidden /><h3 className="mt-3 font-semibold">Kebijakan refund singkat</h3>
                <p className="mt-1 text-sm text-slate-600">Gagal karena sistem kami → proses ulang gratis atau refund penuh. Ajukan maks. {policy.refundRequestDays} hari setelah bayar. <Link className="font-medium text-brand-600" href="/pengiriman-dan-pengembalian-dana">Selengkapnya</Link></p></div>
            </Reveal>

            {s.slug === "convert-txt-vcf" && (
              <Reveal>
                <h2 className="mb-4 text-xl font-bold">Coba pratinjau gratis</h2>
                <VcfPlayground />
              </Reveal>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="card overflow-hidden">
              <div className="bg-gradient-to-br from-navy-900 to-brand-600 p-6 text-white">
                <p className="flex items-center gap-2 text-sm text-white/80"><Clock className="size-4" aria-hidden /> Estimasi: {s.estimate}</p>
                <p className="mt-2 font-display text-3xl font-bold">
                  {s.packages.length ? `${s.packages.length > 1 ? "Mulai " : ""}${rupiah(Math.min(...s.packages.map((p) => p.price)))}` : "Hubungi kami"}
                </p>
              </div>
              <div className="p-6">
                {s.packages.length > 0 ? (
                  <>
                    <h2 className="mb-3 text-sm font-semibold">Pilihan paket</h2>
                    <ul className="space-y-2">
                      {s.packages.map((p) => (
                        <li key={p.id}>
                          <Link href={`/pesan/${s.slug}?paket=${p.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-brand-600 hover:bg-brand-50">
                            <span><span className="block text-sm font-medium text-navy-900">{p.name}</span><span className="text-xs text-slate-500">{p.detail}</span></span>
                            <span className="text-sm font-bold whitespace-nowrap text-navy-900">{rupiah(p.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link href={`/pesan/${s.slug}`} className="btn-primary mt-5 w-full">Pesan Layanan <ArrowRight className="size-4" aria-hidden /></Link>
                    <p className="mt-3 text-center text-xs text-slate-400">Harga final · Pembayaran aman via DOKU</p>
                  </>
                ) : (
                  <>
                    <p className="text-sm text-slate-600">Layanan ini tidak dibayar online. Ceritakan kebutuhan Anda, kami kirim penawaran dengan harga pasti.</p>
                    <a href={waLink(`Halo ZDE, saya tertarik dengan ${s.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-primary mt-5 w-full"><MessageCircle className="size-4" aria-hidden /> Chat WhatsApp</a>
                    <Link href="/hubungi-kami" className="btn-ghost mt-3 w-full">Isi Formulir</Link>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>
      <MobileActionBar
        label={s.packages.length > 1 ? "Mulai dari" : "Harga"}
        value={s.packages.length ? rupiah(Math.min(...s.packages.map((p) => p.price))) : "Sesuai kebutuhan"}
      >
        {s.packages.length ? (
          <Link href={`/pesan/${s.slug}`} className="btn-primary shrink-0 px-5 py-3.5">Pesan Layanan <ArrowRight className="size-4" aria-hidden /></Link>
        ) : (
          <a href={waLink(`Halo ZDE, saya tertarik dengan ${s.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-primary shrink-0 px-5 py-3.5"><MessageCircle className="size-4" aria-hidden /> Chat WhatsApp</a>
        )}
      </MobileActionBar>
      <section className="bg-brand-50 py-10 sm:py-16">
        <div className="container-x">
          <h2 className="section-title mb-8">Layanan lainnya</h2>
          <ul className="grid gap-6 md:grid-cols-3">{others.map((o) => <li key={o.slug}><ServiceCard s={o} /></li>)}</ul>
        </div>
      </section>
    </>
  );
}

