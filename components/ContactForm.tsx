"use client";

import { useState } from "react";
import { Loader2, Send, CircleCheck } from "lucide-react";

export function ContactForm() {
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("loading"); setError(null);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => null);
    if (!r.ok) { setError(j?.error?.message ?? "Gagal mengirim pesan"); setState("idle"); return; }
    setState("done");
  }

  if (state === "done")
    return (
      <div className="card grid place-items-center p-10 text-center">
        <CircleCheck className="size-14 text-emerald-500" aria-hidden />
        <h2 className="mt-4 text-xl font-bold">Pesan terkirim</h2>
        <p className="mt-2 text-slate-600">Terima kasih! Tim kami akan membalas melalui email dalam 1×24 jam kerja.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="c-name" className="label">Nama</label><input id="c-name" name="name" required minLength={2} className="input" autoComplete="name" /></div>
        <div><label htmlFor="c-email" className="label">Email</label><input id="c-email" name="email" type="email" required className="input" autoComplete="email" /></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="c-phone" className="label">WhatsApp <span className="font-normal text-slate-400">(opsional)</span></label><input id="c-phone" name="phone" type="tel" className="input" autoComplete="tel" /></div>
        <div>
          <label htmlFor="c-subject" className="label">Topik</label>
          <select id="c-subject" name="subject" className="input" defaultValue="Pertanyaan layanan">
            <option>Pertanyaan layanan</option><option>Layanan khusus / penawaran</option><option>Kendala pesanan</option><option>Pengajuan refund</option><option>Kerja sama</option>
          </select>
        </div>
      </div>
      <div><label htmlFor="c-msg" className="label">Pesan</label><textarea id="c-msg" name="message" required minLength={10} rows={5} className="input" placeholder="Sertakan kode order bila terkait pesanan" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      <button className="btn-primary" disabled={state === "loading"}>
        {state === "loading" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} Kirim Pesan
      </button>
    </form>
  );
}
