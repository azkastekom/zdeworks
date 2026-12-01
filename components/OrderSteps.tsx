import { MousePointerClick, ClipboardList, CreditCard, Send } from "lucide-react";

const STEPS = [
  { icon: MousePointerClick, title: "Pilih layanan & paket", desc: "Harga paket tertera di setiap kartu layanan" },
  { icon: ClipboardList, title: "Masuk & isi data", desc: "Nama dan nomor WhatsApp terisi dari akun Anda" },
  { icon: CreditCard, title: "Bayar lewat DOKU", desc: "DANA, QRIS, e-wallet, VA bank, atau kartu" },
  { icon: Send, title: "Terima hasil", desc: "Lewat email, WhatsApp, atau langsung di dashboard akun" },
];

export function OrderSteps() {
  return (
    <ol className="grid gap-px overflow-hidden rounded-2xl border border-ink-900/8 bg-ink-900/8 md:grid-cols-4">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex gap-4 bg-white p-5 md:flex-col md:gap-6 md:p-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm text-accent-700">{String(i + 1).padStart(2, "0")}</span>
            <s.icon className="size-[18px] text-ink-500" strokeWidth={1.5} aria-hidden />
          </div>
          <div>
            <h3 className="text-base font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-ink-600">{s.desc}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
