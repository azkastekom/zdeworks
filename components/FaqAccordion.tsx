"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

export function FaqAccordion({ items, defaultOpen = 0 }: { items: { q: string; a: string }[]; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();
  return (
    <ul className="space-y-3">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <li key={f.q} className={`rounded-2xl border bg-white transition ${isOpen ? "border-brand-600 shadow-soft" : "border-slate-100"}`}>
            <h3>
              <button
                type="button"
                id={`${base}-h${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy-900 sm:px-6 sm:py-5"
              >
                {f.q}
                <span className={`grid size-8 shrink-0 place-items-center rounded-full transition duration-[320ms] ${isOpen ? "rotate-45 bg-accent-500 text-white" : "bg-brand-50 text-brand-600"}`}><Plus className="size-4" aria-hidden /></span>
              </button>
            </h3>
            <div
              id={`${base}-p${i}`}
              role="region"
              aria-labelledby={`${base}-h${i}`}
              className={`grid transition-[grid-template-rows] duration-[320ms] ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6">{f.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
