import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../guard";
import { getPromo, isoToWibInput, promoState } from "@/lib/promos";
import { PromoForm } from "@/components/admin/PromoForm";
import { Flash, PageTitle, Stat } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> };

export default async function EditPromo({ params, searchParams }: Props) {
  await requireAdmin();
  const p = getPromo(Number((await params).id));
  if (!p) notFound();
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/promo" className="text-sm text-brand-600">← Promo & Event</Link>
      <PageTitle
        title={p.title}
        sub={`Status: ${promoState(p)}`}
        action={
          <form method="post" action={`/api/admin/promos/${p.id}`}>
            <input type="hidden" name="_action" value="delete" />
            <ConfirmButton message="Hapus promo ini? Tindakan tidak bisa dibatalkan." className="btn border border-rose-200 bg-white py-2.5 text-rose-600 hover:bg-rose-50">Hapus promo</ConfirmButton>
          </form>
        }
      />
      <Flash ok={sp.ok} error={sp.error} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Dilihat" value={p.views} />
        <Stat label="Diklik" value={p.clicks} />
        <Stat label="CTR" value={`${p.views ? ((p.clicks / p.views) * 100).toFixed(1) : "0.0"}%`} />
      </div>
      <PromoForm
        action={`/api/admin/promos/${p.id}`}
        isEdit
        initial={{
          kind: p.kind, title: p.title, subtitle: p.subtitle ?? "", link_url: p.link_url ?? "", cta_label: p.cta_label ?? "",
          is_active: !!p.is_active, starts_at: isoToWibInput(p.starts_at), ends_at: isoToWibInput(p.ends_at),
          frequency: p.frequency, pages: p.pages, priority: p.priority, image: p.image_path ? `/api/media/${p.image_path}` : null,
        }}
      />
    </div>
  );
}
