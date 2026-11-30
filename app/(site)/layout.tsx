// Render dinamis agar identitas usaha & channel bayar dibaca dari env saat runtime (bukan saat build).
export const dynamic = "force-dynamic";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { MobileTabBar } from "@/components/MobileTabBar";
import { waLink } from "@/lib/site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#konten" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg">
        Lewati ke konten
      </a>
      <Header />
      <main id="konten" className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFloat />
      <MobileTabBar waHref={waLink("Halo ZDE, saya butuh bantuan.")} />
    </>
  );
}
