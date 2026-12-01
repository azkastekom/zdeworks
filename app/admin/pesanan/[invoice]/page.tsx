import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isAdmin } from "../../guard";
import { Fragment } from "react";
import { StatusBadge } from "@/components/StatusBadge";
import { ORDER_STATUSES, getOrder, paymentLogs } from "@/lib/orders";
import { rupiah, dateTime } from "@/lib/format";

type Props = { params: Promise<{ invoice: string }> };

export default async function AdminOrderPage({ params }: Props) {
  if (!(await isAdmin())) redirect("/admin");
  const { invoice } = await params;
  const o = getOrder(decodeURIComponent(invoice));
  if (!o) notFound();
  const logs = paymentLogs(o.id);
  const rows: [string, React.ReactNode][] = [
    ["Kode order", <span key="k" className="font-mono">{o.invoice_number}</span>],
    ["Status", <StatusBadge key="s" s={o.status} />],
    ["Layanan", o.item_name],
    ["Nominal", rupiah(o.amount)],
    ["Pelanggan", `${o.customer_name} · ${o.customer_email} · +${o.customer_phone}`],
    ["Catatan", o.notes || "-"],
    ["Dibuat", dateTime(o.created_at)],
    ["Batas bayar", dateTime(o.payment_due_at)],
    ["Dibayar", dateTime(o.paid_at)],
    ["Dikirim", dateTime(o.delivered_at)],
  ];
  return (
    <div className="mx-auto max-w-5xl p-6">
      <Link href="/admin/pesanan" className="text-sm text-brand-600">← Kembali ke Pesanan</Link>
      <h1 className="mt-3 mb-6 text-2xl font-semibold">Detail Pesanan</h1>
      {o.needs_review ? <p className="mb-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">⚠ Notifikasi dengan nominal berbeda pernah diterima untuk order ini. Periksa log pembayaran.</p> : null}
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <dl className="card grid gap-3 p-6 text-sm sm:grid-cols-[140px_1fr]">
          {rows.map(([k, v]) => <Fragment key={k}><dt className="text-slate-500">{k}</dt><dd className="whitespace-pre-line">{v}</dd></Fragment>)}
        </dl>
        <form method="post" action={`/api/admin/orders/${o.invoice_number}`} className="card h-fit space-y-3 p-6">
          <label htmlFor="st" className="label">Ubah status</label>
          <select id="st" name="status" defaultValue={o.status} className="input">{ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <button className="btn-secondary w-full">Simpan</button>
          <p className="text-xs text-slate-400">Refund dilakukan di dashboard DOKU, lalu tandai REFUNDED di sini.</p>
        </form>
      </div>
      <h2 className="mt-10 mb-4 text-lg font-semibold">Log pembayaran</h2>
      <ul className="space-y-3">
        {logs.map((l) => (
          <li key={l.id} className="card p-4 text-xs">
            <p className="mb-2 flex flex-wrap gap-3 font-semibold">
              <span className="uppercase">{l.direction}</span>
              <span className="text-slate-400">{dateTime(l.created_at)}</span>
              {l.signature_ok !== null && <span className={l.signature_ok ? "text-emerald-600" : "text-rose-600"}>signature {l.signature_ok ? "OK" : "INVALID"}</span>}
              {l.note && <span className="text-slate-500">{l.note}</span>}
            </p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-slate-100">{JSON.stringify(JSON.parse(l.payload_json), null, 2)}</pre>
          </li>
        ))}
        {!logs.length && <li className="text-sm text-slate-400">Belum ada log.</li>}
      </ul>
    </div>
  );
}
