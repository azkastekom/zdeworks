import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { checkStatus, dokuConfigured, mapDokuStatus } from "@/lib/doku";
import { applyPaymentResult, expireOverdue, logPayment, pendingOrders } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Cadangan bila webhook terlambat: cek status order PENDING ke DOKU, lalu kedaluwarsakan yang lewat batas. */
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET || "";
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const ok = secret.length >= 16 && given.length === secret.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ error: { code: "unauthorized", message: "unauthorized" } }, { status: 401 });

  let checked = 0, updated = 0;
  if (dokuConfigured()) {
    for (const o of pendingOrders()) {
      checked++;
      try {
        const res = await checkStatus(o.invoice_number);
        logPayment({ orderId: o.id, invoice: o.invoice_number, direction: "status_check", payload: res });
        const mapped = mapDokuStatus(res.transaction?.status);
        if (mapped) {
          const r = applyPaymentResult(o.invoice_number, mapped, Number(res.order?.amount ?? o.amount));
          if (r.ok && r.changed) updated++;
        }
      } catch (e) {
        logPayment({ orderId: o.id, invoice: o.invoice_number, direction: "status_check", payload: { error: String(e) }, note: "error" });
      }
    }
  }
  const expired = expireOverdue();
  return NextResponse.json({ checked, updated, expired });
}
