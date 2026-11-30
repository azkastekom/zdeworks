import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";
import { site, policy, formatWa } from "@/lib/site";
import { getServices } from "@/lib/catalog";

export const metadata: Metadata = { title: "Pengiriman & Pengembalian Dana" };

const TOC = [
  ["pengiriman", "1. Pengiriman layanan digital"], ["estimasi", "2. Estimasi per layanan"], ["refund", "3. Kebijakan refund"],
  ["cara", "4. Cara mengajukan refund"], ["komplain", "5. Prosedur komplain & SLA"],
].map(([id, label]) => ({ id: id!, label: label! }));

export default function ShippingRefundPage() {
  return (
    <LegalLayout title="Pengiriman & Pengembalian Dana" updated="30 November 2026" toc={TOC}>
      <h2 id="pengiriman">1. Pengiriman layanan digital</h2>
      <p>Seluruh layanan ZDE berbentuk digital; tidak ada pengiriman barang fisik. Setelah pembayaran terverifikasi, hasil layanan dikirim ke email dan/atau WhatsApp yang Anda daftarkan, beserta tautan unduh yang berlaku {policy.downloadValidDays} hari. Status pesanan dapat dipantau di halaman Cek Pesanan.</p>
      <h2 id="estimasi">2. Estimasi waktu per layanan</h2>
      <ul>{getServices().map((s) => <li key={s.slug}><strong>{s.name}</strong>: {s.estimate}</li>)}</ul>
      <p>Estimasi dihitung sejak pembayaran terverifikasi dan file/informasi yang dibutuhkan lengkap diterima.</p>
      <h2 id="refund">3. Kebijakan refund</h2>
      <ul>
        <li>Layanan gagal diproses karena kesalahan sistem ZDE → <strong>refund penuh</strong> atau proses ulang gratis, sesuai pilihan Anda.</li>
        <li>Layanan tidak selesai melebihi 2× estimasi waktu tanpa pemberitahuan → refund penuh.</li>
        <li>Pembayaran ganda untuk pesanan yang sama → kelebihan bayar dikembalikan penuh.</li>
        <li>Layanan yang telah berhasil dikirim sesuai spesifikasi tidak dapat di-refund.</li>
        <li>Pesanan yang ditolak karena melanggar Syarat &amp; Ketentuan (mis. data untuk spam) tidak dapat di-refund.</li>
      </ul>
      <h2 id="cara">4. Cara mengajukan refund</h2>
      <ol>
        <li>Ajukan maksimal <strong>{policy.refundRequestDays} hari</strong> setelah pembayaran melalui email {site.email} atau WhatsApp CS {formatWa(site.whatsapp)}.</li>
        <li>Sertakan kode order, nama pemesan, dan alasan pengajuan.</li>
        <li>Kami meninjau dan memberi keputusan maksimal 3 hari kerja.</li>
        <li>Dana dikembalikan maksimal <strong>{policy.refundProcessDays} hari kerja</strong> setelah disetujui, ke metode pembayaran asal atau rekening atas nama pemesan sesuai ketentuan DOKU.</li>
      </ol>
      <h2 id="komplain">5. Prosedur komplain &amp; SLA</h2>
      <p>Komplain dapat disampaikan melalui email, WhatsApp, atau formulir Hubungi Kami. Kami merespons maksimal {policy.complaintResponseHours} jam pada jam operasional ({site.hours}) dan menyelesaikan maksimal 5 hari kerja.</p>
    </LegalLayout>
  );
}
