import { requireAdmin } from "../guard";
import { getAllServices } from "@/lib/catalog";
import { rupiah } from "@/lib/format";
import { PackageEditor } from "@/components/admin/PackageEditor";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

export default async function AdminServices({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const list = getAllServices();
  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle title="Layanan & Harga" sub="Ubah harga paket dan tampilkan/sembunyikan layanan. Harga di sini = harga yang ditagihkan lewat DOKU." />
      <Flash ok={sp.ok} error={sp.error} />
      <ul className="space-y-5">
        {list.map((s) => (
          <li key={s.slug} id={s.slug} className="card scroll-mt-6 p-5">
            <form method="post" action={`/api/admin/services/${s.slug}`} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold">{s.name}</h2>
                  <p className="text-xs text-slate-500">
                    {s.contactOnly ? "Tanpa pembayaran online" : `Mulai ${rupiah(Math.min(...s.packages.map((p) => p.price)))} · ${s.packages.length} paket`}
                    {s.customized && <span className="ml-2 rounded-full bg-accent-100 px-2 py-0.5 font-semibold text-accent-600">diubah dari bawaan</span>}
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input type="checkbox" name="is_active" defaultChecked={s.isActive} className="size-5 accent-brand-600" /> Tampil di situs
                </label>
              </div>
              {!s.contactOnly && <PackageEditor initial={s.packages} />}
              <div className="flex flex-wrap gap-2">
                <button className="btn-secondary py-2.5">Simpan</button>
                {s.customized && (
                  <button name="_action" value="reset" formNoValidate className="btn-ghost py-2.5">Kembalikan ke bawaan</button>
                )}
              </div>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}
