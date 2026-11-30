import { NextResponse } from "next/server";
import { simulationEnabled } from "@/lib/doku";
import { applyPaymentResult, getOrder, logPayment } from "@/lib/orders";

export const runtime = "nodejs";

/** Simulasi hasil bayar — HANYA aktif saat PAYMENT_SIMULATION (dev/demo tanpa kredensial DOKU). */
export async function POST(req: Request, { params }: { params: Promise<{ invoice: string }> }) {
  if (!simulationEnabled()) return NextResponse.json({ error: { code: "disabled", message: "Simulasi nonaktif" } }, { status: 404 });
  const { invoice } = await params;
  const o = getOrder(invoice);
  if (!o) return NextResponse.json({ error: { code: "not_found", message: "Order tidak ditemukan" } }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { result?: string };
  const status = body.result === "FAILED" ? "FAILED" : body.result === "EXPIRED" ? "EXPIRED" : "PAID";
  const r = applyPaymentResult(invoice, status, o.amount);
  logPayment({ orderId: o.id, invoice, direction: "notify", payload: { simulation: true, status }, signatureOk: null, note: "simulation" });
  return NextResponse.json({ data: r });
}
