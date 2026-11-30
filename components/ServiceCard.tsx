import Link from "next/link";
import { Clock, ArrowRight, Star } from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { startingPrice, type Service } from "@/lib/services";
import { rupiah } from "@/lib/format";

const TYPE_LABEL: Record<Service["type"], string> = {
  "Web & API": "Konversi", API: "API", Dokumen: "Dokumen", Otomasi: "Otomasi", Konsultasi: "Konsultasi", Kustom: "Kustom",
};

export function ServiceCard({ s }: { s: Service }) {
  const price = startingPrice(s);
  const custom = !!s.contactOnly;
  const highlight = s.slug === "convert-txt-vcf";
  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border p-5 transition duration-200 hover:-translate-y-1.5 active:-translate-y-[3px] sm:p-6 ${
        custom
          ? "border-navy-900 bg-gradient-to-br from-navy-900 to-navy-800 text-white shadow-lift"
          : highlight
            ? "border-accent-500 bg-white shadow-[0_18px_40px_-20px_rgb(247_147_30/0.55)] hover:shadow-lift"
            : "border-slate-100 bg-white shadow-soft hover:border-brand-100 hover:shadow-lift"
      }`}
    >
      {highlight && (
        <span className="absolute -top-3 right-5 rounded-full bg-accent-500 px-3 py-1 text-[11px] font-bold text-white shadow">Hasil instan</span>
      )}
      <div className="flex items-start justify-between">
        <span className={`grid size-12 place-items-center rounded-2xl transition duration-200 ${custom ? "bg-white/10 text-accent-500" : "bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white"}`}>
          {custom ? <Star className="size-6" aria-hidden /> : <ServiceIcon kind={s.icon} />}
        </span>
        <span className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${custom ? "bg-white/10 text-white" : s.type === "API" || s.type === "Web & API" ? "bg-accent-100 text-accent-600" : "bg-brand-100 text-brand-600"}`}>
          {TYPE_LABEL[s.type]}
        </span>
      </div>
      <h3 className={`mt-5 text-lg leading-snug font-bold ${custom ? "text-white" : ""}`}>
        <Link href={`/layanan/${s.slug}`} className="after:absolute after:inset-0">{s.name}</Link>
      </h3>
      <p className={`mt-2 flex-1 text-sm leading-relaxed ${custom ? "text-white/75" : "text-slate-500"}`}>{s.short}</p>
      <p className={`mt-4 flex items-center gap-1.5 text-xs font-semibold ${custom ? "text-emerald-300" : "text-emerald-600"}`}>
        <Clock className="size-3.5" aria-hidden />{s.estimate}
      </p>
      <div className={`mt-4 flex items-end justify-between gap-3 border-t pt-4 ${custom ? "border-white/15" : "border-slate-100"}`}>
        <p className="leading-tight">
          <span className={`block text-xs ${custom ? "text-white/60" : "text-slate-500"}`}>{price === null ? "Harga" : s.packages.length > 1 ? "Mulai" : "Harga"}</span>
          <span className={`font-display text-xl font-bold ${custom ? "text-white" : "text-navy-900"}`}>{price === null ? "Sesuai kebutuhan" : rupiah(price)}</span>
        </p>
        <span className="relative z-10 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-accent-500 px-4 text-sm font-semibold whitespace-nowrap text-white shadow-[0_8px_20px_-8px_rgb(247_147_30/0.9)] transition duration-200 group-hover:bg-accent-600">
          {custom ? "Konsultasi" : "Pesan"} <ArrowRight className="size-4 transition duration-200 group-hover:translate-x-0.5" aria-hidden />
        </span>
      </div>
    </article>
  );
}
