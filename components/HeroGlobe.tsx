"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ShieldCheck, Zap, Tag } from "lucide-react";

/**
 * Globe logo ZDE: melayang, cincin orbit berputar pelan, bisa diseret untuk dimiringkan.
 * Murni CSS + pointer events (tanpa library), menghormati prefers-reduced-motion lewat globals.css.
 */
export function HeroGlobe({ priceFrom }: { priceFrom: string }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (drag.current) {
      setTilt({ x: Math.max(-25, Math.min(25, (drag.current.y - e.clientY) * 0.25)), y: Math.max(-35, Math.min(35, (e.clientX - drag.current.x) * 0.3)) });
    } else if (e.pointerType === "mouse") {
      setTilt({ x: ((r.top + r.height / 2 - e.clientY) / r.height) * 12, y: ((e.clientX - r.left - r.width / 2) / r.width) * 16 });
    }
  };
  const reset = () => { drag.current = null; setTilt({ x: 0, y: 0 }); };

  return (
    <div
      className="relative mx-auto aspect-square w-full max-w-[340px] touch-pan-y select-none sm:max-w-[480px]"
      onPointerMove={onMove}
      onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={reset}
      onPointerLeave={reset}
      role="img"
      aria-label="Logo globe ZDE berputar dengan orbit"
    >
      {/* latar & cincin */}
      <div className="absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_50%_45%,#fff_0%,var(--color-brand-50)_55%,transparent_72%)]" aria-hidden />
      <div className="absolute inset-[6%] rounded-full border border-brand-100" aria-hidden />
      <div className="absolute inset-[16%] animate-[spin_40s_linear_infinite] rounded-full border-2 border-dashed border-brand-600/25" aria-hidden />
      {/* titik yang mengorbit */}
      <div className="absolute inset-[6%] animate-[spin_14s_linear_infinite]" aria-hidden>
        <span className="absolute top-[6%] left-1/2 size-4 -translate-x-1/2 rounded-full bg-accent-500 shadow-[0_0_0_6px_rgb(247_147_30/0.2)]" />
      </div>
      <div className="absolute inset-[16%] animate-[spin_22s_linear_infinite_reverse]" aria-hidden>
        <span className="absolute bottom-[2%] left-1/2 size-3 -translate-x-1/2 rounded-full bg-brand-600 shadow-[0_0_0_6px_rgb(30_95_216/0.18)]" />
      </div>

      {/* logo */}
      <div className="absolute inset-[18%] grid place-items-center [perspective:800px]">
        <div
          className="w-full animate-[float_5s_ease-in-out_infinite] transition-transform duration-200 ease-out"
          style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
        >
          <Image src="/images/zde-icon.png" alt="" width={400} height={309} priority className="pointer-events-none w-full drop-shadow-[0_24px_30px_rgb(11_46_107/0.35)]" />
        </div>
      </div>

      {/* chip kepercayaan */}
      <span className="absolute top-[8%] left-0 flex animate-[float_5s_ease-in-out_infinite] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-lift sm:text-sm">
        <ShieldCheck className="size-4 text-emerald-500" aria-hidden /> Aman · UU PDP
      </span>
      <span className="absolute right-0 bottom-[24%] flex animate-[float_5s_ease-in-out_infinite] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-lift [animation-delay:1.2s] sm:text-sm">
        <Zap className="size-4 text-accent-500" aria-hidden /> Konversi instan
      </span>
      <span className="absolute bottom-[10%] left-[4%] flex animate-[float_5s_ease-in-out_infinite] items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-lift [animation-delay:2.4s] sm:text-sm">
        <Tag className="size-4 text-brand-600" aria-hidden /> Mulai {priceFrom}
      </span>
    </div>
  );
}
