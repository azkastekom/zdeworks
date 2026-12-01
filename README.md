# ZDE Works — Website Zan Digital Ekonomi

Website layanan digital ZDE (Next.js 15 + Tailwind CSS 4) lengkap dengan pemesanan, pembayaran **DOKU Checkout (Sandbox → Production)**, webhook terverifikasi, Cek Pesanan, halaman legal, dan dashboard admin. Disiapkan untuk review merchant DOKU/DANA.

## Fitur

- **Beranda interaktif**: globe orbit (canvas, bisa diseret), animasi scroll, filter Lini Bisnis, pratinjau gratis konversi TXT→VCF di browser, FAQ accordion, counter, dan tombol WhatsApp melayang.
- **Halaman wajib**: `/`, `/layanan`, `/layanan/[slug]`, `/pesan/[slug]`, `/bayar/[invoice]`, `/cek-pesanan`, `/tentang-kami`, `/hubungi-kami`, `/faq`, `/syarat-ketentuan`, `/kebijakan-privasi`, `/pengiriman-dan-pengembalian-dana`, `/admin`.
- **Alur pesan**: pilih paket (harga pasti) → data pemesan → ringkasan + centang S&K/Privasi → DOKU Checkout → halaman status (auto-refresh).
- **DOKU**: signature HMAC-SHA256 (`lib/doku.ts`), webhook `POST /api/doku/notify` dengan verifikasi signature, cek nominal, update idempoten, dan log mentah di `payment_logs`. Cadangan cek status lewat `POST /api/cron/check-pending`.
- **Admin** (`/admin`): login password, statistik, filter/cari order, detail + log pembayaran, ubah status (PROCESSING / DELIVERED / REFUNDED), dan pesan masuk dari form kontak.
- **Keamanan**: header keamanan (HSTS, X-Frame-Options, dll.), rate limit di form/lookup/login, honeypot anti-bot, kode order acak, tidak ada secret di frontend, data kontak tidak dicatat di log.

## Menjalankan lokal

```bash
cp .env.example .env      # isi seperlunya
npm install
npm run dev               # http://localhost:3000
```

Tanpa `DOKU_CLIENT_ID` di mode dev, **mode simulasi** aktif otomatis: tombol Sukses/Gagal/Expired muncul di halaman bayar agar alur bisa didemokan. Mode ini **mati otomatis** di production kecuali `PAYMENT_SIMULATION=true`.

```bash
npm test          # 19 unit test: signature, webhook T1–T6, lookup, VCF
npm run lint      # type-check
npm run build
```

## Deploy ke server sendiri (Docker)

```bash
cp .env.example .env   # isi DOKU_*, ADMIN_PASSWORD, SESSION_SECRET, CRON_SECRET, COMPANY_*, APP_BASE_URL
docker compose up -d --build
```

