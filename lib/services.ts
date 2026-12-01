export const SERVICE_ICONS = ["contact", "code", "file", "workflow", "settings", "user"] as const;
export type ServiceIcon = (typeof SERVICE_ICONS)[number];
export const SERVICE_TYPES = ["Web & API", "API", "Dokumen", "Otomasi", "Konsultasi", "Kustom"] as const;
export const SERVICE_CATEGORIES = ["konversi", "otomasi", "konsultasi"] as const;

export const SERVICE_TOOLS = ["vcf"] as const;
export type ServiceTool = (typeof SERVICE_TOOLS)[number];
export const TOOL_INFO: Record<ServiceTool, { name: string; unit: string; href: string }> = {
  vcf: { name: "Konverter TXT → VCF", unit: "kontak", href: "/akun/tools/vcf" },
};

export interface ServicePackage {
  id: string;
  name: string;
  price: number;
  detail: string;
  /** Kuota pemakaian tool di dashboard pelanggan (mis. jumlah kontak) — hanya bila layanan punya `tool`. */
  quota?: number;
}

export interface Service {
  slug: string;
  name: string;
  short: string;
  type: (typeof SERVICE_TYPES)[number];
  category: (typeof SERVICE_CATEGORIES)[number];
  icon: ServiceIcon;
  estimate: string;
  description: string;
  benefits: string[];
  input: string;
  output: string;
  limits: string[];
  packages: ServicePackage[];
  /** true = tidak bisa dibayar online, jalur konsultasi WhatsApp/form */
  contactOnly?: boolean;
  featured?: boolean;
  /** Label pita di kartu (mis. "Hasil instan"); bila diisi kartu ditonjolkan. */
  badge?: string;
  /** Tool di dashboard pelanggan yang terbuka setelah layanan ini dibayar. */
  tool?: ServiceTool;
}

/**
 * Katalog layanan BAWAAN — hanya dipakai untuk mengisi database pertama kali dan tombol
 * "Kembalikan ke bawaan". Setelah itu semua layanan & harga diatur dari /admin → Layanan & Harga
 * (lihat lib/catalog.ts). Harga final = harga yang dikirim ke DOKU (tanpa biaya tambahan).
 */
