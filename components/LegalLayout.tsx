import { PageHero } from "./PageHero";

export function LegalLayout({ title, updated, toc, children }: { title: string; updated: string; toc: { id: string; label: string }[]; children: React.ReactNode }) {
  return (
    <>
      <PageHero title={title} subtitle={`Terakhir diperbarui: ${updated}`} crumbs={[{ label: title }]} />
      <section className="py-14">
        <div className="container-x grid gap-10 lg:grid-cols-[260px_1fr]">
          <nav aria-label="Daftar isi" className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl bg-brand-50 p-5">
              <p className="mb-3 text-sm font-semibold text-navy-900">Daftar isi</p>
              <ol className="space-y-2 text-sm">
                {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="text-slate-600 hover:text-brand-600">{t.label}</a></li>)}
              </ol>
            </div>
          </nav>
          <article className="prose-legal max-w-3xl [&_h2]:scroll-mt-24">{children}</article>
        </div>
      </section>
    </>
  );
}
