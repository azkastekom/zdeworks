import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHero({ title, subtitle, crumbs = [] }: { title: string; subtitle?: string; crumbs?: { href?: string; label: string }[] }) {
  return (
    <section className="relative overflow-hidden bg-brand-50">
      <div className="pointer-events-none absolute -top-20 -right-20 size-96 rounded-full bg-brand-100 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute right-10 bottom-0 hidden h-40 w-96 sm:block rotate-[-12deg] rounded-[50%] border-t-[6px] border-accent-500/40" aria-hidden />
      <div className="container-x relative py-8 sm:py-16">
        <nav aria-label="Breadcrumb" className="no-scrollbar -mx-5 mb-3 overflow-x-auto px-5 sm:mx-0 sm:mb-4 sm:px-0">
          <ol className="flex items-center gap-1 text-xs whitespace-nowrap text-slate-500 sm:flex-wrap sm:text-sm">
            <li><Link href="/" className="hover:text-brand-600">Beranda</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                {c.href ? <Link href={c.href} className="hover:text-brand-600">{c.label}</Link> : <span aria-current="page" className="text-navy-900">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="max-w-3xl text-[1.75rem] leading-tight font-bold tracking-tight sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:mt-4 sm:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}
