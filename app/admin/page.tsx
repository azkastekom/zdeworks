import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Megaphone, Inbox } from "lucide-react";
import { isAdmin } from "./guard";
import { adminPasswordSource } from "@/lib/security";
import { listOrders, orderStats } from "@/lib/orders";
import { listPromos, promoState } from "@/lib/promos";
import { rupiah, dateTime } from "@/lib/format";
import { dokuConfigured, simulationEnabled } from "@/lib/doku";
import { db } from "@/lib/db";
import { StatusBadge } from "@/components/StatusBadge";
import { PageTitle, Stat } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ error?: string }> };

function LoginForm({ error }: { error?: string }) {
  const configured = adminPasswordSource() !== "none" && !!process.env.SESSION_SECRET;
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <form method="post" action="/api/admin/login" className="card w-full max-w-sm space-y-5 p-8">
        <Image src="/images/zde-logo.png" alt="ZDE" width={180} height={55} className="mx-auto" />
        <h1 className="text-center text-xl font-semibold">Login Admin</h1>
        {!configured && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-700">Set ADMIN_PASSWORD (≥12 karakter) dan SESSION_SECRET di environment.</p>}
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error === "limit" ? "Terlalu banyak percobaan. Coba lagi 15 menit." : "Password salah."}</p>}
        <div><label htmlFor="pw" className="label">Password</label><input id="pw" name="password" type="password" required className="input" autoComplete="current-password" /></div>
        <button className="btn-primary w-full">Masuk</button>
      </form>
    </div>
  );
}

export default async function AdminDashboard({ searchParams }: Props) {
  const sp = await searchParams;
  if (!(await isAdmin())) return <LoginForm error={sp.error} />;

  const stats = orderStats();
  const count = (s: string) => stats.find((x) => x.status === s)?.n ?? 0;
  const paidTotal = stats.filter((s) => ["PAID", "PROCESSING", "DELIVERED"].includes(s.status)).reduce((n, s) => n + s.total, 0);
  const today = (db().prepare("SELECT COUNT(*) AS n, COALESCE(SUM(CASE WHEN status IN ('PAID','PROCESSING','DELIVERED') THEN amount END),0) AS paid FROM orders WHERE created_at >= strftime('%Y-%m-%dT00:00:00','now','+7 hours','start of day','-7 hours')").get() as { n: number; paid: number });
  const recent = listOrders({ limit: 8 });
  const unread = (db().prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE is_read = 0").get() as { n: number }).n;
  const promos = listPromos();
  const livePromos = promos.filter((p) => promoState(p) === "aktif");
  const toProcess = count("PAID") + count("PROCESSING");

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle
        title="Dashboard"
        sub="Ringkasan toko hari ini"
        action={
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${dokuConfigured() ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
            DOKU: {dokuConfigured() ? (process.env.DOKU_ENV || "sandbox") : simulationEnabled() ? "SIMULASI" : "belum dikonfigurasi"}
          </span>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Pendapatan lunas (total)" value={rupiah(paidTotal)} />
        <Stat label="Pesanan hari ini" value={today.n} hint={`Lunas hari ini ${rupiah(today.paid)}`} />
        <Stat label="Perlu diproses" value={toProcess} hint="Status PAID / PROCESSING" />
        <Stat label="Menunggu bayar" value={count("PENDING")} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <h2 className="font-semibold">Pesanan terbaru</h2>
            <Link href="/admin/pesanan" className="flex items-center gap-1 text-sm font-semibold text-brand-600">Semua <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
          <ul className="divide-y divide-slate-100">
            {recent.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pesanan/${o.invoice_number}`} className="flex items-center gap-3 px-5 py-3 text-sm hover:bg-brand-50/50">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-navy-900">{o.customer_name} · {o.item_name}</span>
                    <span className="font-mono text-xs text-slate-400">{o.invoice_number} · {dateTime(o.created_at)}</span>
                  </span>
                  <span className="font-semibold whitespace-nowrap">{rupiah(o.amount)}</span>
                  <StatusBadge s={o.status} />
                </Link>
              </li>
            ))}
            {!recent.length && <li className="p-8 text-center text-sm text-slate-400">Belum ada pesanan.</li>}
          </ul>
        </section>

        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-3 flex items-center gap-2 font-semibold"><Megaphone className="size-5 text-accent-500" aria-hidden /> Promo tayang</h2>
            {livePromos.length ? (
              <ul className="space-y-2 text-sm">
                {livePromos.map((p) => (
                  <li key={p.id} className="flex justify-between gap-2">
                    <Link href={`/admin/promo/${p.id}`} className="truncate font-medium text-navy-900 hover:text-brand-600">{p.title}</Link>
                    <span className="whitespace-nowrap text-slate-400">{p.views} lihat · {p.clicks} klik</span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-400">Tidak ada promo aktif.</p>}
            <Link href="/admin/promo/baru" className="btn-secondary mt-4 w-full py-2.5">Buat promo</Link>
          </section>
          <section className="card p-5">
            <h2 className="mb-1 flex items-center gap-2 font-semibold"><Inbox className="size-5 text-brand-600" aria-hidden /> Pesan masuk</h2>
            <p className="text-sm text-slate-500">{unread ? `${unread} pesan belum dibaca` : "Semua pesan sudah dibaca"}</p>
            <Link href="/admin/pesan" className="btn-ghost mt-4 w-full py-2.5">Buka pesan</Link>
          </section>
        </div>
      </div>
    </div>
  );
}
