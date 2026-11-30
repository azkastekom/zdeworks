import type { OrderWithCustomer } from "./orders";

/** Data order yang aman ditampilkan ke publik (tanpa email/telepon lengkap). */
export const publicOrder = (o: OrderWithCustomer) => ({
  invoice: o.invoice_number,
  item: o.item_name,
  service: o.service_slug,
  amount: o.amount,
  status: o.status,
  customer: o.customer_name.split(" ")[0],
  payment_url: o.status === "PENDING" ? o.payment_url : null,
  payment_due_at: o.payment_due_at,
  created_at: o.created_at,
  paid_at: o.paid_at,
  delivered_at: o.delivered_at,
});
export type PublicOrder = ReturnType<typeof publicOrder>;
