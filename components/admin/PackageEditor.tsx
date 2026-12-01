"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { ServicePackage } from "@/lib/services";

/** Editor paket harga satu layanan. Dikirim sebagai JSON tersembunyi `packages`. */
export function PackageEditor({ initial, onChange, quotaUnit }: { initial: ServicePackage[]; onChange?: (rows: ServicePackage[]) => void; quotaUnit?: string }) {
  const [rows, setRows] = useState(initial);
  useEffect(() => onChange?.(rows), [rows, onChange]);
  const upd = (i: number, k: keyof ServicePackage, v: string) =>
    setRows((r) => r.map((row, j) => (j === i ? { ...row, [k]: k === "price" || k === "quota" ? Number(v.replace(/\D/g, "")) || 0 : v } : row)));
  return (
    <div>
      <input type="hidden" name="packages" value={JSON.stringify(rows)} />
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-xl bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_150px_auto]">
            <input aria-label="Nama paket" value={r.name} onChange={(e) => upd(i, "name", e.target.value)} className="input col-span-2 sm:col-span-1" placeholder="Nama paket" />
            <input aria-label="Keterangan" value={r.detail} onChange={(e) => upd(i, "detail", e.target.value)} className="input col-span-2 sm:col-span-1" placeholder="Keterangan singkat" />
            <label className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-slate-400">Rp</span>
              <input aria-label="Harga" inputMode="numeric" value={r.price ? r.price.toLocaleString("id-ID") : ""} onChange={(e) => upd(i, "price", e.target.value)} className="input pl-10 text-right font-semibold" />
            </label>
            {quotaUnit && (
              <label className="relative col-span-2 sm:col-span-3">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs text-slate-400">Kuota</span>
                <input aria-label="Kuota" inputMode="numeric" value={r.quota ? r.quota.toLocaleString("id-ID") : ""} onChange={(e) => upd(i, "quota", e.target.value)} className="input pr-16 pl-16 text-right" placeholder="mis. 500" />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-xs text-slate-400">{quotaUnit}</span>
              </label>
            )}
            <button type="button" onClick={() => setRows((x) => x.filter((_, j) => j !== i))} disabled={rows.length <= 1} aria-label="Hapus paket" className="grid size-11 place-items-center self-center rounded-lg text-rose-500 hover:bg-rose-50 disabled:opacity-30">
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setRows((r) => [...r, { id: `p${Date.now().toString(36)}`, name: "", detail: "", price: 0 }])} className="mt-2 flex items-center gap-1 text-sm font-semibold text-brand-600">
        <Plus className="size-4" aria-hidden /> Tambah paket
      </button>
    </div>
  );
}
