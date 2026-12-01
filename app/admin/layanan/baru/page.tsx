import Link from "next/link";
import { requireAdmin } from "../../guard";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { PageTitle } from "@/components/admin/ui";

export default async function NewService() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-6xl">
      <Link href="/admin/layanan" className="text-sm text-brand-600">← Layanan & Harga</Link>
      <PageTitle title="Tambah layanan" sub="Isi data layanan dan paket harganya. Pratinjau kartu di kanan." />
      <ServiceForm
        isEdit={false}
        initial={{
          slug: "", name: "", short: "", description: "", type: "Dokumen", category: "konversi", icon: "file", estimate: "",
          badge: "", input: "", output: "", benefits: [], limits: [], isActive: true,
          packages: [{ id: "basic", name: "Paket Basic", detail: "", price: 10000 }],
        }}
      />
    </div>
  );
}
