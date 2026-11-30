import { back, guardAdmin } from "@/lib/admin-api";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  const id = Number((await params).id);
  const f = await req.formData();
  const action = f.get("_action");
  if (action === "read" || action === "unread") {
    db().prepare("UPDATE contact_messages SET is_read = ? WHERE id = ?").run(action === "read" ? 1 : 0, id);
    return back(req, "/admin/pesan", {});
  }
  db().prepare("DELETE FROM contact_messages WHERE id = ?").run(id);
  return back(req, "/admin/pesan", { ok: "Pesan dihapus." });
}
