import { requireAdmin } from "../guard";
import { listUsers } from "@/lib/users";
import { toolBalances } from "@/lib/account";
import { dateTime, rupiah } from "@/lib/format";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ q?: string; ok?: string; error?: string }> };

export default async function AdminCustomers({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const users = listUsers(sp.q?.trim() || undefined, 200);
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle title="Pelanggan" sub="Akun pelanggan yang terdaftar. Pemesanan wajib login, jadi setiap pesanan baru terhubung ke akun." />
      <Flash ok={sp.ok} error={sp.error} />
      <form className="mb-4 flex gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Cari nama / email / nomor" className="input max-w-xs" />
        <button className="btn-ghost py-2.5">Cari</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-slate-50 text-left text-xs text-slate-500">
            <tr><th className="p-3">Pelanggan</th><th className="p-3">Login</th><th className="p-3">Pesanan</th><th className="p-3">Total lunas</th><th className="p-3">Kuota VCF</th><th className="p-3">Terakhir masuk</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.length === 0 && <tr><td colSpan={7} className="p-6 text-center text-slate-500">Belum ada pelanggan.</td></tr>}
            {users.map((u) => {
              const vcf = toolBalances(u.id).find((b) => b.tool === "vcf")!;
              return (
                <tr key={u.id} className={u.is_disabled ? "opacity-50" : ""}>
                  <td className="p-3"><p className="font-semibold text-navy-900">{u.name}</p><p className="text-xs text-slate-500">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p></td>
                  <td className="p-3 text-xs">{[u.password_hash && "Email", u.google_sub && "Google"].filter(Boolean).join(" + ")}</td>
                  <td className="p-3">{u.order_count}</td>
                  <td className="p-3">{rupiah(u.paid_total)}</td>
                  <td className="p-3 text-xs">{vcf.remaining.toLocaleString("id-ID")} / {vcf.granted.toLocaleString("id-ID")}</td>
                  <td className="p-3 text-xs">{dateTime(u.last_login_at)}</td>
                  <td className="p-3">
                    <form method="post" action={`/api/admin/users/${u.id}`} className="flex justify-end gap-2">
                      <button name="_action" value="reset-link" className="btn-ghost px-3 py-1.5 text-xs">Tautan reset</button>
                      <ConfirmButton message={u.is_disabled ? `Aktifkan lagi ${u.email}?` : `Nonaktifkan ${u.email}? Pelanggan tidak bisa masuk.`} name="_action" value={u.is_disabled ? "enable" : "disable"} className="btn border border-rose-200 bg-white px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50">
                        {u.is_disabled ? "Aktifkan" : "Nonaktifkan"}
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
