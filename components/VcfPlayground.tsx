"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CircleCheck, CircleAlert, Copy } from "lucide-react";
import { parseContacts, toVcf } from "@/lib/vcf";

const SAMPLE = `Budi Santoso, 081234567890
Siti Aminah; +62 812-9876-5432
Andi Wijaya 0857 1111 2222
Budi Santoso, 081234567890
Toko Maju Jaya, 0247654321
baris tidak valid`;

const PREVIEW_LIMIT = 5;

/** Pratinjau konversi di browser — data tidak dikirim ke server. */
export function VcfPlayground() {
  const [text, setText] = useState(SAMPLE);
  const [copied, setCopied] = useState(false);
  const result = useMemo(() => parseContacts(text), [text]);
  const preview = useMemo(() => toVcf(result.contacts.slice(0, PREVIEW_LIMIT)), [result]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="card flex flex-col p-5">
        <label htmlFor="vcf-input" className="label">Tempel data kontak (TXT)</label>
        <textarea id="vcf-input" className="input min-h-56 flex-1 font-mono text-xs leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-xs">
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700"><p className="font-display text-xl font-bold">{result.contacts.length}</p>valid</div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-700"><p className="font-display text-xl font-bold">{result.duplicates}</p>duplikat dibuang</div>
          <div className="rounded-xl bg-rose-50 p-3 text-rose-700"><p className="font-display text-xl font-bold">{result.invalid.length}</p>tidak valid</div>
        </div>
      </div>
      <div className="card flex flex-col overflow-hidden">
        <div className="flex items-center justify-between bg-navy-900 px-5 py-3 text-xs text-white/80">
          <span className="flex items-center gap-2"><span className="size-2.5 rounded-full bg-rose-400" /><span className="size-2.5 rounded-full bg-amber-400" /><span className="size-2.5 rounded-full bg-emerald-400" /> <span className="ml-2 font-mono">kontak.vcf — pratinjau</span></span>
          <button type="button" className="flex items-center gap-1 hover:text-white" onClick={() => { navigator.clipboard?.writeText(preview); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
            <Copy className="size-3.5" aria-hidden /> {copied ? "Tersalin" : "Salin"}
          </button>
        </div>
        <pre className="max-h-72 flex-1 overflow-auto bg-navy-950 p-5 font-mono text-[11px] leading-relaxed text-brand-100" aria-live="polite">{preview || "// belum ada kontak valid"}</pre>
        <div className="space-y-3 p-5">
          <p className="flex items-start gap-2 text-xs text-slate-500">
            {result.contacts.length > PREVIEW_LIMIT ? <CircleAlert className="size-4 shrink-0 text-amber-500" /> : <CircleCheck className="size-4 shrink-0 text-emerald-500" />}
            Pratinjau menampilkan maks. {PREVIEW_LIMIT} kontak & diproses di browser Anda (tidak dikirim ke server). Pesan layanan untuk file .vcf lengkap.
          </p>
          <Link href="/pesan/convert-txt-vcf" className="btn-primary w-full">Pesan Konversi Lengkap <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </div>
    </div>
  );
}
