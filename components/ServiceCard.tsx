import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { startingPrice, type Service } from "@/lib/services";
import { rupiah } from "@/lib/format";

const TYPE_STYLE: Record<Service["type"], string> = {
  "Web & API": "bg-accent-100 text-accent-600",
  API: "bg-accent-100 text-accent-600",
  Dokumen: "bg-brand-100 text-brand-600",
  Otomasi: "bg-brand-100 text-brand-600",
  Konsultasi: "bg-brand-100 text-brand-600",
  Kustom: "bg-brand-100 text-brand-600",
};

export function ServiceCard({ s }: { s: Service }) {
  const price = startingPrice(s);
  const single = s.packages.length === 1;
  return (
    <article className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-6 shadow-soft transition duration-300 hover:-translate-y-1.5 hover:shadow-lift ${s.featured ? "border-accent-500/40" : "border-slate-100"}`}>
      <span className={`absolute inset-x-0 top-0 h-1 origin-left transition-transform duration-500 ${s.featured ? "scale-x-100 bg-accent-500" : "scale-x-0 bg-brand-600 group-hover:scale-x-100"}`} aria-hidden />
      <div className="flex items-start justify-between">
        <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
          <ServiceIcon kind={s.icon} />
        </span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${TYPE_STYLE[s.type]}`}>{s.type}</span>
      </div>
      <h3 className="mt-5 text-lg leading-snug font-bold">
        <Link href={`/layanan/${s.slug}`} className="after:absolute after:inset-0">{s.name}</Link>
      </h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{s.short}</p>
      <div className="mt-6 border-t border-slate-100 pt-4">
        <p className="flex items-center gap-1.5 text-xs text-slate-500"><Clock className="size-3.5" aria-hidden />{s.estimate}</p>
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="font-display text-lg font-bold text-navy-900">
            {price === null ? "Hubungi kami" : `${single ? "" : "Mulai "}${rupiah(price)}`}
          </p>
          <span className="relative z-10 inline-flex items-center gap-1 rounded-full bg-accent-500 px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-accent-600">
            {s.contactOnly ? "Hubungi Kami" : "Pesan Layanan"} <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}
