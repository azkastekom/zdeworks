/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Plus, Gift } from "lucide-react";
import { requireAdmin } from "../guard";
import { listPromos, promoState, type PromoState } from "@/lib/promos";
import { dateTime } from "@/lib/format";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

const STATE_STYLE: Record<PromoState, string> = {
  aktif: "bg-emerald-100 text-emerald-700", terjadwal: "bg-sky-100 text-sky-700", berakhir: "bg-slate-200 text-slate-600", nonaktif: "bg-slate-100 text-slate-500",
};

export default async function AdminPromos({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const promos = listPromos();
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle
        title="Promo & Event"
        sub="Atur panel event kanan bawah dan popup promo yang tampil di situs"
        action={<Link href="/admin/promo/baru" className="btn-primary py-2.5"><Plus className="size-4" aria-hidden /> Promo baru</Link>}
      />
      <Flash ok={sp.ok} error={sp.error} />
      {promos.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {promos.map((p) => {
            const st = promoState(p);
            const ctr = p.views ? ((p.clicks / p.views) * 100).toFixed(1) : "0.0";
            return (
              <li key={p.id} className="card flex gap-4 p-4">
                {p.image_path ? (
                  <img src={`/api/media/${p.image_path}`} alt="" className={`size-20 shrink-0 object-cover ${p.kind === "floating" ? "rounded-full" : "rounded-xl"}`} />
                ) : (
                  <span className={`grid size-20 shrink-0 place-items-center bg-gradient-to-br from-brand-600 to-navy-900 ${p.kind === "floating" ? "rounded-full" : "rounded-xl"}`}><Gift className="size-7 text-accent-500" aria-hidden /></span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATE_STYLE[st]}`}>{st}</span>
                    <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-600">{p.kind === "floating" ? "Panel kanan bawah" : "Popup"}</span>
                    {p.pages === "home" && <span className="text-xs text-slate-400">Beranda saja</span>}
                  </div>
                  <Link href={`/admin/promo/${p.id}`} className="mt-1 block truncate font-semibold text-navy-900 hover:text-brand-600">{p.title}</Link>
                  <p className="text-xs text-slate-500">
                    {p.starts_at || p.ends_at ? `${p.starts_at ? dateTime(p.starts_at) : "sekarang"} – ${p.ends_at ? dateTime(p.ends_at) : "tanpa batas"}` : "Tanpa jadwal"} · prioritas {p.priority}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{p.views} dilihat · {p.clicks} klik · CTR {ctr}%</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/admin/promo/${p.id}`} className="btn-ghost px-3 py-1.5 text-xs">Edit</Link>
                    <form method="post" action={`/api/admin/promos/${p.id}`}>
                      <input type="hidden" name="_action" value="toggle" />
                      <button className="btn-ghost px-3 py-1.5 text-xs">{p.is_active ? "Nonaktifkan" : "Aktifkan"}</button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="card p-10 text-center">
          <Gift className="mx-auto size-10 text-accent-500" aria-hidden />
          <p className="mt-3 font-semibold">Belum ada promo</p>
          <p className="text-sm text-slate-500">Buat panel event kanan bawah atau popup promo pertama Anda.</p>
          <Link href="/admin/promo/baru" className="btn-primary mt-5">Buat promo</Link>
        </div>
      )}
    </div>
  );
}
