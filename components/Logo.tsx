import Image from "next/image";
import Link from "next/link";

export function Logo({ variant = "header" }: { variant?: "header" | "footer" }) {
  if (variant === "footer")
    return (
      <Link href="/" aria-label="ZDE — Beranda" className="inline-block rounded-2xl bg-white px-5 py-3 shadow-soft">
        <Image src="/images/zde-logo.png" alt="ZDE Zan Digital Ekonomi — Connect, Innovate, Grow" width={240} height={73} />
      </Link>
    );
  return (
    <Link href="/" aria-label="ZDE — Beranda" className="flex shrink-0 items-center">
      <Image src="/images/zde-logo.png" alt="ZDE Zan Digital Ekonomi" width={168} height={51} priority className="h-10 w-auto lg:h-12" />
    </Link>
  );
}
