"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PackageSearch, MessageCircle, ShoppingBag } from "lucide-react";

/** Rute yang punya action bar sendiri (Bayar/Pesan) — tab bar disembunyikan agar tidak bertumpuk. */
const HIDDEN = [/^\/pesan\//, /^\/bayar\//, /^\/layanan\/[^/]+$/];

export function MobileTabBar({ waHref }: { waHref: string }) {
  const pathname = usePathname();
  if (HIDDEN.some((r) => r.test(pathname))) return null;

  const items = [
    { href: "/", label: "Beranda", icon: Home, active: pathname === "/" },
    { href: "/layanan", label: "Layanan", icon: LayoutGrid, active: pathname.startsWith("/layanan") },
    null,
    { href: "/cek-pesanan", label: "Cek Pesanan", icon: PackageSearch, active: pathname.startsWith("/cek-pesanan") },
    { href: waHref, label: "Bantuan", icon: MessageCircle, active: false, external: true },
  ];

  return (
    <>
      <div className="h-[calc(68px+env(safe-area-inset-bottom))] lg:hidden" aria-hidden />
      <nav
        aria-label="Navigasi bawah"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_-12px_rgb(11_46_107/0.25)] backdrop-blur-xl lg:hidden"
      >
        <ul className="mx-auto grid h-[68px] max-w-md grid-cols-5 items-end px-2 pb-2">
          {items.map((it, i) =>
            it === null ? (
              <li key="cta" className="flex justify-center">
                <Link
                  href="/layanan"
                  className="-mt-7 flex flex-col items-center gap-1 text-[11px] font-semibold text-accent-600"
                  aria-label="Pesan layanan sekarang"
                >
                  <span className="grid size-14 place-items-center rounded-full bg-accent-500 text-white shadow-[0_10px_24px_-8px_rgb(247_147_30/0.9)] ring-4 ring-white transition active:scale-95">
                    <ShoppingBag className="size-6" aria-hidden />
                  </span>
                  Pesan
                </Link>
              </li>
            ) : (
              <li key={i}>
                <Link
                  href={it.href}
                  target={it.external ? "_blank" : undefined}
                  rel={it.external ? "noopener noreferrer" : undefined}
                  aria-current={it.active ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-end gap-1 rounded-xl text-[11px] font-medium transition active:scale-95 ${it.active ? "text-brand-600" : "text-slate-500"}`}
                >
                  <span className={`grid h-7 w-12 place-items-center rounded-full transition ${it.active ? "bg-brand-100" : ""}`}>
                    <it.icon className="size-5" aria-hidden />
                  </span>
                  {it.label}
                </Link>
              </li>
            ),
          )}
        </ul>
      </nav>
    </>
  );
}
