"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Receipt, Wrench, UserRound } from "lucide-react";

const ITEMS = [
  { href: "/akun", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/akun/transaksi", label: "Transaksi", icon: Receipt },
  { href: "/akun/tools/vcf", label: "Tools", icon: Wrench },
  { href: "/akun/profil", label: "Profil", icon: UserRound },
];

export function AccountNav() {
  const path = usePathname();
  const active = (href: string, exact?: boolean) => (exact ? path === href : path.startsWith(href));
  return (
    <nav aria-label="Menu akun" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-2 lg:flex-col">
        {ITEMS.map((it) => (
          <li key={it.href}>
            <Link
              href={it.href}
              aria-current={active(it.href, it.exact) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-4 text-sm font-medium whitespace-nowrap transition ${active(it.href, it.exact) ? "bg-navy-900 text-white shadow" : "bg-white text-navy-900 hover:bg-brand-50"}`}
            >
              <it.icon className="size-4" aria-hidden /> {it.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
