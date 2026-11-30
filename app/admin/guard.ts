import { cookies } from "next/headers";
import { ADMIN_COOKIE, verifySession } from "@/lib/security";

export async function isAdmin() {
  const jar = await cookies();
  return verifySession(jar.get(ADMIN_COOKIE)?.value);
}
