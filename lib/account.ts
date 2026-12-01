import { db } from "./db";
import { TOOL_INFO, type ServiceTool } from "./services";
import type { OrderRow, OrderStatus } from "./orders";

/** Data dashboard pelanggan: transaksi, kuota tool, riwayat pemakaian. */

export const PAID_STATUSES: OrderStatus[] = ["PAID", "PROCESSING", "DELIVERED"];
const PAID_SQL = PAID_STATUSES.map((s) => `'${s}'`).join(",");

export interface AccountOrder extends OrderRow { user_id: string | null; quota: number | null; tool: string | null }

export const listUserOrders = (userId: string, limit = 100) =>
  db().prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT ?").all(userId, limit) as AccountOrder[];

export const getUserOrder = (userId: string, invoice: string) =>
  db().prepare("SELECT * FROM orders WHERE user_id = ? AND invoice_number = ?").get(userId, invoice) as AccountOrder | undefined;

export function accountStats(userId: string) {
  return db()
    .prepare(
      `SELECT COUNT(*) AS total,
         COALESCE(SUM(CASE WHEN status IN (${PAID_SQL}) THEN amount END), 0) AS spent,
         COALESCE(SUM(CASE WHEN status = 'PENDING' THEN 1 END), 0) AS pending,
         COALESCE(SUM(CASE WHEN status IN ('PAID','PROCESSING') THEN 1 END), 0) AS active
       FROM orders WHERE user_id = ?`,
    )
    .get(userId) as { total: number; spent: number; pending: number; active: number };
}

export interface ToolBalance { tool: ServiceTool; name: string; unit: string; href: string; granted: number; used: number; remaining: number }

/** Kuota = jumlah kuota dari pesanan lunas; terpakai = total unit di tool_usage. */
export function toolBalance(userId: string, tool: ServiceTool): ToolBalance {
  const d = db();
  const granted = (d.prepare(`SELECT COALESCE(SUM(quota), 0) AS n FROM orders WHERE user_id = ? AND tool = ? AND status IN (${PAID_SQL})`).get(userId, tool) as { n: number }).n;
  const used = (d.prepare("SELECT COALESCE(SUM(units), 0) AS n FROM tool_usage WHERE user_id = ? AND tool = ?").get(userId, tool) as { n: number }).n;
  return { tool, ...TOOL_INFO[tool], granted, used, remaining: Math.max(0, granted - used) };
}

export function toolBalances(userId: string): ToolBalance[] {
  return (Object.keys(TOOL_INFO) as ServiceTool[]).map((t) => toolBalance(userId, t));
}

/** Kurangi kuota secara atomik. Mengembalikan false bila kuota tidak cukup. */
export function consumeTool(userId: string, tool: ServiceTool, units: number, note?: string) {
  const d = db();
  return d.transaction(() => {
    if (units <= 0 || toolBalance(userId, tool).remaining < units) return false;
    d.prepare("INSERT INTO tool_usage (user_id, tool, units, note) VALUES (?, ?, ?, ?)").run(userId, tool, units, note ?? null);
    return true;
  }).immediate();
}

export const usageHistory = (userId: string, limit = 50) =>
  db().prepare("SELECT id, tool, units, note, created_at FROM tool_usage WHERE user_id = ? ORDER BY id DESC LIMIT ?").all(userId, limit) as {
    id: number; tool: ServiceTool; units: number; note: string | null; created_at: string;
  }[];
