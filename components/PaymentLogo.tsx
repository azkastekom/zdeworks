/* eslint-disable @next/next/no-img-element */
import type { Channel } from "@/lib/payment-channels";

/** Logo resmi metode bayar dalam ubin putih. SVG statis — tidak perlu optimasi next/image. */
export function PaymentLogo({ ch, size = "md" }: { ch: Channel; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-10 px-1.5" : "h-14 px-2.5 sm:h-16";
  const img = size === "sm" ? "max-h-5" : "max-h-7 sm:max-h-8";
  return (
    <span title={ch.name} className={`grid min-w-0 ${box} place-items-center overflow-hidden rounded-xl border border-slate-100 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-brand-100 hover:shadow-soft`}>
      <img src={ch.logo} alt={ch.name} loading="lazy" decoding="async" className={`${img} h-auto w-auto max-w-[88%] object-contain`} />
    </span>
  );
}
