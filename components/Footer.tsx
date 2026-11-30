import Link from "next/link";
import { Mail, MessageCircle, Clock, MapPin } from "lucide-react";
import { Logo } from "./Logo";
import { PaymentStrip } from "./PaymentMethods";
import { formatWa, legalLinks, site, waLink } from "@/lib/site";
import { services } from "@/lib/services";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-900 text-white/80">
      <div className="pointer-events-none absolute -top-40 -right-40 size-[480px] rounded-full bg-brand-600/20 blur-3xl" aria-hidden />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Logo variant="footer" />
          <p className="mt-5 font-display text-lg font-semibold text-white">{site.legalName}</p>
          <p className="text-sm font-medium text-accent-500">Connect · Innovate · Grow</p>
          <p className="mt-3 flex gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />{site.address}</p>
          {site.nib && <p className="mt-1 text-sm">NIB: {site.nib}</p>}
        </div>
        <nav aria-label="Lini bisnis">
          <h2 className="mb-4 font-semibold text-white">Lini Bisnis</h2>
          <ul className="space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.slug}><Link className="transition hover:text-accent-500" href={`/layanan/${s.slug}`}>{s.name}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Tautan penting">
          <h2 className="mb-4 font-semibold text-white">Tautan Penting</h2>
          <ul className="space-y-2.5 text-sm">
            {legalLinks.map((l) => (
              <li key={l.href}><Link className="transition hover:text-accent-500" href={l.href}>{l.label}</Link></li>
            ))}
            <li><Link className="transition hover:text-accent-500" href="/cek-pesanan">Cek Pesanan</Link></li>
          </ul>
        </nav>
        <div>
          <h2 className="mb-4 font-semibold text-white">Kontak</h2>
          <ul className="space-y-3 text-sm">
            <li><a className="flex gap-2 hover:text-accent-500" href={`mailto:${site.email}`}><Mail className="size-4 shrink-0" aria-hidden />{site.email}</a></li>
            <li><a className="flex gap-2 hover:text-accent-500" href={waLink()} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4 shrink-0" aria-hidden />WhatsApp CS: {formatWa(site.whatsapp)}</a></li>
            <li className="flex gap-2"><Clock className="size-4 shrink-0" aria-hidden />{site.hours}</li>
          </ul>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span>Pembayaran diproses oleh DOKU:</span>
            <PaymentStrip />
          </div>
          <p className="text-xs">© {new Date().getFullYear()} {site.legalName}. Hak cipta dilindungi undang-undang.</p>
        </div>
      </div>
    </footer>
  );
}
