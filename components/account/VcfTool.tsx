"use client";

import { useMemo, useState } from "react";
import { Download, FileUp, Loader2 } from "lucide-react";
import { parseContacts } from "@/lib/vcf";

/** Konverter TXT→VCF berkuota (proses di server, memotong kuota sebanyak kontak valid). */
export function VcfTool({ remaining }: { remaining: number }) {
  const [text, setText] = useState("");
  const [filename, setFilename] = useState("");
  const [left, setLeft] = useState(remaining);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ url: string; name: string; valid: number; duplicates: number; invalid: number } | null>(null);
  const preview = useMemo(() => parseContacts(text), [text]);
  const need = preview.contacts.length;

  async function onFile(f: File | undefined) {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setError("File terlalu besar (maks. 5 MB).");
    setError("");
    setFilename(f.name);
    setText(await f.text());
  }

  async function convert() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/tools/vcf", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, filename }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message ?? "Gagal mengonversi.");
      const url = URL.createObjectURL(new Blob([data.vcf], { type: "text/vcard;charset=utf-8" }));
      const name = (filename.replace(/\.[^.]+$/, "") || "kontak") + ".vcf";
      setDone({ url, name, valid: data.valid, duplicates: data.duplicates, invalid: data.invalid });
      setLeft(data.balance.remaining);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengonversi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="btn-ghost cursor-pointer py-2.5 text-sm">
          <FileUp className="size-4" aria-hidden /> Pilih file .txt / .csv
          <input type="file" accept=".txt,.csv,text/plain,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>
        <p className="text-sm text-slate-500">Sisa kuota: <b className="text-navy-900">{left.toLocaleString("id-ID")}</b> kontak</p>
      </div>
      <div>
        <label htmlFor="vcf-text" className="label">Atau tempel data kontak (Nama, Nomor — satu per baris)</label>
        <textarea id="vcf-text" value={text} onChange={(e) => { setText(e.target.value); setDone(null); }} rows={10} spellCheck={false} className="input font-mono text-xs" placeholder={"Budi Santoso, 081234567890\nSiti Aminah; +62 812-9876-5432"} />
      </div>
      <div className="grid grid-cols-3 gap-3 text-center text-xs">
        <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><p className="font-display text-xl font-bold">{need}</p>kontak valid</div>
        <div className="rounded-xl bg-amber-50 p-3 text-amber-700"><p className="font-display text-xl font-bold">{preview.duplicates}</p>duplikat</div>
        <div className="rounded-xl bg-rose-50 p-3 text-rose-700"><p className="font-display text-xl font-bold">{preview.invalid.length}</p>tidak valid</div>
      </div>
      {need > left && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Kuota kurang {(need - left).toLocaleString("id-ID")} kontak. <a href="/pesan/convert-txt-vcf" className="font-semibold underline">Tambah kuota</a></p>}
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {done ? (
        <a href={done.url} download={done.name} className="btn-primary w-full py-3.5"><Download className="size-4" aria-hidden /> Unduh {done.name} ({done.valid} kontak)</a>
      ) : (
        <button type="button" onClick={convert} disabled={busy || !need || need > left} className="btn-primary w-full py-3.5">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Konversi {need ? `${need.toLocaleString("id-ID")} kontak` : ""} (memakai kuota)
        </button>
      )}
    </div>
  );
}
