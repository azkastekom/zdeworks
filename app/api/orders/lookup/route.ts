import { NextResponse } from "next/server";
import { lookupOrder } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/security";
import { publicOrder } from "@/lib/public-order";

export const runtime = "nodejs";

export async function GET(req: Request) {
  if (!rateLimit(`lookup:${clientIp(req)}`, 20, 10 * 60_000))
    return NextResponse.json({ error: { code: "rate_limited", message: "Terlalu banyak percobaan. Coba lagi nanti." } }, { status: 429 });
  const url = new URL(req.url);
  const code = url.searchParams.get("code")?.slice(0, 40) ?? "";
  const contact = url.searchParams.get("contact")?.slice(0, 150) ?? "";
  const order = code && contact ? lookupOrder(code, contact) : undefined;
  if (!order)
    return NextResponse.json({ error: { code: "not_found", message: "Pesanan tidak ditemukan. Periksa kode order dan email/nomor WhatsApp." } }, { status: 404 });
  return NextResponse.json({ data: publicOrder(order) });
}
