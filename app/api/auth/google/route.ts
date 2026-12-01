import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { googleEnabled, safeNext } from "@/lib/auth";
import { site } from "@/lib/site";

export const runtime = "nodejs";

/** Mulai login Google (OAuth 2.0 authorization code + state anti-CSRF). */
export async function GET(req: Request) {
  if (!googleEnabled()) return NextResponse.redirect(new URL("/masuk?error=google_off", req.url), 303);
  const state = crypto.randomBytes(24).toString("base64url");
  const next = safeNext(new URL(req.url).searchParams.get("next"));
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: `${site.baseUrl}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  }).toString();
  const res = NextResponse.redirect(url, 303);
  res.cookies.set("zde_oauth", JSON.stringify({ state, next }), {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/api/auth/google", maxAge: 600,
  });
  return res;
}
