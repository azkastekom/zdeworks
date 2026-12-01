import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site";

export function CtaBanner() {
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="grid gap-8 rounded-2xl bg-navy-900 px-6 py-10 text-white sm:px-12 sm:py-12 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="max-w-2xl">
          <h2 className="text-2xl leading-tight font-semibold text-white sm:text-[2rem]">Kebutuhan Anda tidak ada di daftar layanan?</h2>
          <p className="mt-3 text-white/75">Ceritakan lewat WhatsApp. Kami kirim penawaran tertulis dengan ruang lingkup, waktu, dan harga pasti sebelum ada pembayaran. Konsultasi awal gratis.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={waLink("Halo ZDE, saya ingin konsultasi.")} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-12 px-6 text-base">
            <MessageCircle className="size-[18px]" strokeWidth={1.75} aria-hidden /> Chat WhatsApp
          </a>
          <Link href="/layanan" className="btn min-h-12 border border-white/20 px-6 text-base text-white hover:bg-white/10">
            Lihat layanan <ArrowRight className="size-[18px]" strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
