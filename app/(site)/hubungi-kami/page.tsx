import type { Metadata } from "next";
import { Mail, MessageCircle, Clock, MapPin } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { formatWa, site, waLink, policy } from "@/lib/site";

export const metadata: Metadata = { title: "Hubungi Kami", description: "Hubungi customer service ZDE melalui WhatsApp, email, atau formulir." };

export default function ContactPage() {
  const items = [
    { icon: MessageCircle, label: "WhatsApp CS", value: formatWa(site.whatsapp), href: waLink("Halo ZDE") },
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
    { icon: Clock, label: "Jam operasional", value: site.hours },
    { icon: MapPin, label: "Alamat", value: site.address },
  ];
  return (
    <>
      <PageHero title="Hubungi Kami" subtitle={`Ada pertanyaan, kendala pesanan, atau kebutuhan khusus? Kami merespons maksimal ${policy.complaintResponseHours} jam pada jam operasional.`} crumbs={[{ label: "Hubungi Kami" }]} />
      <section className="py-10 sm:py-16">
        <div className="container-x grid gap-8 lg:grid-cols-[360px_1fr]">
          <ul className="space-y-4">
            {items.map((i) => {
              const inner = (
                <>
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white"><i.icon className="size-5" aria-hidden /></span>
                  <span><span className="block text-xs text-slate-500">{i.label}</span><span className="font-semibold text-navy-900">{i.value}</span></span>
                </>
              );
              return (
                <li key={i.label}>
                  {i.href ? (
                    <a href={i.href} target={i.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-lift">{inner}</a>
                  ) : <div className="group card flex items-center gap-4 p-5">{inner}</div>}
                </li>
              );
            })}
          </ul>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
