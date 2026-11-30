import { dokuConfig, mapDokuStatus, verifySignature } from "./doku";
import { applyPaymentResult, getOrder, logPayment } from "./orders";

export interface NotifyResult {
  status: number;
  body: { ok: boolean; message: string };
}

interface DokuNotification {
  order?: { invoice_number?: string; amount?: number | string };
  transaction?: { status?: string };
}

/**
 * Proses notifikasi (webhook) DOKU. Fungsi murni terhadap request → mudah dites.
 * 1) verifikasi signature, 2) cari order, 3) cocokkan nominal, 4) update idempoten, 5) simpan log mentah.
 */
export function handleDokuNotification(rawBody: string, headers: Headers, path: string): NotifyResult {
  const cfg = dokuConfig();
  const clientId = headers.get("client-id") ?? "";
  const requestId = headers.get("request-id") ?? "";
  const timestamp = headers.get("request-timestamp") ?? "";

  let payload: DokuNotification | null = null;
  try { payload = JSON.parse(rawBody) as DokuNotification; } catch { /* ditangani di bawah */ }
  const invoice = payload?.order?.invoice_number ?? null;
  const order = invoice ? getOrder(invoice) : undefined;

  const signatureOk =
    clientId === cfg.clientId &&
    verifySignature(cfg.secretKey, { clientId, requestId, timestamp, target: path, body: rawBody }, headers.get("signature"));

  logPayment({
    orderId: order?.id,
    invoice,
    direction: "notify",
    payload: payload ?? rawBody.slice(0, 5000),
    signatureOk,
    note: `request-id=${requestId}`,
  });

  if (!signatureOk) return { status: 401, body: { ok: false, message: "invalid signature" } };
  if (!payload || !invoice) return { status: 400, body: { ok: false, message: "invalid payload" } };
  if (!order) return { status: 404, body: { ok: false, message: "order not found" } };

  const mapped = mapDokuStatus(payload.transaction?.status);
  if (!mapped) return { status: 200, body: { ok: true, message: "status ignored" } };

  const result = applyPaymentResult(invoice, mapped, Number(payload.order?.amount));
  if (!result.ok) {
    logPayment({ orderId: order.id, invoice, direction: "notify", payload: { rejected: result.reason }, signatureOk, note: "rejected" });
    return { status: 400, body: { ok: false, message: result.reason } };
  }
  return { status: 200, body: { ok: true, message: result.changed ? `status -> ${result.status}` : "already processed" } };
}
