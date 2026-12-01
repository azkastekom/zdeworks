import { back, guardAdmin } from "@/lib/admin-api";
import { site } from "@/lib/site";
import { createPasswordReset, getUserById, setUserDisabled } from "@/lib/users";

export const runtime = "nodejs";

/** Aksi admin pada akun pelanggan: _action = disable | enable | reset-link */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const u = getUserById((await params).id);
  if (!u) return back(req, "/admin/pelanggan", { error: "Akun tidak ditemukan." });
  const action = String((await req.formData()).get("_action") ?? "");
  if (action === "disable" || action === "enable") {
    setUserDisabled(u.id, action === "disable");
    return back(req, "/admin/pelanggan", { ok: `${u.email}: ${action === "disable" ? "dinonaktifkan" : "diaktifkan"}.` });
  }
  if (action === "reset-link") {
    const token = createPasswordReset(u.id, 24 * 60);
    return back(req, "/admin/pelanggan", { ok: `Tautan reset untuk ${u.email} (berlaku 24 jam, kirim via WhatsApp/email): ${site.baseUrl}/reset-password?token=${token}` });
  }
  return back(req, "/admin/pelanggan", { error: "Aksi tidak dikenal." });
}
