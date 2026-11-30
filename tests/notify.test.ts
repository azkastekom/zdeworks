import { beforeEach, describe, expect, it } from "vitest";
import { resetDbForTests } from "@/lib/db";
import { createOrder, getOrder, lookupOrder, newInvoiceNumber, expireOverdue } from "@/lib/orders";
import { handleDokuNotification } from "@/lib/notify";
import { sign } from "@/lib/doku";

const CLIENT = "BRN-TEST";
const SECRET = "SK-TEST-SECRET";
const PATH = "/api/doku/notify";

function notify(body: object, opts: { secret?: string; amountOverride?: number } = {}) {
  const raw = JSON.stringify(body);
  const requestId = crypto.randomUUID();
  const timestamp = "2026-11-30T04:00:00Z";
  const headers = new Headers({
    "Client-Id": CLIENT,
    "Request-Id": requestId,
    "Request-Timestamp": timestamp,
    Signature: sign(opts.secret ?? SECRET, { clientId: CLIENT, requestId, timestamp, target: PATH, body: raw }),
  });
  return handleDokuNotification(raw, headers, PATH);
}

const newOrder = (amount = 15000, dueMinutes = 60) =>
  createOrder({ name: "Budi Santoso", email: "Budi@Example.com", phone: "081234567890", serviceSlug: "konversi-dokumen", packageId: "10", itemName: "Dokumen", amount, dueMinutes });

const success = (invoice: string, amount: number) => ({ order: { invoice_number: invoice, amount }, transaction: { status: "SUCCESS" } });

beforeEach(() => {
  process.env.DATABASE_PATH = ":memory:";
  process.env.DOKU_CLIENT_ID = CLIENT;
  process.env.DOKU_SECRET_KEY = SECRET;
  resetDbForTests();
});

describe("DOKU notification webhook", () => {
  it("T1: valid SUCCESS → PAID", () => {
    const o = newOrder();
    const r = notify(success(o.invoice_number, 15000));
    expect(r.status).toBe(200);
    expect(getOrder(o.invoice_number)?.status).toBe("PAID");
    expect(getOrder(o.invoice_number)?.paid_at).toBeTruthy();
  });

  it("T2: FAILED → FAILED", () => {
    const o = newOrder();
    notify({ order: { invoice_number: o.invoice_number, amount: 15000 }, transaction: { status: "FAILED" } });
    expect(getOrder(o.invoice_number)?.status).toBe("FAILED");
  });

  it("T3: EXPIRED via webhook and via overdue sweep", () => {
    const a = newOrder();
    notify({ order: { invoice_number: a.invoice_number, amount: 15000 }, transaction: { status: "EXPIRED" } });
    expect(getOrder(a.invoice_number)?.status).toBe("EXPIRED");
    const b = newOrder(15000, -1);
    expect(expireOverdue()).toBe(1);
    expect(getOrder(b.invoice_number)?.status).toBe("EXPIRED");
  });

  it("T4: duplicate notification is idempotent", () => {
    const o = newOrder();
    const first = notify(success(o.invoice_number, 15000));
    const paidAt = getOrder(o.invoice_number)?.paid_at;
    const second = notify(success(o.invoice_number, 15000));
    expect(first.body.message).toContain("PAID");
    expect(second.status).toBe(200);
    expect(second.body.message).toBe("already processed");
    expect(getOrder(o.invoice_number)?.paid_at).toBe(paidAt);
  });

  it("late FAILED after PAID does not downgrade", () => {
    const o = newOrder();
    notify(success(o.invoice_number, 15000));
    notify({ order: { invoice_number: o.invoice_number, amount: 15000 }, transaction: { status: "FAILED" } });
    expect(getOrder(o.invoice_number)?.status).toBe("PAID");
  });

  it("T5: wrong signature rejected, order unchanged", () => {
    const o = newOrder();
    const r = notify(success(o.invoice_number, 15000), { secret: "attacker" });
    expect(r.status).toBe(401);
    expect(getOrder(o.invoice_number)?.status).toBe("PENDING");
  });

  it("T6: amount mismatch rejected and flagged for review", () => {
    const o = newOrder();
    const r = notify(success(o.invoice_number, 1000));
    expect(r.status).toBe(400);
    expect(r.body.message).toBe("amount_mismatch");
    const after = getOrder(o.invoice_number)!;
    expect(after.status).toBe("PENDING");
    expect(after.needs_review).toBe(1);
  });

  it("unknown invoice → 404", () => {
    expect(notify(success("ZDE-00000000-NOPE", 15000)).status).toBe(404);
  });
});

describe("orders", () => {
  it("invoice numbers are random and well-formed", () => {
    const a = newInvoiceNumber(), b = newInvoiceNumber();
    expect(a).toMatch(/^ZDE-\d{8}-[A-Z2-9]{8}$/);
    expect(a).not.toBe(b);
  });

  it("lookup requires matching email or phone", () => {
    const o = newOrder();
    expect(lookupOrder(o.invoice_number, "budi@example.com")?.id).toBe(o.id);
    expect(lookupOrder(o.invoice_number.toLowerCase(), "+62 812-3456-7890")?.id).toBe(o.id);
    expect(lookupOrder(o.invoice_number, "other@example.com")).toBeUndefined();
    expect(lookupOrder(o.invoice_number, "089999999999")).toBeUndefined();
  });
});
