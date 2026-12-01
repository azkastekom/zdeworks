"use client";

import { useState } from "react";
import { Wallet, Landmark, CreditCard } from "lucide-react";
import { PaymentLogo } from "./PaymentLogo";
import type { ChannelGroup } from "@/lib/payment-channels";

const ICONS = [Wallet, Landmark, CreditCard];

/** HP: tab per kelompok. Desktop: 3 kolom sekaligus. */
export function PaymentTabs({ groups }: { groups: ChannelGroup[] }) {
  const [tab, setTab] = useState(groups[0]?.id);
  return (
    <>
      <div role="tablist" aria-label="Kelompok metode pembayaran" className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-white p-1 shadow-soft md:hidden">
        {groups.map((g) => (
          <button
            key={g.id}
            role="tab"
            aria-selected={tab === g.id}
            aria-controls={`pay-${g.id}`}
            onClick={() => setTab(g.id)}
            className={`min-h-11 rounded-xl px-2 text-xs font-semibold transition-colors duration-150 ${tab === g.id ? "bg-navy-900 text-white shadow" : "text-ink-500"}`}
          >
            {g.short}
          </button>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        {groups.map((g, i) => {
          const Icon = ICONS[i] ?? Wallet;
          return (
            <div key={g.id} id={`pay-${g.id}`} role="tabpanel" className={`card p-4 sm:p-6 ${tab === g.id ? "" : "hidden md:block"}`}>
              <div className="mb-4 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-brand-50 text-navy-900"><Icon className="size-5" aria-hidden /></span>
                <h3 className="font-semibold">{g.title}</h3>
              </div>
              <ul className="grid grid-cols-3 gap-2.5 md:grid-cols-2">
                {g.channels.map((ch) => <li key={ch.code}><PaymentLogo ch={ch} /></li>)}
              </ul>
            </div>
          );
        })}
      </div>
    </>
  );
}
