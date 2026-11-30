import { policy } from "./site";

export const faqs: { q: string; a: string }[] = [
  { q: "Berapa lama layanan selesai?", a: "Sesuai estimasi pada tiap layanan: konversi TXT ke VCF selesai instan, konversi dokumen maksimal 1×24 jam, dan otomasi data 1–2 hari kerja setelah pembayaran terverifikasi." },
  { q: "Metode pembayaran apa yang tersedia?", a: "Pembayaran diproses oleh payment gateway resmi DOKU: e-wallet & QRIS (DANA, GoPay, OVO, ShopeePay, LinkAja), Virtual Account bank, kartu kredit/debit, serta gerai ritel. Channel yang tampil di halaman bayar adalah channel yang aktif." },
  { q: "Apakah data saya aman?", a: "Ya. Kami mengutamakan keakuratan dan keamanan data setiap pengguna serta melindungi data pelanggan sesuai UU PDP: koneksi terenkripsi HTTPS, file dihapus otomatis setelah masa retensi, dan data pembayaran ditangani langsung oleh DOKU. Rincian ada di Kebijakan Privasi." },
  { q: "Bagaimana jika layanan gagal diproses?", a: "Jika kegagalan disebabkan oleh sistem kami, Anda berhak atas proses ulang gratis atau pengembalian dana penuh. Hubungi CS dengan menyertakan kode order." },
  { q: "Bagaimana cara cek status pesanan?", a: "Buka halaman Cek Pesanan, masukkan kode order (contoh: ZDE-20261130-XXXXXXXX) beserta email atau nomor WhatsApp yang dipakai saat memesan." },
  { q: "Apakah data saya disimpan? Berapa lama?", a: `Data pemesan disimpan untuk keperluan transaksi dan pembukuan. File input dan hasil layanan dihapus otomatis ${policy.retentionDays} hari setelah pesanan selesai. Kami tidak menyimpan data kartu, PIN, atau OTP — semua ditangani DOKU.` },
  { q: "Bagaimana cara mengajukan refund?", a: `Ajukan maksimal ${policy.refundRequestDays} hari setelah pembayaran melalui email atau WhatsApp CS dengan menyertakan kode order dan alasan. Dana dikembalikan maksimal ${policy.refundProcessDays} hari kerja setelah pengajuan disetujui.` },
  { q: "Apakah ada biaya tambahan di luar harga yang tertera?", a: "Tidak. Harga yang tertera adalah total yang Anda bayar. Ringkasan dan total selalu ditampilkan sebelum Anda diarahkan ke halaman pembayaran." },
  { q: "Bagaimana menghubungi layanan pelanggan?", a: `Melalui WhatsApp CS, email, atau formulir di halaman Hubungi Kami. Kami merespons maksimal ${policy.complaintResponseHours} jam pada jam operasional.` },
  { q: "Apakah data kontak yang saya unggah aman?", a: "Ya. File diproses di server kami melalui koneksi terenkripsi (HTTPS), tidak dibagikan ke pihak lain, dan dihapus otomatis setelah masa retensi. Data kontak hanya boleh milik Anda atau atas izin pemiliknya, dan dilarang dipakai untuk spam/penipuan." },
  { q: "Bisakah saya meminta invoice resmi?", a: "Bisa. Bukti pembayaran dikirim ke email setelah pembayaran berhasil. Untuk invoice atas nama perusahaan, hubungi CS dengan menyertakan kode order." },
];

/** FAQ yang tampil di beranda (sisanya di /faq). */
export const homeFaqs = faqs.slice(0, 5);
