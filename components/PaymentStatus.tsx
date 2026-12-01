"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Hourglass, Loader2, Copy, FlaskConical, RefreshCw, PackageCheck } from "lucide-react";
import { rupiah, dateTime } from "@/lib/format";

type Status = "PENDING" | "PAID" | "PROCESSING" | "DELIVERED" | "EXPIRED" | "FAILED" | "REFUND_REQUESTED" | "REFUNDED";

interface Props {
  invoice: string;
  initialStatus: Status;
  amount: number;
  item: string;
  serviceSlug: string;
  paymentUrl: string | null;
  dueAt: string | null;
  simulation: boolean;
}

const VIEW: Record<Status, { title: string; desc: string; tone: "ok" | "wait" | "bad" }> = {
  PENDING: { title: "Menunggu pembayaran", desc: "Selesaikan pembayaran sebelum batas waktu. Halaman ini diperbarui otomatis.", tone: "wait" },
  PAID: { title: "Pembayaran berhasil", desc: "Terima kasih! Pesanan Anda segera kami proses. Bukti bayar dikirim ke email Anda.", tone: "ok" },
  PROCESSING: { title: "Pesanan sedang diproses", desc: "Tim kami sedang mengerjakan pesanan Anda.", tone: "ok" },
  DELIVERED: { title: "Pesanan selesai", desc: "Hasil layanan telah dikirim ke email/WhatsApp Anda.", tone: "ok" },
  FAILED: { title: "Pembayaran gagal", desc: "Pembayaran tidak berhasil. Anda dapat memesan ulang dan mencoba metode lain.", tone: "bad" },
  EXPIRED: { title: "Batas waktu pembayaran habis", desc: "Pesanan kedaluwarsa karena belum dibayar. Silakan buat pesanan baru.", tone: "bad" },
  REFUND_REQUESTED: { title: "Pengembalian dana diajukan", desc: "Pengajuan refund sedang ditinjau tim kami.", tone: "wait" },
  REFUNDED: { title: "Dana telah dikembalikan", desc: "Pengembalian dana telah diproses.", tone: "ok" },
};

export function PaymentStatus(p: Props) {
  const [status, setStatus] = useState<Status>(p.initialStatus);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status !== "PENDING") return;
    const id = setInterval(async () => {
      const r = await fetch(`/api/orders/${p.invoice}/status`, { cache: "no-store" }).catch(() => null);
      const j = await r?.json().catch(() => null);
      if (j?.data?.status) setStatus(j.data.status);
    }, 4000);
    return () => clearInterval(id);
  }, [status, p.invoice]);

  async function simulate(result: "SUCCESS" | "FAILED" | "EXPIRED") {
    setBusy(true);
    await fetch(`/api/orders/${p.invoice}/simulate`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ result: result === "SUCCESS" ? "PAID" : result }) });
    const r = await fetch(`/api/orders/${p.invoice}/status`, { cache: "no-store" });
    const j = await r.json();
    setStatus(j.data.status);
    setBusy(false);
  }

  const v = VIEW[status];
  const Icon = v.tone === "ok" ? (status === "DELIVERED" ? PackageCheck : CircleCheck) : v.tone === "bad" ? CircleX : Hourglass;
  const color = v.tone === "ok" ? "text-emerald-500 bg-emerald-50" : v.tone === "bad" ? "text-rose-500 bg-rose-50" : "text-accent-500 bg-accent-100";

  return (
    <div className="card mx-auto max-w-xl overflow-hidden">
      <div className="p-8 text-center">
        <span className={`mx-auto grid size-20 place-items-center rounded-full ${color}`}>
          <Icon className={`size-10 ${status === "PENDING" ? "animate-pulse" : ""}`} aria-hidden />
        </span>
        <h1 className="mt-5 text-2xl font-bold" aria-live="polite">{v.title}</h1>
        <p className="mt-2 text-slate-600">{v.desc}</p>
      </div>
      <dl className="space-y-3 border-t border-slate-100 bg-brand-50/50 p-6 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-slate-500">Kode order</dt>
          <dd className="flex items-center gap-2 font-mono font-semibold text-navy-900">
            {p.invoice}
            <button type="button" aria-label="Salin kode order" onClick={() => { navigator.clipboard?.writeText(p.invoice); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="text-brand-600">
              <Copy className="size-4" aria-hidden />
            </button>
            {copied && <span className="text-xs text-emerald-600">Tersalin</span>}
          </dd>
        </div>
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Layanan</dt><dd className="text-right">{p.item}</dd></div>
        <div className="flex justify-between gap-4"><dt className="text-slate-500">Total</dt><dd className="font-bold text-navy-900">{rupiah(p.amount)}</dd></div>
        {status === "PENDING" && p.dueAt && <div className="flex justify-between gap-4"><dt className="text-slate-500">Bayar sebelum</dt><dd>{dateTime(p.dueAt)} WIB</dd></div>}
      </dl>
      <div className="space-y-3 p-6">
        {status === "PENDING" && p.paymentUrl && !p.simulation && (
          <a href={p.paymentUrl} className="btn-primary w-full">Lanjutkan Pembayaran</a>
        )}
        {status === "PENDING" && p.simulation && (
          <div className="rounded-xl border-2 border-dashed border-accent-500/50 p-4">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-accent-600"><FlaskConical className="size-4" aria-hidden /> Mode simulasi (tanpa DOKU) — hanya untuk demo</p>
            <div className="grid grid-cols-3 gap-2">
              <button disabled={busy} onClick={() => simulate("SUCCESS")} className="btn bg-emerald-500 px-2 text-white hover:bg-emerald-600">Sukses</button>
              <button disabled={busy} onClick={() => simulate("FAILED")} className="btn bg-rose-500 px-2 text-white hover:bg-rose-600">Gagal</button>
              <button disabled={busy} onClick={() => simulate("EXPIRED")} className="btn bg-slate-500 px-2 text-white hover:bg-slate-600">Expired</button>
            </div>
          </div>
        )}
        {status === "PENDING" && <p className="flex items-center justify-center gap-2 text-xs text-slate-400"><Loader2 className="size-3.5 animate-spin" aria-hidden /> Menunggu konfirmasi pembayaran…</p>}
        {(status === "FAILED" || status === "EXPIRED") && (
          <Link href={`/pesan/${p.serviceSlug}`} className="btn-primary w-full"><RefreshCw className="size-4" aria-hidden /> Pesan Ulang</Link>
        )}
        <Link href="/cek-pesanan" className="btn-ghost w-full">Cek Pesanan</Link>
        <p className="text-center text-xs text-slate-400">Simpan kode order Anda untuk cek status atau menghubungi CS.</p>
      </div>
    </div>
  );
}
