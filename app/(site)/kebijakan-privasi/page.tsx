import type { Metadata } from "next";
import { LegalLayout } from "@/components/LegalLayout";
import { site, policy } from "@/lib/site";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

const TOC = [
  ["data", "1. Data yang dikumpulkan"], ["tujuan", "2. Tujuan pemrosesan"], ["dasar", "3. Dasar pemrosesan"],
  ["pihak-ketiga", "4. Pihak ketiga"], ["retensi", "5. Masa retensi"], ["hak", "6. Hak Anda"], ["keamanan", "7. Keamanan"],
  ["cookie", "8. Cookie"], ["kontak", "9. Kontak pengendali data"],
].map(([id, label]) => ({ id: id!, label: label! }));

export default function PrivacyPage() {
  return (
    <LegalLayout title="Kebijakan Privasi" updated="30 November 2026" toc={TOC}>
      <p>{site.legalName} (&quot;ZDE&quot;) berkomitmen melindungi data pribadi Anda sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi (UU PDP).</p>
      <h2 id="data">1. Data yang dikumpulkan</h2>
      <ul>
        <li>Identitas &amp; kontak: nama, email, nomor WhatsApp.</li>
        <li>Data pesanan: layanan, paket, nominal, status pembayaran, catatan kebutuhan.</li>
        <li>File input yang Anda kirim untuk diproses dan file hasil layanan.</li>
        <li>Data teknis terbatas: alamat IP dan waktu akses untuk keamanan (pencegahan penyalahgunaan).</li>
      </ul>
      <p>Kami <strong>tidak</strong> mengumpulkan maupun menyimpan nomor kartu, PIN, atau OTP — data pembayaran ditangani langsung oleh DOKU.</p>
      <h2 id="tujuan">2. Tujuan pemrosesan</h2>
      <ul><li>Memproses dan mengirimkan pesanan.</li><li>Verifikasi pembayaran dan pembukuan.</li><li>Layanan pelanggan, komplain, dan refund.</li><li>Keamanan sistem dan pencegahan penipuan.</li></ul>
      <h2 id="dasar">3. Dasar pemrosesan</h2>
      <p>Persetujuan yang Anda berikan saat mencentang persetujuan di formulir pesanan, serta pelaksanaan perjanjian (kontrak) layanan dan kewajiban hukum terkait pencatatan transaksi.</p>
      <h2 id="pihak-ketiga">4. Pihak ketiga</h2>
      <p>Data dibagikan hanya sejauh diperlukan kepada: DOKU (pemrosesan pembayaran), penyedia layanan email dan WhatsApp (pengiriman notifikasi/hasil), serta penyedia hosting server. Kami tidak menjual data pribadi Anda.</p>
      <h2 id="retensi">5. Masa retensi</h2>
      <ul>
        <li>File input dan hasil layanan dihapus otomatis <strong>{policy.retentionDays} hari</strong> setelah pesanan selesai.</li>
        <li>Data transaksi (kode order, nominal, status) disimpan sesuai kewajiban pembukuan yang berlaku.</li>
      </ul>
      <h2 id="hak">6. Hak Anda</h2>
      <p>Anda berhak mengakses, memperbaiki, meminta penghapusan, dan menarik persetujuan atas data pribadi Anda, sepanjang tidak bertentangan dengan kewajiban hukum. Ajukan melalui email di bawah; kami menanggapi maksimal 3×24 jam kerja.</p>
      <h2 id="keamanan">7. Keamanan</h2>
      <p>Seluruh koneksi dienkripsi HTTPS, akses admin dibatasi dan diautentikasi, file diproses di server terisolasi, kode order dibuat acak, dan data kontak pelanggan tidak dicatat di log aplikasi. Bila terjadi kegagalan pelindungan data, kami akan memberitahu Anda sesuai ketentuan UU PDP.</p>
      <h2 id="cookie">8. Cookie</h2>
      <p>Situs publik tidak memakai cookie pelacakan iklan. Cookie hanya dipakai untuk sesi admin dan penyimpanan lokal kode order terakhir di perangkat Anda untuk kemudahan Cek Pesanan.</p>
      <h2 id="kontak">9. Kontak pengendali data</h2>
      <p>{site.legalName} · {site.address} · <a href={`mailto:${site.email}`}>{site.email}</a></p>
    </LegalLayout>
  );
}
