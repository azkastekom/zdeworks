import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { AccountNav } from "@/components/account/AccountNav";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Akun Saya", robots: { index: false } };

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser("/akun");
  return (
    <section className="bg-brand-50/50 py-6 sm:py-10">
      <div className="container-x grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="hidden rounded-2xl bg-white p-4 shadow-soft lg:block">
            <p className="truncate font-semibold text-navy-900">{u.name}</p>
            <p className="truncate text-xs text-slate-500">{u.email}</p>
          </div>
          <AccountNav />
          <form method="post" action="/api/auth/logout" className="hidden lg:block">
            <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-4 text-sm font-medium text-slate-500 hover:bg-white hover:text-rose-600">
              <LogOut className="size-4" aria-hidden /> Keluar
            </button>
          </form>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
