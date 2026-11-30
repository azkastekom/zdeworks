import { NextResponse } from "next/server";
import { handleDokuNotification } from "@/lib/notify";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const raw = await req.text();
  const path = process.env.DOKU_NOTIFY_PATH || new URL(req.url).pathname;
  const r = handleDokuNotification(raw, req.headers, path);
  return NextResponse.json(r.body, { status: r.status });
}
