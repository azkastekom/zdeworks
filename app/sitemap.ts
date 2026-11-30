import type { MetadataRoute } from "next";
import { getServices } from "@/lib/catalog";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/layanan", "/tentang-kami", "/hubungi-kami", "/faq", "/cek-pesanan", "/syarat-ketentuan", "/kebijakan-privasi", "/pengiriman-dan-pengembalian-dana"];
  return [
    ...pages.map((p) => ({ url: site.baseUrl + p, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 })),
    ...getServices().map((s) => ({ url: `${site.baseUrl}/layanan/${s.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
