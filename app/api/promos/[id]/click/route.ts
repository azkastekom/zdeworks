import { NextResponse } from "next/server";
import { countPromo, getPromo, safeLink } from "@/lib/promos";
import { clientIp, rateLimit } from "@/lib/security";

export const runtime = "nodejs";

/** Hitung klik lalu arahkan ke tautan promo (hanya tautan yang lolos validasi). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? getPromo(id) : undefined;
  const target = safeLink(p?.link_url);
  if (!p || !target) return NextResponse.redirect(new URL("/", req.url), 302);
  if (rateLimit(`promo-click:${clientIp(req)}:${id}`, 30, 60 * 60_000)) countPromo(id, "clicks");
  return NextResponse.redirect(new URL(target, req.url), 302);
}
