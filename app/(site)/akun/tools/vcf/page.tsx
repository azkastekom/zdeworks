import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { toolBalance, usageHistory } from "@/lib/account";
import { dateTime } from "@/lib/format";
import { VcfTool } from "@/components/account/VcfTool";
import { ToolCard } from "@/components/account/ToolCard";

export default async function VcfToolPage() {
  const u = await requireUser("/akun/tools/vcf");
  const bal = toolBalance(u.id, "vcf");
  const history = usageHistory(u.id).filter((h) => h.tool === "vcf");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Konverter TXT → VCF</h1>
        <p className="mt-1 text-sm text-slate-500">Kuota berasal dari pembelian paket Convert TXT ke VCF. Setiap kontak valid yang dikonversi memakai 1 kuota.</p>
      </div>
      <ToolCard b={bal} />
      {bal.granted === 0 ? (
        <div className="card p-6 text-center text-sm text-slate-600">
          Anda belum punya kuota. <Link href="/pesan/convert-txt-vcf" className="font-semibold text-brand-600">Beli paket mulai Rp 10.000</Link> — kuota langsung aktif setelah pembayaran lunas.
        </div>
      ) : (
        <VcfTool remaining={bal.remaining} />
      )}
      <section>
        <h2 className="mb-3 text-lg font-bold">Riwayat pemakaian</h2>
        {history.length ? (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-soft">
            {history.map((h) => (
              <li key={h.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                <span className="min-w-0 truncate">{h.note || "Konversi"} <span className="block text-xs text-slate-500">{dateTime(h.created_at)}</span></span>
                <b className="shrink-0 text-navy-900">−{h.units.toLocaleString("id-ID")} kontak</b>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">Belum ada pemakaian.</p>
        )}
      </section>
    </div>
  );
}
