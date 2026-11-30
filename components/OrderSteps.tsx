import { MousePointerClick, ClipboardList, CreditCard, Mail } from "lucide-react";
import { Reveal } from "./Reveal";

const STEPS = [
  { icon: MousePointerClick, title: "Pilih Layanan", desc: "Pilih lini bisnis & paket yang dibutuhkan" },
  { icon: ClipboardList, title: "Isi Data Pemesan", desc: "Nama, email, dan nomor WhatsApp" },
  { icon: CreditCard, title: "Bayar", desc: "DANA, QRIS, e-wallet, VA bank, atau kartu" },
  { icon: Mail, title: "Terima Hasil", desc: "Dikirim lewat email/WhatsApp" },
];

export function OrderSteps() {
  return (
    <ol className="relative grid gap-6 md:grid-cols-4 md:gap-6">
      <span className="absolute top-8 bottom-8 left-8 w-0.5 bg-[repeating-linear-gradient(180deg,var(--color-accent-500)_0_8px,transparent_8px_14px)] md:hidden" aria-hidden />
      <span className="absolute top-10 right-[12%] left-[12%] hidden h-0.5 bg-[repeating-linear-gradient(90deg,var(--color-accent-500)_0_10px,transparent_10px_18px)] md:block" aria-hidden />
      {STEPS.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 120} className="relative flex items-center gap-4 text-left md:flex-col md:gap-0 md:text-center">
          <span className="relative grid size-16 shrink-0 place-items-center rounded-full border-2 border-brand-600 bg-white text-brand-600 shadow-soft transition hover:scale-105 md:size-20">
            <s.icon className="size-7 md:size-8" aria-hidden />
            <span className="absolute -top-1 -right-1 grid size-7 place-items-center rounded-full bg-accent-500 text-xs font-bold text-white">{i + 1}</span>
          </span>
          <div className="card flex-1 p-4 md:mt-5 md:border-0 md:bg-transparent md:p-0 md:shadow-none">
            <h3 className="font-bold">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
