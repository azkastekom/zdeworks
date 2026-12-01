import { back, guardAdmin } from "@/lib/admin-api";
import { MIN_ADMIN_PASSWORD, checkAdminPassword, clientIp, rateLimit, setAdminPassword } from "@/lib/security";

export const runtime = "nodejs";

/** Ganti password admin dari /admin → Pengaturan (disimpan sebagai hash scrypt). */
export async function POST(req: Request) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const to = "/admin/pengaturan#password";
  if (!rateLimit(`admin-pw:${clientIp(req)}`, 5, 15 * 60_000)) return back(req, to, { error: "Terlalu banyak percobaan. Coba lagi 15 menit." });
  const f = await req.formData();
  const current = String(f.get("current") ?? "");
  const next = String(f.get("next") ?? "");
  const confirm = String(f.get("confirm") ?? "");
  if (!checkAdminPassword(current)) return back(req, to, { error: "Password lama salah." });
  if (next.length < MIN_ADMIN_PASSWORD) return back(req, to, { error: `Password baru minimal ${MIN_ADMIN_PASSWORD} karakter.` });
  if (next.length > 200) return back(req, to, { error: "Password baru terlalu panjang." });
  if (next !== confirm) return back(req, to, { error: "Konfirmasi password baru tidak sama." });
  if (next === current) return back(req, to, { error: "Password baru harus berbeda dari yang lama." });
  setAdminPassword(next);
  return back(req, to, { ok: "Password admin diganti. Gunakan password baru saat login berikutnya." });
}
