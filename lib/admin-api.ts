import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySession } from "./security";

/** Cek sesi admin pada route API. Mengembalikan response redirect bila belum login. */
export async function guardAdmin(req: Request) {
  const jar = await cookies();
  if (verifySession(jar.get(ADMIN_COOKIE)?.value)) return null;
  return NextResponse.redirect(new URL("/admin", req.url), 303);
}

/** Redirect setelah aksi form dengan pesan singkat (?ok= / ?error=). */
export const back = (req: Request, path: string, msg: { ok?: string; error?: string }) => {
  const u = new URL(path, req.url);
  if (msg.ok) u.searchParams.set("ok", msg.ok);
  if (msg.error) u.searchParams.set("error", msg.error);
  return NextResponse.redirect(u, 303);
};
