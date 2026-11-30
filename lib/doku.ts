import crypto from "node:crypto";

/**
 * DOKU Checkout — signature & API client.
 * Ref: DOKU Checkout docs (Non-SNAP). Cocokkan lagi dengan dokumentasi resmi sebelum production.
 */

export interface DokuConfig {
  baseUrl: string;
  clientId: string;
  secretKey: string;
}

export const dokuConfig = (): DokuConfig => ({
  baseUrl: process.env.DOKU_BASE_URL?.trim() || "https://api-sandbox.doku.com",
  clientId: process.env.DOKU_CLIENT_ID?.trim() || "",
  secretKey: process.env.DOKU_SECRET_KEY?.trim() || "",
});

export const dokuConfigured = () => {
  const c = dokuConfig();
  return Boolean(c.clientId && c.secretKey);
};

export const simulationEnabled = () =>
  process.env.PAYMENT_SIMULATION === "true" ||
  (!dokuConfigured() && process.env.NODE_ENV !== "production");

export const digest = (body: string) =>
  crypto.createHash("sha256").update(body, "utf8").digest("base64");

export interface SignParts {
  clientId: string;
  requestId: string;
  timestamp: string;
  target: string;
  body?: string;
}

export function stringToSign({ clientId, requestId, timestamp, target, body }: SignParts) {
  const lines = [
    `Client-Id:${clientId}`,
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Request-Target:${target}`,
  ];
  if (body !== undefined) lines.push(`Digest:${digest(body)}`);
  return lines.join("\n");
}

export const sign = (secretKey: string, parts: SignParts) =>
  "HMACSHA256=" + crypto.createHmac("sha256", secretKey).update(stringToSign(parts), "utf8").digest("base64");

export function verifySignature(secretKey: string, parts: SignParts, received: string | null) {
  if (!received || !secretKey) return false;
  const expected = Buffer.from(sign(secretKey, parts));
  const got = Buffer.from(received.trim());
  return expected.length === got.length && crypto.timingSafeEqual(expected, got);
}

/** DOKU memakai ISO8601 UTC tanpa milidetik, mis. 2026-11-30T04:00:00Z */
export const dokuTimestamp = (d = new Date()) => d.toISOString().replace(/\.\d{3}Z$/, "Z");

async function dokuRequest<T>(method: "GET" | "POST", path: string, payload?: unknown): Promise<T> {
  const cfg = dokuConfig();
  const requestId = crypto.randomUUID();
  const timestamp = dokuTimestamp();
  const body = payload === undefined ? undefined : JSON.stringify(payload);
  const headers: Record<string, string> = {
    "Client-Id": cfg.clientId,
    "Request-Id": requestId,
    "Request-Timestamp": timestamp,
    Signature: sign(cfg.secretKey, { clientId: cfg.clientId, requestId, timestamp, target: path, body }),
  };
  if (body) headers["Content-Type"] = "application/json";

  const res = await fetch(cfg.baseUrl + path, { method, headers, body, signal: AbortSignal.timeout(20_000) });
  const text = await res.text();
  let json: unknown = null;
  try { json = JSON.parse(text); } catch { /* respons non-JSON */ }
  if (!res.ok) throw new DokuError(res.status, json ?? text);
  return json as T;
}

export class DokuError extends Error {
  constructor(public status: number, public payload: unknown) {
    super(`DOKU HTTP ${status}`);
  }
}

export interface CreatePaymentInput {
  invoiceNumber: string;
  amount: number;
  itemName: string;
  callbackUrl: string;
  dueMinutes: number;
  customer: { id: string; name: string; email: string; phone: string };
}

export const buildPaymentBody = (i: CreatePaymentInput) => ({
  order: {
    amount: i.amount,
    invoice_number: i.invoiceNumber,
    currency: "IDR",
    callback_url: i.callbackUrl,
    line_items: [{ name: i.itemName.slice(0, 255), price: i.amount, quantity: 1 }],
  },
  payment: { payment_due_date: i.dueMinutes },
  customer: i.customer,
});

export async function createPayment(i: CreatePaymentInput) {
  const res = await dokuRequest<{ response?: { payment?: { url?: string } } }>(
    "POST",
    "/checkout/v1/payment",
    buildPaymentBody(i),
  );
  const url = res?.response?.payment?.url;
  if (!url) throw new DokuError(502, res);
  return { url, raw: res };
}

export interface DokuStatusResponse {
  order?: { invoice_number?: string; amount?: number };
  transaction?: { status?: string };
}

export const checkStatus = (invoiceNumber: string) =>
  dokuRequest<DokuStatusResponse>("GET", `/orders/v1/status/${encodeURIComponent(invoiceNumber)}`);

/** Pemetaan status transaksi DOKU → status order ZDE */
export function mapDokuStatus(s: string | undefined) {
  switch ((s || "").toUpperCase()) {
    case "SUCCESS": return "PAID" as const;
    case "FAILED": return "FAILED" as const;
    case "EXPIRED": return "EXPIRED" as const;
    default: return null;
  }
}
