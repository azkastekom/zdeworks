import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { currentUser, googleEnabled, safeNext, turnstileEnabled, turnstileSiteKey } from "@/lib/auth";

export const metadata: Metadata = { title: "Daftar Akun", robots: { index: false } };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  if (await currentUser()) redirect(next);
  return (
    <AuthShell title="Buat" accent="akun gratis" sub="Satu akun untuk memesan, memantau transaksi, dan memakai semua tools ZDE.">
      <AuthForm mode="register" next={next} google={googleEnabled()} turnstileSiteKey={turnstileEnabled() ? turnstileSiteKey() : ""} />
    </AuthShell>
  );
}
