import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { turnstileEnabled, turnstileSiteKey } from "@/lib/auth";
import { mailEnabled } from "@/lib/mailer";

export const metadata: Metadata = { title: "Lupa Password", robots: { index: false } };

export default function ForgotPage() {
  return (
    <AuthShell title="Lupa" accent="password?" sub="Masukkan email akun Anda. Kami kirim tautan untuk membuat password baru.">
      <AuthForm mode="forgot" mailEnabled={mailEnabled()} turnstileSiteKey={turnstileEnabled() ? turnstileSiteKey() : ""} />
    </AuthShell>
  );
}
