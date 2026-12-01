import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { currentUser, googleEnabled, safeNext, turnstileEnabled, turnstileSiteKey } from "@/lib/auth";
import { AUTH_ERRORS } from "@/lib/auth-errors";

export const metadata: Metadata = { title: "Masuk", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string; error?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await currentUser()) redirect(next);
  return (
    <AuthShell title="Masuk ke" accent="akun" sub={next.startsWith("/pesan") ? "Masuk dulu untuk melanjutkan pesanan Anda." : "Lihat transaksi, status pesanan, dan pakai tools Anda."}>
      <AuthForm mode="login" next={next} google={googleEnabled()} turnstileSiteKey={turnstileEnabled() ? turnstileSiteKey() : ""} initialError={sp.error ? AUTH_ERRORS[sp.error] ?? "" : ""} />
    </AuthShell>
  );
}
