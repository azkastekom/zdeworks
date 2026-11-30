import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CtaBanner } from "@/components/CtaBanner";
import { faqs } from "@/lib/faq";

export const metadata: Metadata = { title: "FAQ — Pertanyaan Umum", description: "Jawaban atas pertanyaan umum seputar layanan, pembayaran, refund, dan data di ZDE." };

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero title="Pertanyaan yang Sering Diajukan" subtitle="Tidak menemukan jawaban? Hubungi CS kami." crumbs={[{ label: "FAQ" }]} />
      <section className="py-10 sm:py-16"><div className="container-x max-w-3xl"><FaqAccordion items={faqs} /></div></section>
      <CtaBanner />
    </>
  );
}
