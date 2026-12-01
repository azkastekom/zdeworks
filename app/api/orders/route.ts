import { NextResponse } from "next/server";
import { z } from "zod";
import { getPackage, getService } from "@/lib/catalog";
import { createOrder, logPayment, normalizePhone, setPaymentUrl } from "@/lib/orders";
import { updateProfile } from "@/lib/users";
import { createPayment, buildPaymentBody, dokuConfigured, simulationEnabled, DokuError } from "@/lib/doku";
import { clientIp, rateLimit } from "@/lib/security";
import { site } from "@/lib/site";
import { currentUser } from "@/lib/auth";

export const runtime = "nodejs";

const schema = z.object({
  service: z.string().min(1).max(64),
  package: z.string().min(1).max(32),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^(\+?62|0)8\d{7,12}$/, "Nomor WhatsApp tidak valid"),
  notes: z.string().trim().max(2000).optional().default(""),
  agree: z.literal(true),
  website: z.string().max(0).optional(), // honeypot anti-bot
});

const err = (status: number, code: string, message: string) =>
  NextResponse.json({ error: { code, message } }, { status });

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return err(401, "login_required", "Silakan masuk atau daftar akun terlebih dahulu untuk memesan.");
  if (!rateLimit(`order:${clientIp(req)}`, 10, 10 * 60_000))
    return err(429, "rate_limited", "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.");

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return err(400, "invalid_input", parsed.error.issues[0]?.message ?? "Data tidak valid");
  const input = parsed.data;

  if (normalizePhone(input.phone) !== user.phone || input.name !== user.name) updateProfile(user.id, { name: input.name, phone: input.phone });

  const service = getService(input.service);
  const pkg = getPackage(input.service, input.package);
  if (!service || service.contactOnly || !pkg) return err(400, "invalid_service", "Layanan/paket tidak tersedia");

  const dueMinutes = Number(process.env.DOKU_PAYMENT_DUE_MINUTES || 60);
  const order = createOrder({
    name: input.name,
    email: user.email,
    phone: input.phone,
    userId: user.id,
    tool: service.tool ?? null,
    quota: service.tool ? pkg.quota ?? null : null,
    serviceSlug: service.slug,
    packageId: pkg.id,
    itemName: `${service.name} — ${pkg.name}`,
    amount: pkg.price,
    notes: input.notes,
    dueMinutes,
  });

  const callbackUrl = `${site.baseUrl}/bayar/${order.invoice_number}`;

  if (!dokuConfigured()) {
    if (!simulationEnabled()) return err(503, "payment_unavailable", "Pembayaran sedang tidak tersedia. Hubungi CS kami.");
    const url = `/bayar/${order.invoice_number}?simulasi=1`;
    setPaymentUrl(order.invoice_number, url);
    return NextResponse.json({ invoice: order.invoice_number, payment_url: url, simulation: true });
  }

  const paymentInput = {
    invoiceNumber: order.invoice_number,
    amount: order.amount,
    itemName: order.item_name,
    callbackUrl,
    dueMinutes,
    customer: { id: order.customer_id, name: order.customer_name, email: order.customer_email, phone: order.customer_phone },
  };
  // log tanpa data pribadi pelanggan
  const { customer: _c, ...loggable } = buildPaymentBody(paymentInput);
  logPayment({ orderId: order.id, invoice: order.invoice_number, direction: "request", payload: loggable });

  try {
    const { url, raw } = await createPayment(paymentInput);
    setPaymentUrl(order.invoice_number, url);
    logPayment({ orderId: order.id, invoice: order.invoice_number, direction: "response", payload: raw });
    return NextResponse.json({ invoice: order.invoice_number, payment_url: url });
  } catch (e) {
    const detail = e instanceof DokuError ? { status: e.status, payload: e.payload } : { message: String(e) };
    logPayment({ orderId: order.id, invoice: order.invoice_number, direction: "response", payload: detail, note: "error" });
    return err(502, "payment_gateway_error", "Gagal membuat tautan pembayaran. Silakan coba lagi atau cek pesanan Anda.");
  }
}
