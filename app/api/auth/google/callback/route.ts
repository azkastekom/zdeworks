import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { googleEnabled, safeNext, setUserCookie } from "@/lib/auth";
import { site } from "@/lib/site";
import { upsertGoogleUser } from "@/lib/users";

export const runtime = "nodejs";

const fail = (req: Request, code: string) => NextResponse.redirect(new URL(`/masuk?error=${code}`, req.url), 303);

export async function GET(req: Request) {
  if (!googleEnabled()) return fail(req, "google_off");
  const params = new URL(req.url).searchParams;
  let saved: { state?: string; next?: string } = {};
  try { saved = JSON.parse((await cookies()).get("zde_oauth")?.value ?? "{}"); } catch { /* kosong */ }
  const code = params.get("code");
  if (!code || !saved.state || params.get("state") !== saved.state) return fail(req, "google");

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: `${site.baseUrl}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const tok = (await tokenRes.json()) as { access_token?: string };
    if (!tok.access_token) return fail(req, "google");
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tok.access_token}` },
      signal: AbortSignal.timeout(10_000),
    });
    const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string };
    if (!info.sub || !info.email || info.email_verified !== true) return fail(req, "google_email");
    const u = upsertGoogleUser({ sub: info.sub, email: info.email, name: info.name ?? "" });
    if (u.is_disabled) return fail(req, "disabled");
    const res = NextResponse.redirect(new URL(safeNext(saved.next), req.url), 303);
    res.cookies.set("zde_oauth", "", { path: "/api/auth/google", maxAge: 0 });
    return setUserCookie(res, u.id);
  } catch {
    return fail(req, "google");
  }
}
