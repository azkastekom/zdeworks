"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowRight, ChevronRight, LayoutGrid, Info, ListChecks, CreditCard, PackageSearch, HelpCircle } from "lucide-react";
import { Logo } from "./Logo";
import { navLinks, legalLinks } from "@/lib/site";

const NAV_ICONS: Record<string, typeof LayoutGrid> = { "/#layanan": LayoutGrid, "/#tentang": Info, "/#cara-pesan": ListChecks, "/#pembayaran": CreditCard, "/#faq": HelpCircle, "/cek-pesanan": PackageSearch };

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? (window.scrollY / h) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // kunci scroll halaman saat menu mobile terbuka
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const isActive = (href: string) => !href.includes("#") && pathname.startsWith(href);

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled && !open ? "bg-white/85 shadow-[0_6px_30px_-15px_rgb(11_46_107/0.35)] backdrop-blur-xl" : "bg-white"}`}>
      <div className="container-x flex h-[60px] items-center justify-between gap-6 lg:h-[72px]">
        <Logo />
        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`relative rounded-full px-2.5 py-2 text-sm font-medium whitespace-nowrap xl:px-4 transition-colors hover:text-brand-600 ${isActive(l.href) ? "text-brand-600" : "text-navy-900"}`}
                >
                  {l.label}
                  <span className={`absolute inset-x-2.5 -bottom-0.5 xl:inset-x-4 h-0.5 origin-left rounded-full bg-accent-500 transition-transform ${isActive(l.href) ? "scale-x-100" : "scale-x-0"}`} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/layanan" className="btn-primary hidden whitespace-nowrap sm:inline-flex lg:px-5 xl:px-6">
            Pesan Sekarang <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-slate-200 text-navy-900 lg:hidden"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-[60px] bottom-0 z-50 overflow-y-auto bg-white lg:hidden"
      >
        <div className="container-x space-y-6 py-5 pb-[calc(96px+env(safe-area-inset-bottom))]">
          <ul className="space-y-1.5">
            {navLinks.map((l) => {
              const Icon = NAV_ICONS[l.href] ?? HelpCircle;
              return (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} className={`flex min-h-14 items-center gap-4 rounded-2xl px-4 font-semibold transition active:scale-[0.98] ${isActive(l.href) ? "bg-brand-50 text-brand-600" : "text-navy-900 active:bg-slate-50"}`}>
                    <span className={`grid size-10 place-items-center rounded-xl ${isActive(l.href) ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600"}`}><Icon className="size-5" aria-hidden /></span>
                    <span className="flex-1">{l.label}</span>
                    <ChevronRight className="size-5 text-slate-300" aria-hidden />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/layanan" onClick={() => setOpen(false)} className="btn-primary w-full py-4 text-base">Pesan Sekarang <ArrowRight className="size-5" aria-hidden /></Link>
          <div>
            <p className="mb-2 px-1 text-xs font-semibold tracking-wide text-slate-400 uppercase">Informasi</p>
            <ul className="grid grid-cols-2 gap-2">
              {legalLinks.filter((l) => !navLinks.some((n) => n.href === l.href)).map((l) => (
                <li key={l.href}><Link href={l.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-xl bg-slate-50 px-3 text-sm text-slate-600">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-brand-600 to-accent-500 transition-[width] duration-150" style={{ width: `${progress}%` }} aria-hidden />
    </header>
  );
}
