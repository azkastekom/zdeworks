import Link from "next/link";
import { Mail, MessageCircle, Clock, MapPin, ChevronDown, ShieldCheck } from "lucide-react";
import { Logo } from "./Logo";
import { PaymentStrip } from "./PaymentMethods";
import { formatWa, site, waLink } from "@/lib/site";
import { getServices } from "@/lib/catalog";

const HELP = [
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/faq", label: "FAQ" },
  { href: "/hubungi-kami", label: "Hubungi Kami" },
  { href: "/cek-pesanan", label: "Cek Pesanan" },
];
const POLICIES = [
  { href: "/syarat-ketentuan", label: "Syarat & Ketentuan" },
  { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  { href: "/pengiriman-dan-pengembalian-dana", label: "Pengiriman & Refund" },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-navy-900 text-white/80">
      <div className="pointer-events-none absolute -top-40 -right-40 size-[480px] rounded-full bg-brand-600/20 blur-3xl" aria-hidden />
      <div className="container-x relative grid py-10 md:grid-cols-2 md:gap-10 md:py-16 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
        <div className="mb-6 md:mb-0">
          <Logo variant="footer" />
          <p className="mt-5 text-sm">{site.legalName} — Connect · Innovate · Grow</p>
          <p className="mt-3 flex gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-accent-500" aria-hidden />{site.address}</p>
          {site.nib && <p className="mt-1 text-sm">NIB: {site.nib}</p>}
        </div>

        <FooterGroup top title="Layanan" links={getServices().map((x) => ({ href: `/layanan/${x.slug}`, label: x.name }))} />

        <div>
          <FooterGroup title="Bantuan" links={HELP} />
          <ul className="mt-4 flex flex-wrap gap-2 md:mt-5">
            {POLICIES.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="flex min-h-11 items-center rounded-full border border-white/20 px-4 text-sm text-white transition duration-200 hover:border-accent-500 hover:text-accent-500">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 md:mt-0">
          <h2 className="mb-4 font-semibold text-white">Kontak</h2>
          <ul className="space-y-3 text-sm">
            <li><a className="flex gap-2 hover:text-accent-500" href={`mailto:${site.email}`}><Mail className="size-4 shrink-0 text-accent-500" aria-hidden />{site.email}</a></li>
            <li><a className="flex gap-2 hover:text-accent-500" href={waLink()} target="_blank" rel="noopener noreferrer"><MessageCircle className="size-4 shrink-0 text-accent-500" aria-hidden />WhatsApp CS: {formatWa(site.whatsapp)}</a></li>
            <li className="flex gap-2"><Clock className="size-4 shrink-0 text-accent-500" aria-hidden />{site.hours}</li>
          </ul>
          <h2 className="mt-7 mb-3 text-sm font-semibold text-white">Pembayaran diproses oleh DOKU</h2>
          <PaymentStrip compact />
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.legalName}. Hak cipta dilindungi undang-undang.</p>
          <p className="flex items-center gap-1.5"><ShieldCheck className="size-4 text-emerald-400" aria-hidden /> Data pelanggan dilindungi sesuai UU PDP.</p>
        </div>
      </div>
    </footer>
  );
}

/** HP: accordion (hemat tinggi). Desktop: daftar tautan biasa. */
function FooterGroup({ title, links, top = false }: { title: string; links: { href: string; label: string }[]; top?: boolean }) {
  const list = (cls: string) => (
    <ul className={cls}>
      {links.map((l) => (
        <li key={l.href}><Link className="block py-1.5 transition duration-200 hover:text-accent-500 md:py-0" href={l.href}>{l.label}</Link></li>
      ))}
    </ul>
  );
  return (
    <>
      <details className={`group border-b border-white/10 md:hidden ${top ? "border-t" : ""}`}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-white [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="size-5 transition duration-200 group-open:rotate-180" aria-hidden />
        </summary>
        {list("space-y-1 pb-4 text-sm")}
      </details>
      <nav aria-label={title} className="hidden md:block">
        <h2 className="mb-4 font-semibold text-white">{title}</h2>
        {list("space-y-2.5 text-sm")}
      </nav>
    </>
  );
}
