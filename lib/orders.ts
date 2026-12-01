import crypto from "node:crypto";
import { db } from "./db";

export const ORDER_STATUSES = [
  "PENDING",
  "PAID",
  "PROCESSING",
  "DELIVERED",
  "EXPIRED",
  "FAILED",
  "REFUND_REQUESTED",
  "REFUNDED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface OrderRow {
  id: number;
  invoice_number: string;
  customer_id: string;
  service_slug: string;
  package_id: string;
  item_name: string;
  amount: number;
  currency: string;
  status: OrderStatus;
  notes: string | null;
  payment_url: string | null;
  payment_due_at: string | null;
  needs_review: number;
  paid_at: string | null;
  delivered_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderWithCustomer extends OrderRow {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Kode order acak (tidak berurutan) agar tidak mudah ditebak: ZDE-20261130-7KQ9XM */
export function newInvoiceNumber(now = new Date()) {
  const ymd = now.toISOString().slice(0, 10).replace(/-/g, "");
  const bytes = crypto.randomBytes(8);
  let rand = "";
  for (const b of bytes) rand += ALPHABET[b % ALPHABET.length];
  return `ZDE-${ymd}-${rand}`;
}

export const normalizePhone = (raw: string) => {
  let p = raw.replace(/[^\d+]/g, "");
  if (p.startsWith("+")) p = p.slice(1);
  if (p.startsWith("0")) p = "62" + p.slice(1);
  if (p.startsWith("8")) p = "62" + p;
  return p;
};

export interface NewOrder {
  name: string;
  email: string;
  phone: string;
  serviceSlug: string;
  packageId: string;
  itemName: string;
  amount: number;
  notes?: string;
  dueMinutes: number;
  userId?: string | null;
  tool?: string | null;
  quota?: number | null;
}

export function createOrder(o: NewOrder) {
  const d = db();
  const customerId = "CUST-" + crypto.randomUUID().slice(0, 13).toUpperCase();
  const invoice = newInvoiceNumber();
  const due = new Date(Date.now() + o.dueMinutes * 60_000).toISOString();
  d.transaction(() => {
    d.prepare("INSERT INTO customers (id, name, email, phone) VALUES (?, ?, ?, ?)").run(
      customerId, o.name, o.email.toLowerCase(), normalizePhone(o.phone),
    );
    d.prepare(
      `INSERT INTO orders (invoice_number, customer_id, service_slug, package_id, item_name, amount, notes, payment_due_at, user_id, tool, quota)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(invoice, customerId, o.serviceSlug, o.packageId, o.itemName, o.amount, o.notes ?? null, due, o.userId ?? null, o.tool ?? null, o.quota ?? null);
  })();
  return getOrder(invoice)!;
}

const SELECT_WITH_CUSTOMER = `
  SELECT o.*, c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone
  FROM orders o JOIN customers c ON c.id = o.customer_id`;

export const getOrder = (invoice: string) =>
  db().prepare(`${SELECT_WITH_CUSTOMER} WHERE o.invoice_number = ?`).get(invoice) as OrderWithCustomer | undefined;

export function lookupOrder(invoice: string, contact: string) {
  const o = getOrder(invoice.trim().toUpperCase());
  if (!o) return undefined;
  const c = contact.trim().toLowerCase();
  const matches = c.includes("@") ? o.customer_email === c : o.customer_phone === normalizePhone(c);
  return matches ? o : undefined;
}

export function setPaymentUrl(invoice: string, url: string) {
  db().prepare("UPDATE orders SET payment_url = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE invoice_number = ?")
    .run(url, invoice);
}

export function logPayment(entry: {
  orderId?: number | null;
  invoice?: string | null;
  direction: "request" | "response" | "notify" | "status_check" | "admin";
  payload: unknown;
  signatureOk?: boolean | null;
  note?: string;
}) {
  db().prepare(
    "INSERT INTO payment_logs (order_id, invoice_number, direction, payload_json, signature_ok, note) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(
    entry.orderId ?? null,
    entry.invoice ?? null,
    entry.direction,
    JSON.stringify(entry.payload ?? null),
    entry.signatureOk == null ? null : entry.signatureOk ? 1 : 0,
    entry.note ?? null,
  );
}

export type PaymentOutcome =
  | { ok: true; changed: boolean; status: OrderStatus }
  | { ok: false; reason: "not_found" | "amount_mismatch" };

/** Status yang sudah final dari sisi pembayaran sukses — notifikasi ulang tidak boleh mengubahnya. */
const SETTLED: OrderStatus[] = ["PAID", "PROCESSING", "DELIVERED", "REFUND_REQUESTED", "REFUNDED"];

/**
 * Terapkan hasil pembayaran secara idempoten.
 * - Nominal harus sama persis dengan order.
 * - Order yang sudah lunas tidak berubah oleh notifikasi berulang/terlambat.
 */
export function applyPaymentResult(invoice: string, newStatus: "PAID" | "FAILED" | "EXPIRED", amount: number): PaymentOutcome {
  const d = db();
  return d.transaction((): PaymentOutcome => {
    const o = d.prepare("SELECT * FROM orders WHERE invoice_number = ?").get(invoice) as OrderRow | undefined;
    if (!o) return { ok: false, reason: "not_found" };
    if (Math.round(amount) !== o.amount) {
      d.prepare("UPDATE orders SET needs_review = 1, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?").run(o.id);
      return { ok: false, reason: "amount_mismatch" };
    }
    if (SETTLED.includes(o.status) || o.status === newStatus) return { ok: true, changed: false, status: o.status };
    if (newStatus !== "PAID" && o.status !== "PENDING") return { ok: true, changed: false, status: o.status };
    d.prepare(
      `UPDATE orders SET status = ?, paid_at = CASE WHEN ? = 'PAID' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE paid_at END,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = ?`,
    ).run(newStatus, newStatus, o.id);
    return { ok: true, changed: true, status: newStatus };
  })();
}

export function setStatus(invoice: string, status: OrderStatus) {
  db().prepare(
    `UPDATE orders SET status = ?,
       delivered_at = CASE WHEN ? = 'DELIVERED' THEN strftime('%Y-%m-%dT%H:%M:%fZ','now') ELSE delivered_at END,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE invoice_number = ?`,
  ).run(status, status, invoice);
}

/** Tandai PENDING yang lewat batas waktu sebagai EXPIRED. */
export function expireOverdue() {
  return db().prepare(
    `UPDATE orders SET status = 'EXPIRED', updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
     WHERE status = 'PENDING' AND payment_due_at < strftime('%Y-%m-%dT%H:%M:%fZ','now')`,
  ).run().changes;
}

export const pendingOrders = () =>
  db().prepare("SELECT * FROM orders WHERE status = 'PENDING' ORDER BY created_at LIMIT 200").all() as OrderRow[];

export function listOrders(filter: { status?: string; q?: string; limit?: number; offset?: number }) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (filter.status && (ORDER_STATUSES as readonly string[]).includes(filter.status)) {
    where.push("o.status = ?");
    args.push(filter.status);
  }
  if (filter.q) {
    where.push("(o.invoice_number LIKE ? OR c.email LIKE ? OR c.name LIKE ?)");
    const q = `%${filter.q}%`;
    args.push(q, q, q);
  }
  const sql = `${SELECT_WITH_CUSTOMER} ${where.length ? "WHERE " + where.join(" AND ") : ""}
    ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
  return db().prepare(sql).all(...args, filter.limit ?? 50, filter.offset ?? 0) as OrderWithCustomer[];
}

export const paymentLogs = (orderId: number) =>
  db().prepare("SELECT * FROM payment_logs WHERE order_id = ? ORDER BY id DESC").all(orderId) as {
    id: number; direction: string; payload_json: string; signature_ok: number | null; note: string | null; created_at: string;
  }[];

export function orderStats() {
  return db().prepare(
    `SELECT status, COUNT(*) AS n, COALESCE(SUM(amount),0) AS total FROM orders GROUP BY status`,
  ).all() as { status: OrderStatus; n: number; total: number }[];
}
