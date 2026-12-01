import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { OrderForm } from "@/components/OrderForm";
import { DokuBadge, PaymentStrip } from "@/components/PaymentMethods";
import { getService } from "@/lib/catalog";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Form Pemesanan", robots: { index: false } };

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ paket?: string }> };

export default async function OrderPage({ params, searchParams }: Props) {
  const s = getService((await params).slug);
  if (!s) notFound();
  if (s.contactOnly) redirect("/hubungi-kami");
  const { paket } = await searchParams;
  const user = await requireUser(`/pesan/${s.slug}${paket ? `?paket=${encodeURIComponent(paket)}` : ""}`);
  return (
    <>
      <PageHero title="Form Pemesanan" subtitle={s.name} crumbs={[{ href: "/layanan", label: "Lini Bisnis" }, { href: `/layanan/${s.slug}`, label: s.name }, { label: "Pesan" }]} />
      <section className="bg-brand-50/50 py-5 sm:py-12">
        <div className="container-x">
          <OrderForm service={s} initialPackage={paket} user={{ name: user.name, email: user.email, phone: user.phone }} />
          <div className="card mt-5 p-4 sm:mt-8 sm:p-6 lg:mr-[412px]">
            <h2 className="mb-1 text-sm font-semibold">Metode pembayaran yang tersedia</h2>
            <p className="mb-4 text-xs text-slate-500">Pilih metode di halaman pembayaran DOKU setelah menekan Bayar.</p>
            <PaymentStrip />
            <div className="mt-4"><DokuBadge /></div>
          </div>
        </div>
      </section>
    </>
  );
}
