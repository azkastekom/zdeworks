import { Wallet, Landmark, CreditCard } from "lucide-react";
import { activeChannelGroups } from "@/lib/payment-channels";

const ICONS = [Wallet, Landmark, CreditCard];

export function PaymentChip({ name, color }: { name: string; color: string }) {
  return (
    <span className="flex items-center gap-2 rounded-xl border border-slate-100 bg-white px-2.5 py-2 text-[13px] font-semibold sm:px-3 sm:py-2.5 sm:text-sm text-slate-700 transition hover:-translate-y-0.5 hover:border-slate-200 hover:shadow-soft">
      <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      {name}
    </span>
  );
}

export function PaymentMethods() {
  const groups = activeChannelGroups();
  return (
    <div className="grid gap-4 md:grid-cols-3 md:gap-5">
      {groups.map((g, i) => {
        const Icon = ICONS[i] ?? Wallet;
        return (
          <div key={g.title} className="card p-4 sm:p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
              <h3 className="font-semibold">{g.title}</h3>
            </div>
            <ul className="grid grid-cols-2 gap-2.5">
              {g.channels.map((c) => <li key={c.code}><PaymentChip name={c.name} color={c.color} /></li>)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function PaymentStrip() {
  const all = activeChannelGroups().flatMap((g) => g.channels);
  return (
    <ul className="flex flex-wrap gap-2">
      {all.map((c) => (
        <li key={c.code} className="rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white/90">{c.name}</li>
      ))}
    </ul>
  );
}
