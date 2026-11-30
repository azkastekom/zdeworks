import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { LookupForm } from "@/components/LookupForm";

export const metadata: Metadata = { title: "Cek Pesanan", description: "Cek status pesanan layanan ZDE dengan kode order dan email/nomor WhatsApp." };

export default function CekPesananPage() {
  return (
    <>
      <PageHero title="Cek Pesanan" subtitle="Lacak status pembayaran dan pengerjaan pesanan Anda." crumbs={[{ label: "Cek Pesanan" }]} />
      <section className="bg-brand-50/50 py-10 sm:py-16"><div className="container-x"><LookupForm /></div></section>
    </>
  );
}
