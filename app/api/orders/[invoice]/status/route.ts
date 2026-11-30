import { NextResponse } from "next/server";
import { getOrder } from "@/lib/orders";

export const runtime = "nodejs";

/** Status ringkas untuk halaman /bayar (polling). Tidak membuka data pribadi. */
export async function GET(_req: Request, { params }: { params: Promise<{ invoice: string }> }) {
  const { invoice } = await params;
  const o = getOrder(invoice);
  if (!o) return NextResponse.json({ error: { code: "not_found", message: "Order tidak ditemukan" } }, { status: 404 });
  return NextResponse.json({ data: { status: o.status, amount: o.amount, item: o.item_name, payment_due_at: o.payment_due_at } });
}
