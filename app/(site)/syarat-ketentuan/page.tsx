import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/LegalLayout";
import { site, policy } from "@/lib/site";

export const metadata: Metadata = { title: "Syarat & Ketentuan" };

const TOC = [
  ["definisi", "1. Definisi"], ["ruang-lingkup", "2. Ruang lingkup layanan"], ["pembayaran", "3. Pemesanan, harga & pembayaran"],
  ["pengiriman", "4. Pengiriman hasil"], ["kewajiban", "5. Kewajiban pelanggan"], ["tanggung-jawab", "6. Batasan tanggung jawab"],
  ["hki", "7. Hak kekayaan intelektual"], ["refund", "8. Refund & komplain"], ["penghentian", "9. Penghentian layanan"],
  ["hukum", "10. Hukum yang berlaku"], ["kontak", "11. Kontak"],
].map(([id, label]) => ({ id: id!, label: label! }));

export default function TermsPage() {
  return (
    <LegalLayout title="Syarat & Ketentuan" updated="30 November 2026" toc={TOC}>
      <p>Dengan memesan layanan di situs ini, Anda menyetujui Syarat &amp; Ketentuan berikut. Mohon dibaca dengan saksama.</p>
      <h2 id="definisi">1. Definisi</h2>
      <ul>
        <li><strong>ZDE</strong> adalah {site.legalName}, berkedudukan di {site.address}{site.nib ? `, NIB ${site.nib}` : ""}.</li>
        <li><strong>Pelanggan</strong> adalah orang perseorangan atau badan usaha yang memesan Layanan.</li>
        <li><strong>Layanan</strong> adalah jasa digital yang tercantum di halaman <Link href="/layanan">Lini Bisnis</Link>.</li>
      </ul>
      <h2 id="ruang-lingkup">2. Ruang lingkup layanan</h2>
      <p>ZDE menyediakan jasa digital berupa konversi data kontak (TXT ke VCF) melalui web dan API, konversi &amp; pengolahan dokumen, integrasi &amp; otomasi data, serta dukungan sistem dan konsultasi teknis. ZDE tidak menjual barang fisik. Rincian, batasan, dan estimasi waktu setiap layanan tercantum pada halaman detail layanan.</p>
      <h2 id="pembayaran">3. Pemesanan, harga, dan pembayaran</h2>
      <ol>
        <li>Harga ditampilkan dalam Rupiah (IDR) dan merupakan harga final tanpa biaya tambahan. Ringkasan pesanan dan total ditampilkan sebelum pembayaran.</li>
        <li>Pembayaran diproses oleh payment gateway resmi PT Nusa Satu Inti Artha (DOKU) melalui channel yang tersedia. ZDE tidak menyimpan data kartu, PIN, maupun OTP Pelanggan.</li>
        <li>Pesanan dianggap sah setelah pembayaran terverifikasi oleh sistem. Pesanan yang tidak dibayar hingga batas waktu otomatis kedaluwarsa.</li>
      </ol>
      <h2 id="pengiriman">4. Pengiriman hasil layanan digital</h2>
      <p>Hasil layanan dikirim secara digital melalui email dan/atau WhatsApp yang didaftarkan Pelanggan, sesuai estimasi waktu pada tiap layanan. Tautan unduh berlaku {policy.downloadValidDays} hari. Ketentuan lengkap ada di <Link href="/pengiriman-dan-pengembalian-dana">Kebijakan Pengiriman &amp; Pengembalian Dana</Link>.</p>
      <h2 id="kewajiban">5. Kewajiban pelanggan</h2>
      <ul>
        <li>Memberikan data yang benar dan lengkap saat memesan.</li>
        <li>Menjamin bahwa data/file yang diunggah adalah milik Pelanggan atau telah memperoleh izin dari pemiliknya, serta tidak melanggar hukum.</li>
        <li><strong>Dilarang</strong> menggunakan Layanan, khususnya konversi data kontak, untuk spam, penipuan, pemasaran tanpa persetujuan, atau tindakan lain yang melanggar UU ITE dan UU Pelindungan Data Pribadi. Pelanggan bertanggung jawab penuh atas legalitas data kontak yang diunggah.</li>
        <li>ZDE berhak menolak atau menghentikan pesanan yang terindikasi melanggar ketentuan ini.</li>
      </ul>
      <h2 id="tanggung-jawab">6. Batasan tanggung jawab</h2>
      <p>ZDE bertanggung jawab atas pelaksanaan Layanan sesuai spesifikasi. ZDE tidak bertanggung jawab atas kerugian akibat data masukan yang salah, penggunaan hasil di luar tujuan yang wajar, atau gangguan pada sistem pihak ketiga di luar kendali ZDE. Tanggung jawab ZDE paling banyak sebesar nilai pesanan terkait.</p>
      <h2 id="hki">7. Hak kekayaan intelektual</h2>
      <p>Data dan file milik Pelanggan tetap menjadi milik Pelanggan. Merek, logo, dan konten situs ZDE dilindungi undang-undang dan tidak boleh digunakan tanpa izin tertulis.</p>
      <h2 id="refund">8. Refund dan komplain</h2>
      <p>Pengajuan refund maksimal {policy.refundRequestDays} hari setelah pembayaran. Komplain direspons maksimal {policy.complaintResponseHours} jam pada jam operasional. Rincian kondisi refund ada di <Link href="/pengiriman-dan-pengembalian-dana">halaman kebijakan</Link>.</p>
      <h2 id="penghentian">9. Penghentian layanan</h2>
      <p>ZDE dapat menangguhkan akses (termasuk API key) apabila Pelanggan melanggar Syarat &amp; Ketentuan, tanpa kewajiban pengembalian dana atas pelanggaran tersebut.</p>
      <h2 id="hukum">10. Hukum yang berlaku</h2>
      <p>Syarat &amp; Ketentuan ini tunduk pada hukum Republik Indonesia. Sengketa diselesaikan secara musyawarah; apabila tidak tercapai, diselesaikan melalui Pengadilan Negeri Semarang.</p>
      <h2 id="kontak">11. Kontak</h2>
      <p>{site.legalName} · {site.address} · Email: <a href={`mailto:${site.email}`}>{site.email}</a> · {site.hours}</p>
    </LegalLayout>
  );
}
