import { Mail, MessageCircle } from "lucide-react";
import { requireAdmin } from "../guard";
import { db } from "@/lib/db";
import { dateTime } from "@/lib/format";
import { normalizePhone } from "@/lib/orders";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Flash, PageTitle } from "@/components/admin/ui";

type Props = { searchParams: Promise<{ ok?: string; filter?: string }> };
interface Msg { id: number; name: string; email: string; phone: string | null; subject: string; message: string; is_read: number; created_at: string }

export default async function AdminMessages({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const unreadOnly = sp.filter === "baru";
  const msgs = db().prepare(`SELECT * FROM contact_messages ${unreadOnly ? "WHERE is_read = 0" : ""} ORDER BY id DESC LIMIT 200`).all() as Msg[];
  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle
        title="Pesan Masuk"
        sub="Pesan dari formulir Hubungi Kami"
        action={
          <div className="flex gap-2 text-sm">
            <a href="/admin/pesan" className={`rounded-full px-4 py-2 ${!unreadOnly ? "bg-navy-900 text-white" : "bg-white text-slate-600"}`}>Semua</a>
            <a href="/admin/pesan?filter=baru" className={`rounded-full px-4 py-2 ${unreadOnly ? "bg-navy-900 text-white" : "bg-white text-slate-600"}`}>Belum dibaca</a>
          </div>
        }
      />
      <Flash ok={sp.ok} />
      <ul className="space-y-3">
        {msgs.map((m) => (
          <li key={m.id} className={`card p-5 ${m.is_read ? "" : "border-l-4 border-l-accent-500"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-navy-900">{m.subject}{!m.is_read && <span className="ml-2 rounded-full bg-accent-100 px-2 py-0.5 text-xs text-accent-600">baru</span>}</p>
                <p className="text-xs text-slate-500">{m.name} · {dateTime(m.created_at)}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`} className="btn-ghost px-3 py-1.5 text-xs"><Mail className="size-3.5" aria-hidden /> Balas email</a>
                {m.phone && <a href={`https://wa.me/${normalizePhone(m.phone)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1.5 text-xs"><MessageCircle className="size-3.5" aria-hidden /> WhatsApp</a>}
              </div>
            </div>
            <p className="mt-3 text-sm whitespace-pre-line text-slate-700">{m.message}</p>
            <p className="mt-2 text-xs text-slate-400">{m.email}{m.phone ? ` · ${m.phone}` : ""}</p>
            <form method="post" action={`/api/admin/messages/${m.id}`} className="mt-3 flex gap-2">
              <button name="_action" value={m.is_read ? "unread" : "read"} className="btn-ghost px-3 py-1.5 text-xs">{m.is_read ? "Tandai belum dibaca" : "Tandai sudah dibaca"}</button>
              <ConfirmButton message="Hapus pesan ini?" className="btn border border-rose-200 bg-white px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50">Hapus</ConfirmButton>
            </form>
          </li>
        ))}
        {!msgs.length && <li className="card p-10 text-center text-sm text-slate-400">Tidak ada pesan.</li>}
      </ul>
    </div>
  );
}
