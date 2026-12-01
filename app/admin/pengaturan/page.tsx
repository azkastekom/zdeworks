import { requireAdmin } from "../guard";
import { site, formatWa, waLink } from "@/lib/site";
import { getAllSettings } from "@/lib/settings";
import { dokuConfigured, simulationEnabled } from "@/lib/doku";
import { activeChannelGroups } from "@/lib/payment-channels";
import { MIN_ADMIN_PASSWORD, adminPasswordSource } from "@/lib/security";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

const FIELDS = [
  { key: "legalName", label: "Nama usaha (sesuai NIB)", ph: "Zan Digital Ekonomi" },
  { key: "nib", label: "NIB / badan usaha", ph: "Kosongkan bila belum ada" },
  { key: "address", label: "Alamat lengkap", ph: "Jl. …, Semarang, Jawa Tengah" },
  { key: "email", label: "Email CS", ph: "cs@zde.co.id" },
  { key: "whatsapp", label: "Nomor WhatsApp CS", ph: "085640877469" },
  { key: "hours", label: "Jam operasional", ph: "Senin - Sabtu, 08.00 - 17.00 WIB" },
] as const;

export default async function AdminSettings({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const saved = getAllSettings();
  const current: Record<string, string> = {
    legalName: site.legalName, nib: site.nib, address: site.address, email: site.email, whatsapp: site.whatsapp, hours: site.hours,
  };
  const channels = activeChannelGroups().flatMap((g) => g.channels.map((c) => c.name));
  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Pengaturan" sub="Identitas usaha yang tampil di footer, halaman Tentang, kartu Legalitas, dan tombol WhatsApp" />
      <Flash ok={sp.ok} error={sp.error} />
      <form method="post" action="/api/admin/settings" className="card space-y-5 p-5 sm:p-6">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label htmlFor={f.key} className="label">{f.label}</label>
            <input id={f.key} name={f.key} defaultValue={saved[f.key] ?? current[f.key]} placeholder={f.ph} className="input" inputMode={f.key === "whatsapp" ? "tel" : undefined} />
            {f.key === "whatsapp" && (
              <p className="mt-1 text-xs text-slate-500">Tampil sebagai {formatWa(site.whatsapp)} · <a href={waLink("Tes dari admin ZDE")} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600">uji tautan WhatsApp</a></p>
            )}
          </div>
        ))}
        <p className="text-xs text-slate-400">Kolom yang dikosongkan akan memakai nilai dari environment variable (COMPANY_*) atau nilai bawaan.</p>
        <button className="btn-primary">Simpan pengaturan</button>
      </form>

      <section className="card mt-6 p-5 sm:p-6">
        <h2 className="font-semibold">Sistem (diatur lewat environment server)</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-[200px_1fr]">
          <dt className="text-slate-500">Payment gateway</dt>
          <dd>{dokuConfigured() ? `DOKU ${process.env.DOKU_ENV || "sandbox"} — terhubung` : simulationEnabled() ? "Mode simulasi (DOKU belum diisi)" : "DOKU belum dikonfigurasi"}</dd>
          <dt className="text-slate-500">Metode bayar tampil</dt>
          <dd>{channels.join(", ")}</dd>
          <dt className="text-slate-500">URL situs</dt>
          <dd>{site.baseUrl}</dd>
          <dt className="text-slate-500">Password admin</dt>
          <dd>{adminPasswordSource() === "admin" ? "Sudah diganti dari menu ini" : <>Dari <code className="rounded bg-slate-100 px-1">ADMIN_PASSWORD</code> di server</>}</dd>
        </dl>
      </section>

      <section id="password" className="card mt-6 scroll-mt-6 p-5 sm:p-6">
        <h2 className="font-semibold">Ganti password admin</h2>
        <p className="mt-1 text-sm text-slate-500">Password baru disimpan terenkripsi (hash) di database dan menggantikan <code className="rounded bg-slate-100 px-1">ADMIN_PASSWORD</code>. Minimal {MIN_ADMIN_PASSWORD} karakter.</p>
        <form method="post" action="/api/admin/password" className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="pw-current" className="label">Password lama</label><input id="pw-current" name="current" type="password" required autoComplete="current-password" className="input" /></div>
          <div><label htmlFor="pw-next" className="label">Password baru</label><input id="pw-next" name="next" type="password" required minLength={MIN_ADMIN_PASSWORD} autoComplete="new-password" className="input" /></div>
          <div><label htmlFor="pw-confirm" className="label">Ulangi password baru</label><input id="pw-confirm" name="confirm" type="password" required minLength={MIN_ADMIN_PASSWORD} autoComplete="new-password" className="input" /></div>
          <div className="sm:col-span-3"><button className="btn-secondary">Ganti password</button></div>
        </form>
      </section>
    </div>
  );
}
