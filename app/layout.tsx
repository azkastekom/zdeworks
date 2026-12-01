import type { Metadata, Viewport } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

// Instrument Sans: hangat tapi tertib untuk antarmuka & judul; JetBrains Mono untuk angka, harga, dan kode order.
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono-family", display: "swap" });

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
    <html lang="id" className={`${sans.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col">{children}</body>
    </html>
  );
}
