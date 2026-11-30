const BADGE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700", PAID: "bg-emerald-100 text-emerald-700", PROCESSING: "bg-sky-100 text-sky-700",
  DELIVERED: "bg-indigo-100 text-indigo-700", EXPIRED: "bg-slate-200 text-slate-600", FAILED: "bg-rose-100 text-rose-700",
  REFUND_REQUESTED: "bg-orange-100 text-orange-700", REFUNDED: "bg-purple-100 text-purple-700",
};
export const StatusBadge = ({ s }: { s: string }) => <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${BADGE[s] ?? ""}`}>{s}</span>;
