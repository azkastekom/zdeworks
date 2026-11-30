"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ArrowRight } from "lucide-react";
import { Logo } from "./Logo";
import { navLinks } from "@/lib/site";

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

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? "bg-white/85 shadow-[0_6px_30px_-15px_rgb(11_46_107/0.35)] backdrop-blur-xl" : "bg-white"}`}>
      <div className="container-x flex h-[72px] items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors hover:text-brand-600 ${isActive(l.href) ? "text-brand-600" : "text-navy-900"}`}
                >
                  {l.label}
                  <span className={`absolute inset-x-4 -bottom-0.5 h-0.5 origin-left rounded-full bg-accent-500 transition-transform ${isActive(l.href) ? "scale-x-100" : "scale-x-0"}`} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/layanan" className="btn-primary hidden sm:inline-flex">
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
        className={`overflow-hidden border-t border-slate-100 bg-white transition-[max-height] duration-300 lg:hidden ${open ? "max-h-[480px]" : "max-h-0 border-transparent"}`}
      >
        <ul className="container-x flex flex-col py-3">
          {navLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className={`block rounded-xl px-3 py-3 font-medium ${isActive(l.href) ? "bg-brand-50 text-brand-600" : "text-navy-900"}`}>
                {l.label}
              </Link>
            </li>
          ))}
          <li className="pt-2 pb-1">
            <Link href="/layanan" className="btn-primary w-full">Pesan Sekarang</Link>
          </li>
        </ul>
      </div>
      <div className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-brand-600 to-accent-500 transition-[width] duration-150" style={{ width: `${progress}%` }} aria-hidden />
    </header>
  );
}
