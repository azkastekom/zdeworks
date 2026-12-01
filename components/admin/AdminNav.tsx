"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LayoutDashboard, ShoppingBag, Users, Megaphone, Tags, Inbox, Settings, Menu, X, ExternalLink, LogOut } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/pesanan", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/pelanggan", label: "Pelanggan", icon: Users },
  { href: "/admin/promo", label: "Promo & Event", icon: Megaphone },
  { href: "/admin/layanan", label: "Layanan & Harga", icon: Tags },
  { href: "/admin/pesan", label: "Pesan Masuk", icon: Inbox, badgeKey: "unread" as const },
  { href: "/admin/pengaturan", label: "Pengaturan", icon: Settings },
];

export function AdminNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname.startsWith(href));

  const list = (
    <ul className="space-y-1">
      {ITEMS.map((it) => (
        <li key={it.href}>
          <Link
            href={it.href}
            onClick={() => setOpen(false)}
            aria-current={active(it.href, it.exact) ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${active(it.href, it.exact) ? "bg-white text-navy-900 shadow" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
          >
            <it.icon className="size-5" aria-hidden />
            <span className="flex-1">{it.label}</span>
            {it.badgeKey && unread > 0 && <span className="rounded-full bg-accent-500 px-2 py-0.5 text-xs font-semibold text-white">{unread}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );

  const footer = (
    <div className="space-y-1 border-t border-white/10 pt-3">
      <a href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-white/75 hover:bg-white/10 hover:text-white">
        <ExternalLink className="size-5" aria-hidden /> Lihat situs
      </a>
      <form method="post" action="/api/admin/logout">
        <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-white/75 hover:bg-white/10 hover:text-white">
          <LogOut className="size-5" aria-hidden /> Keluar
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-navy-900 px-4 text-white lg:hidden">
        <span className="font-display font-semibold">ZDE Admin</span>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu admin" aria-expanded={open} className="grid size-10 place-items-center rounded-lg hover:bg-white/10">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      {open && <div className="fixed inset-x-0 top-14 bottom-0 z-40 space-y-4 overflow-y-auto bg-navy-900 p-4 lg:hidden">{list}{footer}</div>}
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 bg-navy-900 p-4 lg:flex">
        <div className="rounded-2xl bg-white px-3 py-2"><img src="/images/zde-logo.png" alt="ZDE" className="h-10 w-auto" /></div>
        <nav aria-label="Menu admin" className="flex-1">{list}</nav>
        {footer}
      </aside>
    </>
  );
}
