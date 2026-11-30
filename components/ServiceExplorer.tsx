"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { ServiceCard } from "./ServiceCard";
import type { Service } from "@/lib/services";

const TABS = [
  { id: "semua", label: "Semua" },
  { id: "konversi", label: "Konversi & Dokumen" },
  { id: "otomasi", label: "Otomasi" },
  { id: "konsultasi", label: "Konsultasi & Kustom" },
] as const;

export function ServiceExplorer({ services, withSearch = false }: { services: Service[]; withSearch?: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("semua");
  const [q, setQ] = useState("");
  const list = useMemo(
    () => services.filter((s) => (tab === "semua" || s.category === tab) && (!q || `${s.name} ${s.short}`.toLowerCase().includes(q.toLowerCase()))),
    [services, tab, q],
  );
  return (
    <div>
      <div className="mb-8 flex flex-col items-center justify-between gap-4 md:flex-row">
        <div role="tablist" aria-label="Filter kategori layanan" className="flex flex-wrap justify-center gap-2 rounded-full bg-white p-1.5 shadow-soft">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${tab === t.id ? "bg-navy-900 text-white shadow" : "text-slate-600 hover:text-navy-900"}`}
            >
              {t.label}
            </button>
          ))}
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
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => <li key={s.slug}><ServiceCard s={s} /></li>)}
        </ul>
      ) : (
        <p className="card p-10 text-center text-slate-500">Layanan tidak ditemukan. Coba kata kunci lain atau <a className="font-semibold text-brand-600" href="/hubungi-kami">hubungi kami</a>.</p>
      )}
    </div>
  );
}
