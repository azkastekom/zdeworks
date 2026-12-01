import { requireUser } from "@/lib/auth";
import { listUserOrders } from "@/lib/account";
import { OrderTable } from "@/components/account/OrderTable";

export default async function AccountOrders() {
  const u = await requireUser("/akun/transaksi");
  const orders = listUserOrders(u.id, 200);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Transaksi</h1>
        <p className="mt-1 text-sm text-ink-500">Semua pesanan dari akun ini. Klik untuk melihat status & detail pembayaran.</p>
      </div>
      <OrderTable orders={orders} />
    </div>
  );
}
