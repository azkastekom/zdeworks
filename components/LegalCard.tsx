import { ShieldCheck } from "lucide-react";
import { site } from "@/lib/site";

/** Kartu Legalitas & Identitas Usaha — hanya menampilkan data yang sudah diisi (tanpa placeholder). */
export function LegalCard() {
  const rows: [string, string][] = [
    ["Nama usaha", site.legalName],
    ["Bidang usaha", "Jasa layanan digital & pengolahan data"],
    ...(site.nib ? [["NIB", site.nib] as [string, string]] : []),
    ["Alamat", site.address],
    ["Jam operasional", site.hours],
    ["Email", site.email],
    ["Pembayaran", "Diproses oleh DOKU (payment gateway berizin Bank Indonesia)"],
  ];
  return (
    <div className="card p-5 sm:p-7">
      <h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5 text-emerald-500" aria-hidden /> Legalitas &amp; Identitas Usaha</h3>
      <dl className="mt-4 divide-y divide-ink-900/8 text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[110px_1fr] gap-3 py-3 sm:grid-cols-[140px_1fr]">
            <dt className="text-ink-500">{k}</dt>
            <dd className="font-medium text-navy-900">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
