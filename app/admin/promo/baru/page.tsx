import Link from "next/link";
import { requireAdmin } from "../../guard";
import { PromoForm } from "@/components/admin/PromoForm";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function NewPromo({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/promo" className="text-sm text-brand-600">← Promo & Event</Link>
      <PageTitle title="Promo baru" />
      <Flash error={sp.error} />
      <PromoForm
        action="/api/admin/promos"
        isEdit={false}
        initial={{ kind: "floating", title: "", subtitle: "", link_url: "/layanan", cta_label: "Cek di sini", is_active: true, starts_at: "", ends_at: "", frequency: "session", pages: "all", priority: 0, image: null }}
      />
    </div>
  );
}
