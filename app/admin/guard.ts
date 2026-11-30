import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySession } from "@/lib/security";

export async function isAdmin() {
  const jar = await cookies();
  return verifySession(jar.get(ADMIN_COOKIE)?.value);
}

/** Untuk halaman admin selain login: arahkan ke /admin bila belum masuk. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin");
}
