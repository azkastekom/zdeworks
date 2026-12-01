import Link from "next/link";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { requireAdmin } from "../guard";
import { getAllServices } from "@/lib/catalog";
import { startingPrice } from "@/lib/services";
import { rupiah } from "@/lib/format";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

const iconBtn = "grid size-10 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900 disabled:opacity-30";

export default async function AdminServices({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const list = getAllServices();
  const shown = list.filter((s) => s.isActive).length;
  return (
    <div className="mx-auto max-w-5xl">
      <PageTitle
        title="Layanan & Harga"
        sub={`${list.length} layanan · ${shown} tampil di situs. Semua isi, paket, dan harga diatur di sini — harga = yang ditagihkan lewat DOKU.`}
        action={<Link href="/admin/layanan/baru" className="btn-primary py-2.5"><Plus className="size-4" aria-hidden /> Tambah layanan</Link>}
      />
      <Flash ok={sp.ok} error={sp.error} />
      {list.length === 0 && (
        <div className="card p-8 text-center text-sm text-slate-500">Belum ada layanan. Klik <b>Tambah layanan</b> untuk membuat yang pertama.</div>
      )}
      <ul className="space-y-3">
        {list.map((s, i) => {
          const price = startingPrice(s);
          const act = `/api/admin/services/${s.slug}`;
          return (
            <li key={s.slug} id={s.slug} className={`card scroll-mt-6 p-4 sm:p-5 ${s.isActive ? "" : "opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><ServiceIcon kind={s.icon} className="size-5" /></span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">
                    <Link href={`/admin/layanan/${s.slug}`} className="hover:text-brand-600">{s.name}</Link>
                    {!s.isActive && <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600">Disembunyikan</span>}
                    {s.badge && <span className="ml-2 rounded-full bg-accent-100 px-2 py-0.5 text-xs font-semibold text-accent-600">{s.badge}</span>}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {s.contactOnly ? "Tanpa pembayaran online" : `Mulai ${rupiah(price ?? 0)} · ${s.packages.length} paket`} · {s.estimate} · /layanan/{s.slug}
                  </p>
                  {!s.contactOnly && (
                    <p className="mt-1 text-xs text-slate-600">{s.packages.map((p) => `${p.name}: ${rupiah(p.price)}`).join(" · ")}</p>
                  )}
                </div>
                <form method="post" action={act} className="flex flex-wrap items-center gap-1">
                  <button name="_action" value="up" disabled={i === 0} aria-label="Naikkan urutan" title="Naikkan" className={iconBtn}><ArrowUp className="size-4" aria-hidden /></button>
                  <button name="_action" value="down" disabled={i === list.length - 1} aria-label="Turunkan urutan" title="Turunkan" className={iconBtn}><ArrowDown className="size-4" aria-hidden /></button>
                  <button name="_action" value="toggle" aria-label={s.isActive ? "Sembunyikan" : "Tampilkan"} title={s.isActive ? "Sembunyikan dari situs" : "Tampilkan di situs"} className={iconBtn}>
                    {s.isActive ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                  </button>
                  {s.builtin && (
                    <ConfirmButton message={`Kembalikan "${s.name}" ke isi & harga bawaan? Perubahan Anda akan hilang.`} className={iconBtn} name="_action" value="reset" title="Kembalikan ke bawaan">
                      <RotateCcw className="size-4" aria-hidden />
                    </ConfirmButton>
                  )}
                  <ConfirmButton message={`Hapus layanan "${s.name}"? Pesanan lama tetap tersimpan, tapi layanan hilang dari situs.`} className={`${iconBtn} text-rose-500 hover:bg-rose-50 hover:text-rose-600`} name="_action" value="delete" title="Hapus">
                    <Trash2 className="size-4" aria-hidden />
                  </ConfirmButton>
                  <Link href={`/admin/layanan/${s.slug}`} className="btn-secondary ml-1 py-2"><Pencil className="size-4" aria-hidden /> Ubah</Link>
                </form>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
