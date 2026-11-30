import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { OrderForm } from "@/components/OrderForm";
import { getService } from "@/lib/services";

export const metadata: Metadata = { title: "Form Pemesanan", robots: { index: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ paket?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  if (s.contactOnly) redirect("/hubungi-kami");
  const { paket } = await searchParams;
  return (
    <>
      <PageHero title="Form Pemesanan" subtitle={s.name} crumbs={[{ href: "/layanan", label: "Lini Bisnis" }, { href: `/layanan/${s.slug}`, label: s.name }, { label: "Pesan" }]} />
      <section className="bg-brand-50/50 py-5 sm:py-12">
        <div className="container-x"><OrderForm service={s} initialPackage={paket} /></div>
      </section>
    </>
  );
}
