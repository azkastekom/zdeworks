import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { accountStats, listUserOrders, toolBalances } from "@/lib/account";
import { rupiah } from "@/lib/format";
import { OrderTable } from "@/components/account/OrderTable";
import { ToolCard } from "@/components/account/ToolCard";

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-soft sm:p-5">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-display text-xl font-bold text-navy-900 sm:text-2xl">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

export default async function AccountHome() {
  const u = await requireUser("/akun");
  const stats = accountStats(u.id);
  const orders = listUserOrders(u.id, 5);
  const tools = toolBalances(u.id);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Halo, {u.name.split(" ")[0]} 👋</h1>
        <p className="mt-1 text-sm text-slate-500">Pantau transaksi dan pemakaian tools Anda di sini.</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat label="Total transaksi" value={stats.total} />
        <Stat label="Total belanja (lunas)" value={rupiah(stats.spent)} />
        <Stat label="Menunggu bayar" value={stats.pending} />
        <Stat label="Sedang diproses" value={stats.active} />
      </div>
      <section>
        <h2 className="mb-3 text-lg font-bold">Tools saya</h2>
        <div className="grid gap-4 md:grid-cols-2">{tools.map((b) => <ToolCard key={b.tool} b={b} />)}</div>
      </section>
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">Transaksi terbaru</h2>
          <Link href="/akun/transaksi" className="text-sm font-semibold text-brand-600">Lihat semua</Link>
        </div>
        <OrderTable orders={orders} />
      </section>
    </div>
  );
}
