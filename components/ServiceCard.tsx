import Link from "next/link";
import { Clock, ArrowRight, MessagesSquare } from "lucide-react";
import { ServiceIcon } from "./ServiceIcon";
import { startingPrice, type Service } from "@/lib/services";
import { rupiah } from "@/lib/format";

const TYPE_LABEL: Record<Service["type"], string> = {
  "Web & API": "Konversi", API: "API", Dokumen: "Dokumen", Otomasi: "Otomasi", Konsultasi: "Konsultasi", Kustom: "Kustom",
};

export function ServiceCard({ s }: { s: Service }) {
  const price = startingPrice(s);
  const custom = !!s.contactOnly;
  const highlight = !custom && !!s.badge;
  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border p-6 transition-colors duration-150 ${
        custom
          ? "border-navy-900 bg-navy-900 text-white"
          : highlight
            ? "border-accent-500/70 bg-white hover:border-accent-500"
            : "border-ink-900/8 bg-white hover:border-ink-900/16"
      }`}
    >
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className={`flex items-center gap-2 ${custom ? "text-white/70" : "text-ink-500"}`}>
          {custom ? <MessagesSquare className="size-[18px]" strokeWidth={1.5} aria-hidden /> : <ServiceIcon kind={s.icon} className="size-[18px]" />}
          {TYPE_LABEL[s.type]}
        </span>
        {highlight && <span className="rounded-md bg-accent-100 px-2 py-0.5 text-xs font-medium text-accent-700">{s.badge}</span>}
      </div>
      <h3 className={`mt-5 text-lg leading-snug font-semibold ${custom ? "text-white" : ""}`}>
        <Link href={`/layanan/${s.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">{s.name}</Link>
      </h3>
      <p className={`mt-2 flex-1 text-sm leading-relaxed ${custom ? "text-white/75" : "text-ink-600"}`}>{s.short}</p>
      <p className={`mt-4 flex items-center gap-2 text-sm ${custom ? "text-white/70" : "text-ink-500"}`}>
        <Clock className="size-4" strokeWidth={1.5} aria-hidden />{s.estimate}
      </p>
      <div className={`mt-5 flex items-end justify-between gap-3 border-t pt-5 ${custom ? "border-white/15" : "border-ink-900/8"}`}>
        <p className="leading-tight">
          <span className={`block text-xs ${custom ? "text-white/60" : "text-ink-500"}`}>{price === null ? "Harga" : s.packages.length > 1 ? "Mulai dari" : "Harga"}</span>
          <span className={`mt-1 block text-xl font-semibold ${custom ? "text-white" : "text-ink-900"}`}>{price === null ? "Sesuai kebutuhan" : rupiah(price)}</span>
        </p>
        <span className={`relative z-10 inline-flex items-center gap-1 text-sm font-medium ${custom ? "text-accent-500" : "text-navy-900"}`}>
          {custom ? "Konsultasi" : "Pesan"} <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.75} aria-hidden />
        </span>
      </div>
    </article>
  );
}
