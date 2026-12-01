import type { Metadata, Viewport } from "next";
// Font disimpan di proyek (bukan diunduh dari Google saat build) agar build tidak gagal karena jaringan.
import "@fontsource-variable/inter";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";
import "@fontsource/poppins/800.css";
import "./globals.css";
import { site } from "@/lib/site";


export const metadata: Metadata = {
  metadataBase: new URL(site.baseUrl),
  title: { default: "ZDE — Zan Digital Ekonomi | Layanan Digital & Otomasi", template: "%s | ZDE Zan Digital Ekonomi" },
  description: site.description,
  icons: { icon: "/icon.png", apple: "/icon.png" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "ZDE — Zan Digital Ekonomi",
    title: "ZDE — Solusi Layanan Digital & Otomasi Terpadu",
    description: site.description,
    images: [{ url: "/images/og-icon.png", width: 512, height: 512 }],
  },
};

export const viewport: Viewport = { themeColor: "#0B2E6B", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
