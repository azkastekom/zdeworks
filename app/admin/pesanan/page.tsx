import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdmin } from "../guard";
import { ORDER_STATUSES, listOrders } from "@/lib/orders";
import { rupiah, dateTime } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";
import { PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ status?: string; q?: string; page?: string }> };

export default async function AdminOrders({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const orders = listOrders({ status: sp.status, q: sp.q, limit: 50, offset: (page - 1) * 50 });
  const exportQs = new URLSearchParams({ ...(sp.status ? { status: sp.status } : {}), ...(sp.q ? { q: sp.q } : {}) }).toString();

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle
        title="Pesanan"
        sub="Cari, filter, dan proses pesanan pelanggan"
        action={<a href={`/api/admin/orders/export${exportQs ? `?${exportQs}` : ""}`} className="btn-ghost py-2.5"><Download className="size-4" aria-hidden /> Ekspor CSV</a>}
      />
      <form className="mb-4 flex flex-wrap gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Cari kode / email / nama" className="input max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="input max-w-[200px]">
          <option value="">Semua status</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn-secondary">Filter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="bg-slate-100 text-xs text-slate-500 uppercase">
            <tr><th className="px-4 py-3">Kode</th><th className="px-4 py-3">Pelanggan</th><th className="px-4 py-3">Layanan</th><th className="px-4 py-3 text-right">Nominal</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Dibuat</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-t border-slate-100 hover:bg-brand-50/50">
                <td className="px-4 py-3 font-mono"><Link className="text-brand-600 hover:underline" href={`/admin/pesanan/${o.invoice_number}`}>{o.invoice_number}</Link>{o.needs_review ? <span className="ml-2 text-xs text-rose-600">⚠ review</span> : null}</td>
                <td className="px-4 py-3">{o.customer_name}<span className="block text-xs text-slate-400">{o.customer_email}</span></td>
                <td className="px-4 py-3">{o.item_name}</td>
                <td className="px-4 py-3 text-right font-semibold">{rupiah(o.amount)}</td>
                <td className="px-4 py-3"><StatusBadge s={o.status} /></td>
                <td className="px-4 py-3 text-slate-500">{dateTime(o.created_at)}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Tidak ada pesanan.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-3 text-sm">
        {page > 1 && <Link className="btn-ghost px-4 py-2" href={{ query: { ...sp, page: page - 1 } }}>← Sebelumnya</Link>}
        {orders.length === 50 && <Link className="btn-ghost px-4 py-2" href={{ query: { ...sp, page: page + 1 } }}>Berikutnya →</Link>}
      </div>
    </div>
  );
}
