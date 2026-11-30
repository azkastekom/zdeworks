"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Loader2, CircleCheck, Circle } from "lucide-react";
import { rupiah, dateTime } from "@/lib/format";
import type { PublicOrder } from "@/lib/public-order";

const LABEL: Record<string, string> = {
  PENDING: "Menunggu pembayaran", PAID: "Dibayar", PROCESSING: "Diproses", DELIVERED: "Selesai dikirim",
  EXPIRED: "Kedaluwarsa", FAILED: "Pembayaran gagal", REFUND_REQUESTED: "Refund diajukan", REFUNDED: "Dana dikembalikan",
};
const TIMELINE = ["PENDING", "PAID", "PROCESSING", "DELIVERED"];

export function LookupForm() {
  const [code, setCode] = useState("");
  const [contact, setContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [order, setOrder] = useState<PublicOrder | null>(null);

  useEffect(() => { try { setCode(localStorage.getItem("zde:last-order") ?? ""); } catch { /* */ } }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null); setOrder(null);
    const r = await fetch(`/api/orders/lookup?code=${encodeURIComponent(code)}&contact=${encodeURIComponent(contact)}`, { cache: "no-store" });
    const j = await r.json().catch(() => null);
    setLoading(false);
    if (!r.ok) return setError(j?.error?.message ?? "Pesanan tidak ditemukan");
    setOrder(j.data);
  }

  const step = order ? TIMELINE.indexOf(order.status) : -1;

  return (
    <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={submit} className="card h-fit space-y-5 p-6">
        <div>
          <label htmlFor="code" className="label">Kode order</label>
          <input id="code" required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="input font-mono" placeholder="ZDE-20261130-XXXXXXXX" />
        </div>
        <div>
          <label htmlFor="contact" className="label">Email atau nomor WhatsApp</label>
          <input id="contact" required value={contact} onChange={(e) => setContact(e.target.value)} className="input" placeholder="nama@email.com / 08xxxx" />
        </div>
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Search className="size-4" aria-hidden />} Cek Status
        </button>
      </form>
      <div aria-live="polite">
        {error && <p role="alert" className="card p-6 text-rose-600">{error}</p>}
        {!error && !order && (
          <div className="card grid h-full place-items-center p-10 text-center text-slate-400">
            <div><Search className="mx-auto mb-3 size-10" aria-hidden />Masukkan kode order dan email/WA untuk melihat status pesanan.</div>
          </div>
        )}
        {order && (
          <div className="card overflow-hidden">
            <div className="bg-navy-900 p-6 text-white">
              <p className="font-mono text-sm text-white/70">{order.invoice}</p>
              <p className="mt-1 font-display text-xl font-semibold text-white">{LABEL[order.status] ?? order.status}</p>
            </div>
            {step >= 0 && (
              <ol className="flex justify-between gap-2 border-b border-slate-100 p-6">
                {TIMELINE.map((s, i) => (
                  <li key={s} className={`flex flex-1 flex-col items-center gap-1 text-center text-xs ${i <= step ? "text-emerald-600" : "text-slate-400"}`}>
                    {i <= step ? <CircleCheck className="size-6" aria-hidden /> : <Circle className="size-6" aria-hidden />}{LABEL[s]}
                  </li>
                ))}
              </ol>
            )}
            <dl className="space-y-3 p-6 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Pemesan</dt><dd>{order.customer}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Layanan</dt><dd className="text-right">{order.item}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Total</dt><dd className="font-bold">{rupiah(order.amount)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-slate-500">Dibuat</dt><dd>{dateTime(order.created_at)}</dd></div>
              {order.paid_at && <div className="flex justify-between gap-4"><dt className="text-slate-500">Dibayar</dt><dd>{dateTime(order.paid_at)}</dd></div>}
              {order.delivered_at && <div className="flex justify-between gap-4"><dt className="text-slate-500">Dikirim</dt><dd>{dateTime(order.delivered_at)}</dd></div>}
            </dl>
            <div className="flex flex-wrap gap-3 border-t border-slate-100 p-6">
              {order.status === "PENDING" && <Link href={`/bayar/${order.invoice}`} className="btn-primary">Lanjutkan Pembayaran</Link>}
              {(order.status === "FAILED" || order.status === "EXPIRED") && <Link href={`/pesan/${order.service}`} className="btn-primary">Pesan Ulang</Link>}
              <Link href="/hubungi-kami" className="btn-ghost">Hubungi CS</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
