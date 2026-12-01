import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "../../guard";
import { getAdminService } from "@/lib/catalog";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { PageTitle } from "@/components/admin/ui";

type Props = { params: Promise<{ slug: string }> };

export default async function EditService({ params }: Props) {
  await requireAdmin();
  const s = getAdminService((await params).slug);
  if (!s) notFound();
  const { sortOrder: _o, builtin: _b, ...initial } = s;
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/layanan" className="text-sm text-brand-600">← Layanan & Harga</Link>
      <PageTitle
        title={`Ubah: ${s.name}`}
        action={s.isActive ? <a href={`/layanan/${s.slug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost py-2.5">Lihat di situs ↗</a> : undefined}
      />
      <ServiceForm isEdit initial={initial} />
    </div>
  );
}
