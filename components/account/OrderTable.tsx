import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AccountOrder } from "@/lib/account";
import { STATUS_LABEL } from "@/lib/order-status";
import { dateTime, rupiah } from "@/lib/format";
import { StatusBadge } from "@/components/StatusBadge";

/** Daftar transaksi pelanggan: tabel di desktop, kartu di HP. */
export function OrderTable({ orders }: { orders: AccountOrder[] }) {
  if (!orders.length)
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Belum ada transaksi. <Link href="/layanan" className="font-semibold text-brand-600">Lihat layanan</Link>
      </div>
    );
  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white shadow-soft">
      {orders.map((o) => (
        <li key={o.invoice_number} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-navy-900">{o.item_name}</p>
            <p className="text-xs text-slate-500"><span className="font-mono">{o.invoice_number}</span> · {dateTime(o.created_at)}</p>
          </div>
          <div className="flex items-center gap-3">
            <span title={STATUS_LABEL[o.status]}><StatusBadge s={o.status} /></span>
            <span className="w-28 text-right font-display font-bold text-navy-900">{rupiah(o.amount)}</span>
            {o.status === "PENDING" && o.payment_url ? (
              <a href={o.payment_url} className="btn-primary px-3 py-2 text-xs">Bayar</a>
            ) : (
              <Link href={`/bayar/${o.invoice_number}`} aria-label={`Detail ${o.invoice_number}`} className="grid size-9 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600">
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
