import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { resetUserFromToken } from "@/lib/users";

export const metadata: Metadata = { title: "Atur Ulang Password", robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string }> };

export default async function ResetPage({ searchParams }: Props) {
  const token = ((await searchParams).token ?? "").slice(0, 100);
  const u = token ? resetUserFromToken(token) : null;
  return (
    <AuthShell title="Password" accent="baru" sub={u ? `Untuk akun ${u.email}` : undefined}>
      {u ? (
        <AuthForm mode="reset" token={token} />
      ) : (
        <div className="space-y-4 text-center">
          <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">Tautan tidak valid atau sudah kedaluwarsa.</p>
          <Link href="/lupa-password" className="btn-ghost w-full">Minta tautan baru</Link>
        </div>
      )}
    </AuthShell>
  );
}
