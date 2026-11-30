# Rancangan UI/UX Mobile — ZDE

Target: layar 360–430 px (Android & iPhone), dipakai dengan satu tangan. Breakpoint: `< 640px` HP, `640–1023px` tablet, `≥ 1024px` desktop (tampilan desktop tidak berubah).

## 1. Temuan audit (sebelum)

| # | Masalah di HP | Dampak |
|---|---|---|
| 1 | Tombol WhatsApp melayang menutupi harga, angka statistik, dan tombol | Informasi penting tertutup |
| 2 | Tombol "Pesan Sekarang" tidak ada di header HP | Aksi utama hanya ada di hero/menu |
| 3 | Beranda ±11.400 px (≈13,5 layar) | Pengguna lelah scroll, CTA jauh |
| 4 | Tab filter layanan pecah 2 baris; 6 kartu layanan ditumpuk vertikal | Boros tinggi layar |
| 5 | Tabel harga lebar: kolom kosong, teks terpotong | Harga sulit dibaca |
| 6 | Form pesan: total & tombol Bayar baru terlihat setelah scroll melewati seluruh form | Konversi turun |
| 7 | Daftar isi halaman legal hilang di HP | Halaman panjang sulit dinavigasi |
| 8 | Ukuran font input 14 px → iPhone auto-zoom saat mengetik | Tampilan "loncat" |
| 9 | Breadcrumb membungkus beberapa baris, dekorasi menimpa judul | Header halaman sesak |

## 2. Prinsip

1. **Zona jempol** — aksi utama selalu di bawah layar.
2. **Satu aksi utama per layar** — oranye = aksi utama, biru = sekunder.
3. **Ringkas tanpa menghilangkan informasi** — carousel, accordion, kartu, bukan menyembunyikan konten.
4. **Target sentuh ≥ 44 px**, input 16 px, aman untuk notch/home-indicator (`safe-area-inset`).
5. **Konsisten dengan desktop** — warna, tipografi, komponen sama; hanya tata letak yang beradaptasi.

## 3. Pola navigasi

> Revisi 30 Nov 2026 — mengikuti desain landing page yang disetujui (MRKT-93): bottom tab bar diganti tombol WhatsApp melayang + CTA besar di hero.

```
┌──────────────────────────────┐
│ [logo ZDE]              [☰] │  header 60 px (sticky)
├──────────────────────────────┤
│   globe logo (melayang)      │
│   H1 · deskripsi             │
│ [   Pesan Sekarang   →     ] │  CTA utama oranye, 52 px, lebar penuh
│ [  Lihat Layanan & Harga   ] │
│                         (WA) │  tombol WhatsApp melayang + tooltip sekali
└──────────────────────────────┘
```

- **Menu ☰** dibuka layar penuh: lompat ke bagian beranda (Layanan, Tentang, Cara Pesan, Pembayaran, FAQ) + Cek Pesanan, tombol "Pesan Sekarang", dan tautan informasi/legal. Menu tertutup otomatis saat tautan dipilih.
- Di **Detail Layanan** dan **Form Pesan**, action bar bawah tetap dipakai; tombol WhatsApp naik di atasnya agar tidak menutupi tombol Bayar.
- **Metode pembayaran**: logo resmi 17 channel; di HP dikelompokkan dalam 3 tab (E-Wallet & QRIS / VA Bank / Kartu & Ritel), di desktop 3 kolom.

## 4. Layout per halaman

### 4.1 Beranda
```
Hero: badge lokasi → H1 (33 px) → deskripsi → [Lihat Lini Bisnis][Pesan Sekarang] (2 kolom)
      → poin kepercayaan → globe (maks 340 px)
Keunggulan: grid 2×2
Mitra Digital: gambar ringkas + 3 statistik
Lini Bisnis: chip filter geser horizontal → carousel kartu (84% lebar, terlihat kartu berikut)
             + indikator titik + "Lihat semua →"
Pratinjau TXT→VCF → Cara Pemesanan: timeline vertikal → Metode Bayar → FAQ → CTA (2 tombol)
Footer: Lini Bisnis & Tautan Penting dalam accordion
```

### 4.2 Lini Bisnis (`/layanan`)
- Chip filter geser + kolom cari.
- **Tabel harga → kartu per layanan**; setiap baris paket bisa langsung ditekan menuju form pesan dengan paket terpilih.

### 4.3 Detail Layanan, Form Pesan
```
┌──────────────────────────────┐
│ Total · 1–10 halaman         │
│ Rp 15.000          [🔒 Bayar]│  action bar menempel di bawah
└──────────────────────────────┘
```
- Detail Layanan: "Mulai dari Rp X  [Pesan Layanan →]".
- Form Pesan: total selalu terlihat dan ikut berubah saat paket diganti. Jika S&K belum dicentang, layar otomatis menggulir ke checkbox. Checkbox diperbesar (20 px).
- Pilihan paket berbentuk daftar kartu radio yang ringkas.

### 4.4 Halaman legal
- Header halaman ringkas, breadcrumb satu baris yang bisa digeser.
- **"Daftar isi" accordion** di atas artikel; setiap item melompat ke bagian dengan offset header.

## 5. Spesifikasi komponen

| Komponen | Ukuran / perilaku |
|---|---|
| Header | 60 px, logo 40 px, blur saat scroll |
| Bottom tab bar | 68 px + safe-area, ikon 20 px, label 11 px, aktif = pil biru muda |
| Tombol Pesan (tab tengah) | Lingkaran 56 px oranye, cincin putih, naik 28 px |
| Action bar | 84 px + safe-area; kiri label + nilai (18 px bold), kanan tombol oranye |
| Tombol | tinggi ≥ 44 px, radius penuh |
| Input | 16 px di HP (cegah zoom iOS), 14 px di desktop |
| Kartu | radius 16 px, padding 16 px (HP) / 24 px (desktop) |
| Jarak antar-section | 56 px (HP) / 80 px (desktop) |

## 6. Hasil

| Halaman (lebar 390 px) | Sebelum | Sesudah |
|---|---|---|
| Beranda | 11.437 px | 8.049 px (−30%) |
| Lini Bisnis | 6.119 px | 5.236 px |
| Detail layanan | 5.972 px | 5.262 px |
| Form pesan | 3.362 px | 2.697 px |
| Cek Pesanan | 2.261 px | 1.700 px |

Tidak ada scroll horizontal di semua halaman. Alur pesan → bayar → cek pesanan sudah diuji di viewport HP (390×844, layar sentuh).
