"use client";

import { useEffect, useRef, useState } from "react";
import { MousePointerClick, ClipboardList, CreditCard, Send } from "lucide-react";

const STEPS = [
  { icon: MousePointerClick, title: "Pilih Layanan", desc: "Pilih lini bisnis & paket yang dibutuhkan" },
  { icon: ClipboardList, title: "Isi Data Pemesan", desc: "Nama, email, dan nomor WhatsApp" },
  { icon: CreditCard, title: "Bayar", desc: "DANA, QRIS, e-wallet, VA bank, atau kartu" },
  { icon: Send, title: "Terima Hasil", desc: "Dikirim lewat email/WhatsApp" },
];

/** Garis alur tergambar per langkah saat bagian ini terlihat (HP: vertikal, desktop: mendatar). */
export function OrderSteps() {
  const ref = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setActive(STEPS.length - 1); return; }
    let timer: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      let i = 0;
      setActive(0);
      timer = setInterval(() => { i++; setActive(i); if (i >= STEPS.length - 1) clearInterval(timer); }, 420);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); if (timer) clearInterval(timer); };
  }, []);

  const pct = active <= 0 ? 0 : (active / (STEPS.length - 1)) * 100;

  return (
    <ol ref={ref} className="relative grid gap-5 md:grid-cols-4 md:gap-6">
      {/* rel garis */}
      <span className="absolute top-8 bottom-8 left-8 w-0.5 -translate-x-1/2 bg-brand-100 md:top-10 md:right-[12.5%] md:bottom-auto md:left-[12.5%] md:h-0.5 md:w-auto md:translate-x-0" aria-hidden />
      <span
        className="absolute top-8 left-8 w-0.5 -translate-x-1/2 bg-accent-500 transition-[height] duration-[420ms] ease-out md:hidden"
        style={{ height: `calc((100% - 4rem) * ${pct / 100})` }}
        aria-hidden
      />
      <span
        className="absolute top-10 left-[12.5%] hidden h-0.5 bg-accent-500 transition-[width] duration-[420ms] ease-out md:block"
        style={{ width: `calc(75% * ${pct / 100})` }}
        aria-hidden
      />
      {STEPS.map((s, i) => {
        const on = i <= active;
        return (
          <li key={s.title} className="relative flex items-center gap-4 text-left md:flex-col md:gap-0 md:text-center">
            <span className={`relative grid size-16 shrink-0 place-items-center rounded-full border-2 bg-white shadow-soft transition duration-300 md:size-20 ${on ? "scale-100 border-brand-600 text-brand-600" : "scale-90 border-slate-200 text-slate-300"}`}>
              <s.icon className="size-7 md:size-8" aria-hidden />
              <span className={`absolute -top-1 -right-1 grid size-7 place-items-center rounded-full text-xs font-bold text-white transition duration-300 ${on ? "bg-accent-500" : "bg-slate-300"}`}>{i + 1}</span>
            </span>
            <div className={`card flex-1 p-4 transition duration-300 md:mt-5 md:border-0 md:bg-transparent md:p-0 md:shadow-none ${on ? "opacity-100" : "opacity-50"}`}>
              <h3 className="font-bold">{s.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
