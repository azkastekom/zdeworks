import { guardAdmin } from "@/lib/admin-api";
import { listOrders } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // cegah formula injection di Excel
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const url = new URL(req.url);
  const rows = listOrders({ status: url.searchParams.get("status") ?? undefined, q: url.searchParams.get("q") ?? undefined, limit: 100_000 });
  const head = ["invoice", "dibuat", "status", "layanan", "nominal", "nama", "email", "whatsapp", "dibayar", "dikirim"];
  const lines = rows.map((o) => [o.invoice_number, o.created_at, o.status, o.item_name, o.amount, o.customer_name, o.customer_email, o.customer_phone, o.paid_at, o.delivered_at].map(cell).join(","));
  const csv = "﻿" + [head.join(","), ...lines].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pesanan-zde-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
