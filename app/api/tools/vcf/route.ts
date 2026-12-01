import { NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { consumeTool, toolBalance } from "@/lib/account";
import { rateLimit } from "@/lib/security";
import { parseContacts, toVcf } from "@/lib/vcf";

export const runtime = "nodejs";

const MAX_CHARS = 2_000_000; // ±5 MB teks UTF-8

/** Konversi TXT→VCF untuk pelanggan; memotong kuota sebanyak kontak valid. */
export async function POST(req: Request) {
  const u = await currentUser();
  if (!u) return apiError(401, "unauthorized", "Sesi berakhir. Silakan masuk lagi.");
  if (!rateLimit(`tool-vcf:${u.id}`, 30, 60_000)) return apiError(429, "rate_limited", "Terlalu cepat. Tunggu sebentar lalu coba lagi.");
  const body = (await req.json().catch(() => null)) as { text?: unknown; filename?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text : "";
  if (!text.trim()) return apiError(400, "invalid_input", "Data kontak masih kosong.");
  if (text.length > MAX_CHARS) return apiError(413, "too_large", "File terlalu besar (maks. 5 MB).");
  const result = parseContacts(text);
  const n = result.contacts.length;
  if (!n) return apiError(400, "no_contacts", "Tidak ada kontak valid. Format: Nama, Nomor — satu kontak per baris.");
  const name = typeof body?.filename === "string" ? body.filename.replace(/[^\w.\- ]/g, "").slice(0, 60) : "";
  if (!consumeTool(u.id, "vcf", n, name || undefined)) {
    const bal = toolBalance(u.id, "vcf");
    return apiError(402, "quota_exceeded", `Kuota tidak cukup: perlu ${n} kontak, sisa ${bal.remaining}. Beli paket tambahan untuk melanjutkan.`);
  }
  return NextResponse.json({
    vcf: toVcf(result.contacts),
    valid: n,
    duplicates: result.duplicates,
    invalid: result.invalid.length,
    balance: toolBalance(u.id, "vcf"),
  });
}
