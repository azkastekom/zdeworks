import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-brand-50 p-6 text-center">
      <div>
        <Image src="/images/zde-icon.png" alt="" width={200} height={155} className="mx-auto animate-float" />
        <p className="mt-6 font-display text-6xl font-extrabold text-navy-900">404</p>
        <h1 className="mt-2 text-xl font-bold">Halaman tidak ditemukan</h1>
        <p className="mt-2 text-slate-600">Halaman yang Anda cari tidak tersedia atau telah dipindahkan.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn-primary">Ke Beranda</Link><Link href="/layanan" className="btn-ghost">Lihat Layanan</Link></div>
      </div>
    </div>
  );
}
