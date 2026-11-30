import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { waLink } from "@/lib/site";

export function CtaBanner() {
  return (
    <section className="container-x py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-600 px-8 py-14 text-white shadow-lift sm:px-14">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-accent-500/25" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Siap mengembangkan bisnis Anda bersama ZDE?</h2>
            <p className="mt-3 max-w-xl text-white/80">Konsultasikan kebutuhan Anda dengan tim kami — gratis, tanpa komitmen.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/hubungi-kami" className="btn-primary">Hubungi Kami <ArrowRight className="size-4" aria-hidden /></Link>
            <a href={waLink("Halo ZDE, saya ingin konsultasi.")} target="_blank" rel="noopener noreferrer" className="btn border border-white/30 text-white hover:bg-white/10">Chat WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
