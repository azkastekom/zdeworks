import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySession } from "@/lib/security";
import { ORDER_STATUSES, getOrder, logPayment, setStatus, type OrderStatus } from "@/lib/orders";

export const runtime = "nodejs";

/** Ubah status order manual (PROCESSING, DELIVERED, REFUND_REQUESTED, REFUNDED, dst). */
export async function POST(req: Request, { params }: { params: Promise<{ invoice: string }> }) {
  const jar = await cookies();
  if (!verifySession(jar.get(ADMIN_COOKIE)?.value)) return NextResponse.redirect(new URL("/admin", req.url), 303);
  const { invoice } = await params;
  const form = await req.formData();
  const status = String(form.get("status") ?? "") as OrderStatus;
  const order = getOrder(invoice);
  if (order && ORDER_STATUSES.includes(status)) {
    setStatus(invoice, status);
    logPayment({ orderId: order.id, invoice, direction: "admin", payload: { from: order.status, to: status } });
  }
  return NextResponse.redirect(new URL(`/admin/pesanan/${encodeURIComponent(invoice)}`, req.url), 303);
}
