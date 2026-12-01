import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clearUserCookie } from "@/lib/auth";
import { USER_COOKIE, revokeSession } from "@/lib/users";

export const runtime = "nodejs";

export async function POST(req: Request) {
  revokeSession((await cookies()).get(USER_COOKIE)?.value);
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  clearUserCookie(res);
  return res;
}