export const baseServices: Service[] = [
  {
    slug: "convert-txt-vcf",
    name: "Convert TXT (Data Kontak) ke VCF",
    short: "Ubah daftar nama dan nomor di file TXT menjadi file VCF siap impor ke HP dan email.",
    type: "Web & API",
    category: "konversi",
    icon: "contact",
    estimate: "Instan",
    featured: true,
    badge: "Hasil instan",
    tool: "vcf",
    description:
      "Konversi daftar kontak berformat teks (satu kontak per baris: Nama, Nomor) menjadi file vCard (.vcf) standar yang dapat diimpor ke Android, iPhone, Google Contacts, maupun Outlook. Nomor dinormalisasi ke format internasional +62 dan baris duplikat dibuang otomatis.",
    benefits: [
      "File .vcf (vCard 3.0) siap impor",
      "Normalisasi nomor ke format +62",
      "Pembersihan baris kosong & duplikat",
      "Laporan ringkas jumlah kontak valid/tidak valid",
    ],
    input: "File .txt / .csv (UTF-8), format: Nama, Nomor — satu kontak per baris",
    output: "File .vcf dikirim via email/WhatsApp dan tautan unduh 7 hari",
    limits: ["Maks. ukuran file 5 MB", "Jumlah kontak sesuai paket", "Data wajib milik/izin pengguna, dilarang untuk spam"],
    packages: [
      { id: "s", name: "Hingga 500 kontak", price: 10000, detail: "Cocok untuk kebutuhan pribadi/UMKM", quota: 500 },
      { id: "m", name: "Hingga 2.000 kontak", price: 20000, detail: "Untuk tim penjualan & komunitas", quota: 2000 },
      { id: "l", name: "Hingga 10.000 kontak", price: 45000, detail: "Untuk database pelanggan besar", quota: 10000 },
    ],
  },
  {
    slug: "api-txt-vcf",
    name: "API Convert TXT ke VCF",
    short: "Hubungkan konversi ke aplikasi atau sistem Anda: kirim data kontak lewat API, terima file VCF.",
    type: "API",
    category: "konversi",
    icon: "code",
    estimate: "Aktif setelah pembayaran",
    featured: true,
    description:
      "Akses REST API untuk mengonversi data kontak ke VCF langsung dari aplikasi Anda. API key dikirim ke email setelah pembayaran terverifikasi, lengkap dengan dokumentasi dan contoh kode.",
    benefits: [
      "API key pribadi + dokumentasi endpoint",
      "Respons JSON / file .vcf",
      "Kuota permintaan sesuai paket",
      "Dukungan teknis integrasi via email",
    ],
    input: "Permintaan HTTP POST (JSON atau teks) berisi daftar kontak",
    output: "File .vcf atau JSON vCard",
    limits: ["Rate limit 60 permintaan/menit", "Maks. 5.000 kontak per permintaan", "Kuota tidak dapat diakumulasi ke periode berikutnya"],
    packages: [
      { id: "starter", name: "Starter — 30 hari", price: 75000, detail: "10.000 permintaan / bulan" },
      { id: "business", name: "Business — 30 hari", price: 200000, detail: "50.000 permintaan / bulan" },
    ],
  },
  {
    slug: "konversi-dokumen",
    name: "Konversi & Pengolahan Dokumen Digital",
    short: "Konversi format file dan penyesuaian struktur dokumen secara otomatis dan presisi.",
    type: "Dokumen",
    category: "konversi",
    icon: "file",
    estimate: "Instan – maks. 1×24 jam",
    description:
      "Konversi dokumen antar format (PDF, Word, Excel, CSV, gambar) beserta penyesuaian struktur: penggabungan, pemisahan halaman, perapian tabel, dan ekstraksi data ke spreadsheet.",
    benefits: ["Konversi PDF ⇄ Word/Excel", "Ekstraksi tabel ke Excel/CSV", "Penggabungan & pemisahan dokumen", "Hasil dicek manual sebelum dikirim"],
    input: "PDF, DOCX, XLSX, CSV, JPG/PNG",
    output: "Format tujuan sesuai permintaan",
    limits: ["Maks. ukuran file 20 MB", "Jumlah halaman sesuai paket", "Dokumen hasil scan buram dapat ditolak"],
    packages: [
      { id: "10", name: "1–10 halaman", price: 15000, detail: "Selesai instan – 6 jam" },
      { id: "50", name: "11–50 halaman", price: 40000, detail: "Selesai maks. 12 jam" },
      { id: "100", name: "51–100 halaman", price: 70000, detail: "Selesai maks. 1×24 jam" },
    ],
  },
  {
    slug: "integrasi-otomasi-data",
    name: "Integrasi & Otomasi Data",
    short: "Pemrosesan data terstruktur, sinkronisasi formulir, dan otomasi alur kerja administrasi.",
    type: "Otomasi",
    category: "otomasi",
    icon: "workflow",
    estimate: "1–2 hari kerja",
    description:
      "Otomasi pekerjaan berulang: sinkronisasi Google Form/Sheets, pembersihan & penggabungan data, pembuatan laporan otomatis, hingga notifikasi email terjadwal.",
    benefits: ["Analisis kebutuhan singkat", "Skrip/alur otomasi siap pakai", "Panduan penggunaan", "Revisi minor 1×"],
    input: "Contoh data & deskripsi alur kerja",
    output: "Alur otomasi aktif + dokumentasi",
    limits: ["Ruang lingkup sesuai paket", "Akses ke sistem pihak ketiga disediakan pelanggan"],
    packages: [
      { id: "basic", name: "Basic — 1 alur sederhana", price: 50000, detail: "Contoh: Form → Sheets → email" },
      { id: "standard", name: "Standar — hingga 3 alur", price: 150000, detail: "Termasuk laporan otomatis" },
      { id: "pro", name: "Pro — hingga 6 alur", price: 350000, detail: "Termasuk integrasi API" },
    ],
  },
  {
    slug: "konsultasi-teknis",
    name: "Dukungan Sistem & Konsultasi Teknis",
    short: "Konfigurasi, pemeliharaan sistem digital, dan pendampingan teknis sesuai kebutuhan.",
    type: "Konsultasi",
    category: "konsultasi",
    icon: "settings",
    estimate: "Sesuai kesepakatan jadwal",
    description:
      "Sesi konsultasi daring bersama tim teknis ZDE untuk konfigurasi sistem, troubleshooting, pemilihan teknologi, atau pendampingan implementasi.",
    benefits: ["Sesi daring (Google Meet/Zoom)", "Ringkasan rekomendasi tertulis", "Penjadwalan fleksibel"],
    input: "Deskripsi masalah/kebutuhan",
    output: "Sesi konsultasi + catatan rekomendasi",
    limits: ["Jadwal dikonfirmasi maks. 1×24 jam setelah pembayaran", "Penjadwalan ulang maks. 1×"],
    packages: [
      { id: "1h", name: "Sesi 1 jam", price: 150000, detail: "Satu topik" },
      { id: "3h", name: "Paket 3 jam", price: 400000, detail: "Dapat dibagi beberapa sesi" },
    ],
  },
  {
    slug: "layanan-khusus",
    name: "Layanan Khusus Sesuai Kebutuhan",
    short: "Punya kebutuhan digital lain? Kami rancang solusinya bersama Anda.",
    type: "Kustom",
    category: "konsultasi",
    icon: "user",
    estimate: "Sesuai kesepakatan",
    contactOnly: true,
    description:
      "Untuk kebutuhan di luar katalog, tim kami akan berdiskusi terlebih dahulu, lalu mengirim penawaran dengan rincian ruang lingkup, waktu, dan harga pasti sebelum ada pembayaran.",
    benefits: ["Diskusi kebutuhan gratis", "Penawaran tertulis & harga pasti", "Tagihan resmi bila disetujui"],
    input: "Deskripsi kebutuhan",
    output: "Penawaran & solusi sesuai kesepakatan",
    limits: ["Tidak dibayar melalui checkout online"],
    packages: [],
  },
];

export const startingPrice = (s: Service) =>
  s.packages.length ? Math.min(...s.packages.map((p) => p.price)) : null;
