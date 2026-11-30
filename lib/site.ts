const env = (key: string, fallback = "") => process.env[key]?.trim() || fallback;

export const site = {
  brand: "ZDE",
  name: "Zan Digital Ekonomi",
  tagline: "Connect · Innovate · Grow",
  description:
    "Penyedia layanan digital & otomasi data di Semarang: konversi TXT ke VCF, pengolahan dokumen, integrasi data, dan konsultasi teknis. Harga jelas, pembayaran aman via DOKU.",
  get legalName() { return env("COMPANY_LEGAL_NAME", "Zan Digital Ekonomi"); },
  get address() { return env("COMPANY_ADDRESS", "Semarang, Jawa Tengah"); },
  get nib() { return env("COMPANY_NIB"); },
  get email() { return env("COMPANY_EMAIL", "cs@zde.co.id"); },
  get whatsapp() { return env("COMPANY_WHATSAPP", "6280000000000"); },
  get hours() { return env("COMPANY_HOURS", "Senin - Sabtu, 08.00 - 17.00 WIB"); },
  get baseUrl() { return env("APP_BASE_URL", "http://localhost:3000"); },
};

export const waLink = (text?: string) =>
  `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const formatWa = (num: string) =>
  num.startsWith("62") ? `+62 ${num.slice(2, 5)}-${num.slice(5, 9)}-${num.slice(9)}` : num;

export const navLinks = [
  { href: "/#layanan", label: "Layanan" },
  { href: "/#tentang", label: "Tentang" },
  { href: "/#cara-pesan", label: "Cara Pesan" },
  { href: "/#pembayaran", label: "Pembayaran" },
  { href: "/#faq", label: "FAQ" },
  { href: "/cek-pesanan", label: "Cek Pesanan" },
];

export const legalLinks = [
  { href: "/tentang-kami", label: "Tentang Kami" },
  { href: "/syarat-ketentuan", label: "Syarat & Ketentuan" },
  { href: "/kebijakan-privasi", label: "Kebijakan Privasi" },
  { href: "/pengiriman-dan-pengembalian-dana", label: "Pengiriman & Pengembalian Dana" },
  { href: "/faq", label: "FAQ" },
  { href: "/hubungi-kami", label: "Hubungi Kami" },
];

/** Kebijakan angka — ubah di satu tempat, dipakai di seluruh halaman legal. */
export const policy = {
  refundRequestDays: 7,
  refundProcessDays: 14,
  retentionDays: 7,
  downloadValidDays: 7,
  complaintResponseHours: 24,
};
