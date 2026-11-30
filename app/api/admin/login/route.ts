import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkAdminPassword, clientIp, createSession, rateLimit } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit(`admin-login:${clientIp(req)}`, 5, 15 * 60_000))
    return NextResponse.redirect(new URL("/admin?error=limit", req.url), 303);
  const form = await req.formData();
  if (!checkAdminPassword(String(form.get("password") ?? "")))
    return NextResponse.redirect(new URL("/admin?error=1", req.url), 303);
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(ADMIN_COOKIE, createSession(), {
    httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 8 * 3600,
  });
  return res;
}
