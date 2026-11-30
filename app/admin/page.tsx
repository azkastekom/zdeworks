import Link from "next/link";
import Image from "next/image";
import { isAdmin } from "./guard";
import { ORDER_STATUSES, listOrders, orderStats } from "@/lib/orders";
import { rupiah, dateTime } from "@/lib/format";
import { dokuConfigured, simulationEnabled } from "@/lib/doku";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";

type Props = { searchParams: Promise<{ status?: string; q?: string; error?: string; page?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const sp = await searchParams;
  if (!(await isAdmin())) {
    const configured = (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12 && !!process.env.SESSION_SECRET;
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <form method="post" action="/api/admin/login" className="card w-full max-w-sm space-y-5 p-8">
          <Image src="/images/zde-logo.png" alt="ZDE" width={180} height={55} className="mx-auto" />
          <h1 className="text-center text-xl font-bold">Login Admin</h1>
          {!configured && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Set ADMIN_PASSWORD (≥12 karakter) dan SESSION_SECRET di environment.</p>}
          {sp.error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{sp.error === "limit" ? "Terlalu banyak percobaan. Coba lagi 15 menit." : "Password salah."}</p>}
          <div><label htmlFor="pw" className="label">Password</label><input id="pw" name="password" type="password" required className="input" autoComplete="current-password" /></div>
          <button className="btn-primary w-full">Masuk</button>
        </form>
      </div>
    );
  }

  const page = Math.max(1, Number(sp.page) || 1);
  const orders = listOrders({ status: sp.status, q: sp.q, limit: 50, offset: (page - 1) * 50 });
  const stats = orderStats();
  const paidTotal = stats.filter((s) => ["PAID", "PROCESSING", "DELIVERED"].includes(s.status)).reduce((n, s) => n + s.total, 0);
  const messages = db().prepare("SELECT * FROM contact_messages ORDER BY id DESC LIMIT 10").all() as { id: number; name: string; email: string; subject: string; message: string; created_at: string }[];

  return (
    <div className="mx-auto max-w-7xl p-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Image src="/images/zde-logo.png" alt="ZDE" width={140} height={43} />
          <h1 className="text-xl font-bold">Dashboard Admin</h1>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className={`rounded-full px-3 py-1 font-semibold ${dokuConfigured() ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
            DOKU: {dokuConfigured() ? (process.env.DOKU_ENV || "sandbox") : simulationEnabled() ? "SIMULASI" : "belum dikonfigurasi"}
          </span>
          <form method="post" action="/api/admin/logout"><button className="btn-ghost px-4 py-2">Keluar</button></form>
        </div>
      </header>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="card p-5"><p className="text-xs text-slate-500">Pendapatan lunas</p><p className="mt-1 font-display text-2xl font-bold">{rupiah(paidTotal)}</p></div>
        {["PENDING", "PAID", "DELIVERED", "FAILED"].map((s) => (
          <div key={s} className="card p-5"><p className="text-xs text-slate-500">{s}</p><p className="mt-1 font-display text-2xl font-bold">{stats.find((x) => x.status === s)?.n ?? 0}</p></div>
        ))}
      </div>

      <form className="mb-4 flex flex-wrap gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Cari kode/email/nama" className="input max-w-xs" />
        <select name="status" defaultValue={sp.status ?? ""} className="input max-w-[200px]">
          <option value="">Semua status</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <button className="btn-secondary">Filter</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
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
            {!orders.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Belum ada pesanan.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-3 text-sm">
        {page > 1 && <Link className="btn-ghost px-4 py-2" href={{ query: { ...sp, page: page - 1 } }}>← Sebelumnya</Link>}
        {orders.length === 50 && <Link className="btn-ghost px-4 py-2" href={{ query: { ...sp, page: page + 1 } }}>Berikutnya →</Link>}
      </div>

      <h2 className="mt-10 mb-4 text-lg font-bold">Pesan masuk terbaru</h2>
      <ul className="space-y-3">
        {messages.map((m) => (
          <li key={m.id} className="card p-4 text-sm">
            <p className="font-semibold">{m.subject} <span className="font-normal text-slate-400">— {m.name} &lt;{m.email}&gt; · {dateTime(m.created_at)}</span></p>
            <p className="mt-1 whitespace-pre-line text-slate-600">{m.message}</p>
          </li>
        ))}
        {!messages.length && <li className="text-sm text-slate-400">Belum ada pesan.</li>}
      </ul>
    </div>
  );
}
