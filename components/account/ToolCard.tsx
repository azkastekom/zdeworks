import Link from "next/link";
import { Wrench } from "lucide-react";
import type { ToolBalance } from "@/lib/account";

export function ToolCard({ b }: { b: ToolBalance }) {
  const pct = b.granted ? Math.min(100, Math.round((b.used / b.granted) * 100)) : 0;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Wrench className="size-5" aria-hidden /></span>
          <div>
            <p className="font-semibold text-navy-900">{b.name}</p>
            <p className="text-xs text-slate-500">Sisa kuota</p>
          </div>
        </div>
        <p className="text-right font-display text-2xl font-bold text-navy-900">{b.remaining.toLocaleString("id-ID")} <span className="text-sm font-medium text-slate-500">{b.unit}</span></p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Kuota terpakai">
        <div className="h-full rounded-full bg-accent-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-slate-500">Terpakai {b.used.toLocaleString("id-ID")} dari {b.granted.toLocaleString("id-ID")} {b.unit}</p>
      <div className="mt-4 flex gap-2">
        <Link href={b.href} className="btn-secondary flex-1 py-2.5 text-sm">Buka tool</Link>
        <Link href="/pesan/convert-txt-vcf" className="btn-ghost py-2.5 text-sm">Tambah kuota</Link>
      </div>
    </div>
  );
}
