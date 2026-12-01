import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-brand-50 p-6 text-center">
      <div>
        <Image src="/images/zde-icon.png" alt="" width={200} height={155} className="mx-auto" />
        <p className="mt-6 font-mono text-5xl text-ink-500">404</p>
        <h1 className="mt-2 text-xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-ink-600">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn-primary">Ke beranda</Link><Link href="/layanan" className="btn-ghost">Lihat layanan</Link></div>
      </div>
    </div>
  );
}
