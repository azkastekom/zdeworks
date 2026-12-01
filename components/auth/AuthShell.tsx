import { Logo } from "@/components/Logo";

/** Kartu halaman masuk/daftar di tengah layar. */
export function AuthShell({ title, accent, sub, children }: { title: string; accent: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="bg-gradient-to-b from-brand-50/70 to-white py-10 sm:py-16">
      <div className="container-x">
        <div className="card mx-auto w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex justify-center"><Logo /></div>
          <h1 className="text-center text-2xl font-bold">{title} <span className="text-brand-600 italic">{accent}</span></h1>
          {sub && <p className="mt-2 text-center text-sm text-slate-500">{sub}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
