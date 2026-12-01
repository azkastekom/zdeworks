import { ArrowDown, FileText, Contact } from "lucide-react";

const ROWS = [
  { raw: "Budi Santoso, 081234567890", name: "Budi Santoso", tel: "+62 812-3456-7890" },
  { raw: "Siti Aminah; +62 812-9876-5432", name: "Siti Aminah", tel: "+62 812-9876-5432" },
  { raw: "Toko Maju Jaya 0857 1111 2222", name: "Toko Maju Jaya", tel: "+62 857-1111-2222" },
];

/** Pratinjau hasil layanan utama: baris TXT berantakan → kontak VCF rapi (data contoh). */
export function HeroPreview() {
  return (
    <figure className="overflow-hidden rounded-2xl border border-ink-900/8 bg-white shadow-lift" aria-label="Contoh konversi daftar kontak TXT menjadi VCF">
      <div className="flex items-center justify-between border-b border-ink-900/8 bg-brand-50 px-5 py-3 text-sm">
        <span className="flex items-center gap-2 text-ink-600"><FileText className="size-4" strokeWidth={1.5} aria-hidden /> <span className="font-mono">kontak-pelanggan.txt</span></span>
        <span className="font-mono text-xs text-ink-500">1.248 baris</span>
      </div>
      <ul className="space-y-1 px-5 py-4 font-mono text-[13px] leading-6 text-ink-600">
        {ROWS.map((r) => <li key={r.raw} className="truncate">{r.raw}</li>)}
        <li className="text-ink-500">Budi Santoso, 081234567890 <span className="text-accent-700">· duplikat</span></li>
      </ul>
      <div className="flex items-center gap-3 border-y border-ink-900/8 px-5 py-2.5 text-xs text-ink-500">
        <ArrowDown className="size-4" strokeWidth={1.5} aria-hidden />
        Nomor dirapikan ke +62, duplikat dibuang
      </div>
      <ul className="divide-y divide-ink-900/8">
        {ROWS.map((r) => (
          <li key={r.name} className="flex items-center gap-3 px-5 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-medium text-navy-900">
              {r.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-ink-900">{r.name}</span>
              <span className="block font-mono text-xs text-ink-500">{r.tel}</span>
            </span>
            <Contact className="size-4 text-ink-500" strokeWidth={1.5} aria-hidden />
          </li>
        ))}
      </ul>
      <figcaption className="flex items-center justify-between bg-navy-900 px-5 py-3 text-sm text-white">
        <span className="font-mono">kontak-pelanggan.vcf</span>
        <span className="text-white/70">siap impor ke HP</span>
      </figcaption>
    </figure>
  );
}
