import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function PageHero({ title, subtitle, crumbs = [] }: { title: string; subtitle?: string; crumbs?: { href?: string; label: string }[] }) {
  return (
    <section className="border-b border-ink-900/8 bg-brand-50">
      <div className="container-x py-8 sm:py-14">
        <nav aria-label="Breadcrumb" className="no-scrollbar -mx-5 mb-3 overflow-x-auto px-5 sm:mx-0 sm:mb-4 sm:px-0">
          <ol className="flex items-center gap-1 text-xs whitespace-nowrap text-ink-500 sm:flex-wrap sm:text-sm">
            <li><Link href="/" className="hover:text-navy-900">Beranda</Link></li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1">
                <ChevronRight className="size-3.5" aria-hidden />
                {c.href ? <Link href={c.href} className="hover:text-navy-900">{c.label}</Link> : <span aria-current="page" className="text-ink-900">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="max-w-3xl text-[1.75rem] leading-tight font-semibold sm:text-[2.5rem] sm:tracking-[-0.02em]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-sm text-ink-600 sm:mt-3 sm:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}
