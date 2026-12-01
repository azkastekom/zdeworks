import { ShieldCheck } from "lucide-react";
import { activeChannelGroups } from "@/lib/payment-channels";
import { PaymentTabs } from "./PaymentTabs";
import { PaymentLogo } from "./PaymentLogo";

export function DokuBadge() {
  return (
    <p className="mx-auto flex w-fit items-center gap-2 text-sm text-ink-600">
      <ShieldCheck className="size-4 shrink-0 text-ink-500" strokeWidth={1.5} aria-hidden />
      <span>Diproses oleh DOKU, payment gateway berizin Bank Indonesia</span>
    </p>
  );
}

export function PaymentMethods() {
  return <PaymentTabs groups={activeChannelGroups()} />;
}

/** Deretan logo kecil (footer, halaman pesan). */
export function PaymentStrip({ compact = false }: { compact?: boolean }) {
  const all = activeChannelGroups().flatMap((g) => g.channels);
  return (
    <ul className={`grid gap-1.5 ${compact ? "grid-cols-5 sm:grid-cols-6 lg:grid-cols-5" : "grid-cols-4 sm:grid-cols-6 lg:grid-cols-9"}`}>
      {all.map((ch) => <li key={ch.code}><PaymentLogo ch={ch} size="sm" /></li>)}
    </ul>
  );
}
