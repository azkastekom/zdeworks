import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site";

export function CtaBanner() {
  return (
    <section className="container-x py-12 sm:py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-brand-600 px-6 py-10 text-white shadow-lift sm:px-14 sm:py-14">
        <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border-[40px] border-accent-500/25" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-7 text-center">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-4xl">Siap mengembangkan bisnis Anda bersama ZDE?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">Konsultasikan kebutuhan Anda dengan tim kami — gratis, tanpa komitmen.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href="/layanan" className="btn-primary min-h-[52px] rounded-2xl px-7 text-base">Pesan Sekarang <ArrowRight className="size-5" aria-hidden /></Link>
            <a href={waLink("Halo ZDE, saya ingin konsultasi.")} target="_blank" rel="noopener noreferrer" className="btn min-h-[52px] rounded-2xl bg-[#25D366] px-7 text-base text-white hover:-translate-y-0.5 hover:bg-[#1ebe5b]"><MessageCircle className="size-5" aria-hidden /> Chat WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
