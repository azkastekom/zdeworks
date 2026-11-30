import { getSetting } from "./settings";

const env = (key: string, fallback = "") => process.env[key]?.trim() || fallback;

/** Urutan prioritas: Pengaturan di /admin → environment variable → nilai bawaan. */
const PLACEHOLDERS = new Set(["6280000000000"]);
const conf = (settingKey: Parameters<typeof getSetting>[0], envKey: string, fallback = "") => {
  const e = env(envKey);
  return getSetting(settingKey) || (e && !PLACEHOLDERS.has(e) ? e : fallback);
};

export const site = {
  brand: "ZDE",
  name: "Zan Digital Ekonomi",
  tagline: "Connect · Innovate · Grow",
  description:
    "Penyedia layanan digital & otomasi data di Semarang: konversi TXT ke VCF, pengolahan dokumen, integrasi data, dan konsultasi teknis. Harga jelas, pembayaran aman via DOKU.",
  get legalName() { return conf("legalName", "COMPANY_LEGAL_NAME", "Zan Digital Ekonomi"); },
  get address() { return conf("address", "COMPANY_ADDRESS", "Semarang, Jawa Tengah"); },
  get nib() { return conf("nib", "COMPANY_NIB"); },
  get email() { return conf("email", "COMPANY_EMAIL", "cs@zde.co.id"); },
  get whatsapp() { return conf("whatsapp", "COMPANY_WHATSAPP", "6285640877469"); },
  get hours() { return conf("hours", "COMPANY_HOURS", "Senin - Sabtu, 08.00 - 17.00 WIB"); },
  get baseUrl() { return env("APP_BASE_URL", "http://localhost:3000"); },
};

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatWa = (num: string) =>
  num.startsWith("62") ? `+62 ${num.slice(2, 5)}-${num.slice(5, 9)}-${num.slice(9)}` : num;

export { navLinks, legalLinks } from "./nav";

/** Kebijakan angka — ubah di satu tempat, dipakai di seluruh halaman legal. */
export const policy = {
  refundRequestDays: 7,
  refundProcessDays: 14,
  retentionDays: 7,
  downloadValidDays: 7,
  complaintResponseHours: 24,
};
