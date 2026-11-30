import { countPromo } from "@/lib/promos";
import { clientIp, rateLimit } from "@/lib/security";

export const runtime = "nodejs";

/** Dicatat saat promo benar-benar tampil di layar pengunjung. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (Number.isInteger(id) && id > 0 && rateLimit(`promo-view:${clientIp(req)}:${id}`, 20, 60 * 60_000)) countPromo(id, "views");
  return new Response(null, { status: 204 });
}