- App listen di `127.0.0.1:3000`; pasang reverse proxy HTTPS (Caddy/Nginx + Let's Encrypt) untuk domain Anda.
- Database SQLite di volume `zde-data` (`/app/data/zde.db`). Backup cukup salin file ini secara berkala.
- Daftarkan **Notification URL** di dashboard DOKU: `https://domainanda.com/api/doku/notify`.
- Cron tiap 5 menit (cadangan bila webhook terlambat + kedaluwarsakan order):
  ```
  */5 * * * * curl -fsS -X POST -H "Authorization: Bearer $CRON_SECRET" https://domainanda.com/api/cron/check-pending
  ```

Tanpa Docker: `npm ci && npm run build`, lalu jalankan `node .next/standalone/server.js` (salin `public/` dan `.next/static/` ke `.next/standalone/`), di bawah systemd/pm2.

## Konfigurasi konten

| Yang diubah | Lokasi |
|---|---|
| Layanan, paket & harga | `lib/services.ts` |
| Identitas usaha (nama legal, NIB, alamat, email, WA, jam) | env `COMPANY_*` |
| Channel bayar yang tampil (hanya yang aktif di DOKU) | env `PAYMENT_CHANNELS` |
| Angka kebijakan (refund, retensi, SLA) | `policy` di `lib/site.ts` |
| FAQ | `lib/faq.ts` |

## Wajib diisi sebelum submit ke DOKU/DANA

1. `COMPANY_LEGAL_NAME`, `COMPANY_NIB`, alamat lengkap, email domain resmi, nomor WA CS asli.
2. Konfirmasi harga paket di `lib/services.ts` (harga TXT→VCF & API saat ini adalah usulan).
3. Konfirmasi angka kebijakan refund/retensi di `lib/site.ts`.
4. `PAYMENT_CHANNELS` sesuai channel yang benar-benar aktif.
5. Ganti chip nama metode bayar dengan logo resmi bila diminta reviewer.
6. Jalankan uji sandbox T1–T8 dan simpan screenshot.

## Batasan yang diketahui

- Pengiriman hasil (email/WA otomatis) dan unggah file belum diotomasi; admin mengirim hasil manual lalu menandai `DELIVERED`. Pelanggan mengirim file input via email/WA dengan kode order.
- Rate limiter in-memory (cukup untuk satu instance).
- Endpoint & format DOKU mengikuti spesifikasi; cocokkan lagi dengan dokumentasi resmi DOKU saat memasukkan kredensial sandbox.

## Logo metode pembayaran

Logo di `public/payments/*.svg` diambil dari Wikimedia Commons (berkas logo resmi masing-masing penyedia), kecuali **ShopeePay** yang belum tersedia di sumber bebas sehingga sementara disusun dari ikon Shopee (simple-icons, CC0) + teks. Sebelum produksi, sebaiknya semua logo diganti dengan aset resmi dari brand kit DOKU / masing-masing penyedia. Logo hanya ditampilkan untuk channel yang aktif di `PAYMENT_CHANNELS`.

## Akun pelanggan (`/masuk`, `/daftar`, `/akun`)

- **Wajib login untuk memesan.** Tombol Pesan mengarahkan ke `/masuk` lalu kembali ke form pesan. Nama/email/WhatsApp terisi dari akun dan setiap pesanan terhubung ke akun.
- **Dashboard `/akun`:** ringkasan (total transaksi, belanja lunas, menunggu bayar, diproses), daftar transaksi + tombol bayar/detail, **Tools** (sisa kuota, pemakaian, riwayat), dan **Profil** (ubah data, ganti/buat password, keluar).
- **Tools berkuota:** layanan dengan pilihan *Tool di dashboard pelanggan* (Admin → Layanan & Harga) memberi kuota per paket setelah pesanan **lunas**. Saat ini: Konverter TXT → VCF (kuota = jumlah kontak; 500/2.000/10.000 sesuai paket). Konversi diproses di server dan memotong kuota secara atomik.
- **Masuk dengan Google**, **Cloudflare Turnstile**, dan **email lupa password (SMTP)** bersifat opsional — aktif otomatis bila env `GOOGLE_*`, `TURNSTILE_*`, `SMTP_*` diisi (lihat `.env.example`). Tanpa SMTP, admin bisa membuat tautan reset di **Admin → Pelanggan**.
- Keamanan: password di-hash scrypt; sesi = token acak di cookie httpOnly (30 hari) yang disimpan sebagai hash di DB dan bisa dicabut; rate limit login/daftar/reset; redirect `next` hanya ke path internal; OAuth Google memakai `state` anti-CSRF.
- Pesanan lama (sebelum fitur akun) tidak otomatis masuk ke akun mana pun, karena email pendaftaran belum diverifikasi.

## Panel admin (`/admin`)

Login pertama dengan `ADMIN_PASSWORD` (≥12 karakter, wajib bersama `SESSION_SECRET`). Setelah masuk, password bisa diganti di **Pengaturan → Ganti password admin** (disimpan sebagai hash scrypt di database dan menggantikan `ADMIN_PASSWORD`). Menu:

| Menu | Fungsi |
|---|---|
| Dashboard | Pendapatan, pesanan hari ini, yang perlu diproses, promo tayang, pesan baru |
| Pesanan | Cari/filter, detail + log pembayaran, ubah status, **ekspor CSV** |
| Promo & Event | **Panel event kanan bawah** (gaya Shopee) & **popup promo**: gambar, tautan, teks tombol, jadwal tayang (WIB), frekuensi (per sesi/hari/sekali/selalu), halaman (semua/beranda), prioritas, statistik dilihat/klik/CTR |
| Layanan & Harga | **Kelola semua layanan dari database**: tambah layanan baru, ubah nama/deskripsi/kategori/label/ikon/estimasi/pita sorotan/detail, atur paket & harga, urutkan (naik/turun), sembunyikan/tampilkan, hapus, kembalikan layanan bawaan ke isi aslinya. Pratinjau kartu langsung. Harga = yang ditagihkan lewat DOKU. Jumlah layanan di beranda ikut otomatis |
| Pelanggan | Daftar akun pelanggan, jumlah pesanan, total lunas, sisa kuota tool, buat **tautan reset password**, nonaktifkan/aktifkan akun |
| Pesan Masuk | Pesan form Hubungi Kami, tandai dibaca, balas email/WhatsApp, hapus |
| Pengaturan | Nama usaha, NIB, alamat, email, **WhatsApp CS**, jam operasional (menimpa env `COMPANY_*`) |

Katalog di `lib/services.ts` hanya dipakai untuk mengisi database pertama kali (perubahan harga dari versi lama ikut dimigrasikan otomatis). Data admin & gambar promo disimpan di folder data (`DATABASE_PATH`, default `./data/zde.db` + `./data/uploads/`). **Butuh server dengan penyimpanan permanen** (VPS/Docker dengan volume). Hosting serverless seperti Vercel tidak menyimpan file SQLite/unggahan secara permanen.

## Arah desain

Tampilan dirapikan mengikuti panduan [unslop](https://github.com/heydamir/unslop) oleh Damir Sokolovsky (CC BY 4.0) agar tidak terlihat seperti template buatan AI.

- **Produk:** jasa konversi data, dokumen, dan otomasi administrasi untuk perorangan & UMKM, dibayar online lewat DOKU.
- **Karakter:** tertib, lugas, sedikit hangat.
- **Dunia:** meja administrasi — daftar kontak, berkas, spreadsheet.
- **Momen:** pratinjau hasil nyata di hero (baris TXT berantakan → kontak VCF rapi) dan kartu harga.
- **Ciri khas:** angka, nama file, dan kode dalam huruf mono (JetBrains Mono).
- Aturan: netral "ink" + satu aksen oranye brand (teks navy di atasnya), Instrument Sans 400–600, label huruf kecil biasa, tanpa gradien/glow/blob, tanpa animasi melayang atau berulang, satu animasi masuk di hero.
