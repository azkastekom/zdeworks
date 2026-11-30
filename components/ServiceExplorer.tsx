"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";
import { ServiceCard } from "./ServiceCard";
import { Reveal } from "./Reveal";
import type { Service } from "@/lib/services";

const TABS = [
  { id: "semua", label: "Semua", match: () => true },
  { id: "konversi", label: "Konversi & Dokumen", match: (s: Service) => s.category === "konversi" && s.type !== "API" },
  { id: "otomasi", label: "Otomasi", match: (s: Service) => s.category === "otomasi" },
  { id: "api", label: "Web & API", match: (s: Service) => s.type === "API" || s.type === "Web & API" },
  { id: "konsultasi", label: "Konsultasi & Kustom", match: (s: Service) => s.category === "konsultasi" },
] as const;

/**
 * Daftar layanan dengan filter kategori.
 * mobileCarousel: di layar kecil kartu jadi carousel geser horizontal (hemat tinggi halaman).
 */
export function ServiceExplorer({ services, withSearch = false, mobileCarousel = false }: { services: Service[]; withSearch?: boolean; mobileCarousel?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const trackRef = useRef<HTMLUListElement>(null);
  const list = useMemo(
    () => services.filter((s) => TABS.find((t) => t.id === tab)!.match(s) && (!q || `${s.name} ${s.short}`.toLowerCase().includes(q.toLowerCase()))),
    [services, tab, q],
  );

  const onScroll = () => {
    const el = trackRef.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    setActive(Math.round(el.scrollLeft / (first.offsetWidth + 16)));
  };

  const selectTab = (id: (typeof TABS)[number]["id"]) => {
    setTab(id);
    setActive(0);
    trackRef.current?.scrollTo({ left: 0 });
  };

  const listClass = mobileCarousel
    ? "no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
    : "grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3";

  return (
    <div>
      <div className="mb-6 flex flex-col items-stretch justify-between gap-3 sm:mb-8 sm:items-center md:flex-row">
        <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
          <div role="tablist" aria-label="Filter kategori layanan" className="flex w-max gap-2 sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-soft">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => selectTab(t.id)}
                className={`min-h-10 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition ${tab === t.id ? "bg-navy-900 text-white shadow" : "border border-slate-200 bg-white text-slate-600 hover:text-navy-900 sm:border-transparent"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {withSearch && (
          <label className="relative w-full md:w-72">
            <span className="sr-only">Cari layanan</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input className="input rounded-full pl-10" placeholder="Cari layanan…" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        )}
      </div>
      {list.length ? (
        <>
          <ul ref={trackRef} onScroll={mobileCarousel ? onScroll : undefined} className={listClass}>
            {list.map((s, i) => (
              <li key={`${tab}-${s.slug}`} className={mobileCarousel ? "w-[84%] shrink-0 snap-start pt-3 sm:w-auto" : "pt-3"}>
                <Reveal delay={i * 80} className="h-full"><ServiceCard s={s} /></Reveal>
              </li>
            ))}
          </ul>
          {mobileCarousel && list.length > 1 && (
            <div className="mt-2 flex items-center justify-between sm:hidden">
              <div className="flex gap-1.5" aria-hidden>
                {list.map((s, i) => (
                  <span key={s.slug} className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-brand-600" : "w-1.5 bg-slate-300"}`} />
                ))}
              </div>
              <Link href="/layanan" className="flex items-center gap-1 text-sm font-semibold text-brand-600">
                Lihat semua <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          )}
        </>
      ) : (
        <p className="card p-10 text-center text-slate-500">Layanan tidak ditemukan. Coba kata kunci lain atau <a className="font-semibold text-brand-600" href="/hubungi-kami">hubungi kami</a>.</p>
      )}
    </div>
  );
}
