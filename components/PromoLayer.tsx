/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X, ArrowRight, Gift } from "lucide-react";
import type { PublicPromo } from "@/lib/promos";

/** Halaman checkout — promo disembunyikan agar pembeli fokus menyelesaikan pembayaran. */
const QUIET = [/^\/pesan\//, /^\/bayar\//];

const key = (p: PublicPromo) => `zde:promo:${p.id}:${p.updated_at}`;
const today = () => new Date().toISOString().slice(0, 10);

/** Sudah "dipakai" sesuai frekuensi? (popup: sudah tampil; floating: sudah ditutup) */
function seen(p: PublicPromo) {
  try {
    if (p.frequency === "always") return false;
    if (p.frequency === "session") return !!sessionStorage.getItem(key(p));
    const v = localStorage.getItem(key(p));
    if (p.frequency === "daily") return v === today();
    return !!v;
  } catch {
    return false;
  }
}

function markSeen(p: PublicPromo) {
  try {
    if (p.frequency === "session") sessionStorage.setItem(key(p), "1");
    else if (p.frequency !== "always") localStorage.setItem(key(p), today());
  } catch { /* penyimpanan diblokir */ }
}

const trackView = (p: PublicPromo) => {
  try { navigator.sendBeacon?.(`/api/promos/${p.id}/view`); } catch { /* abaikan */ }
};

function pickFor(promos: PublicPromo[], kind: PublicPromo["kind"], isHome: boolean) {
  const list = promos.filter((p) => p.kind === kind);
  return (isHome && list.find((p) => p.pages === "home")) || list.find((p) => p.pages === "all") || null;
}

export function PromoLayer({ promos }: { promos: PublicPromo[] }) {
  const pathname = usePathname();
  const quiet = QUIET.some((r) => r.test(pathname));
  const isHome = pathname === "/";
  const floating = pickFor(promos, "floating", isHome);
  const popup = pickFor(promos, "popup", isHome);

  const [showFloat, setShowFloat] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    if (quiet || !floating || seen(floating)) { setShowFloat(false); return; }
    const t = setTimeout(() => { setShowFloat(true); trackView(floating); }, 800);
    return () => clearTimeout(t);
  }, [quiet, floating?.id, floating?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (quiet || !popup || seen(popup)) return;
    const t = setTimeout(() => { setShowPopup(true); markSeen(popup); trackView(popup); }, 1500);
    return () => clearTimeout(t);
  }, [quiet, popup?.id, popup?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      {floating && showFloat && !quiet && (
        <FloatingPanel p={floating} onClose={() => { setShowFloat(false); markSeen(floating); }} />
      )}
      {popup && showPopup && !quiet && <PromoPopup p={popup} onClose={() => setShowPopup(false)} />}
    </>
  );
}

/** Panel event kanan bawah (gaya Shopee): lingkaran gambar + label CTA + tombol tutup merah. */
export function FloatingPanel({ p, onClose, preview = false }: { p: PublicPromo; onClose?: () => void; preview?: boolean }) {
  const body = (
    <>
      <span className="relative block size-[84px] overflow-hidden rounded-full bg-gradient-to-br from-brand-600 to-navy-900 shadow-[0_12px_30px_-8px_rgb(11_46_107/0.55)] ring-4 ring-white sm:size-24">
        {p.image ? (
          <img src={p.image} alt={p.title} className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center p-2 text-center text-[11px] leading-tight font-bold text-white">
            <Gift className="mb-0.5 size-5 text-accent-500" aria-hidden />{p.title}
          </span>
        )}
      </span>
      {(p.cta_label || p.href) && (
        <span className="relative -mt-3 rounded-md bg-accent-500 px-2 py-0.5 text-[10px] font-extrabold tracking-wide whitespace-nowrap text-white uppercase shadow-md">
          {p.cta_label || "Cek di sini"}
        </span>
      )}
    </>
  );
  return (
    <div
      className={`${preview ? "relative" : "fixed right-3 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 sm:right-4 sm:bottom-[96px]"} flex flex-col items-center animate-[promo-in_420ms_cubic-bezier(.2,.9,.3,1.3)]`}
      role="complementary"
      aria-label={`Promo: ${p.title}`}
    >
      <div className="flex animate-[float_4s_ease-in-out_infinite] flex-col items-center">
        {p.href && !preview ? (
          <a href={p.href} className="flex flex-col items-center transition duration-200 hover:scale-105 active:scale-95" aria-label={p.title}>{body}</a>
        ) : (
          <div className="flex flex-col items-center">{body}</div>
        )}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup promo"
        className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full bg-rose-500 text-white shadow ring-2 ring-white transition hover:bg-rose-600"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}

/** Popup promo di tengah layar saat halaman dibuka. */
export function PromoPopup({ p, onClose, preview = false }: { p: PublicPromo; onClose: () => void; preview?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (preview) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, preview]);

  const card = (
    <div
      role="dialog"
      aria-modal={!preview}
      aria-labelledby={`promo-title-${p.id}`}
      className="relative w-full max-w-sm animate-[promo-in_420ms_cubic-bezier(.2,.9,.3,1.2)] overflow-hidden rounded-3xl bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Tutup promo"
        className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-white/90 text-navy-900 shadow transition hover:bg-white"
      >
        <X className="size-5" aria-hidden />
      </button>
      {p.image ? (
        <img src={p.image} alt="" className="max-h-[52vh] w-full object-cover" />
      ) : (
        <div className="grid h-40 place-items-center bg-gradient-to-br from-navy-900 to-brand-600"><Gift className="size-14 text-accent-500" aria-hidden /></div>
      )}
      <div className="p-5 text-center sm:p-6">
        <h2 id={`promo-title-${p.id}`} className="text-xl font-bold">{p.title}</h2>
        {p.subtitle && <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.subtitle}</p>}
        {p.href ? (
          <a href={preview ? undefined : p.href} className="btn-primary mt-5 min-h-12 w-full rounded-2xl">
            {p.cta_label || "Lihat Promo"} <ArrowRight className="size-4" aria-hidden />
          </a>
        ) : (
          <button type="button" onClick={onClose} className="btn-primary mt-5 min-h-12 w-full rounded-2xl">{p.cta_label || "Oke, mengerti"}</button>
        )}
      </div>
    </div>
  );

  if (preview) return card;
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-navy-950/60 p-5 backdrop-blur-sm animate-[fade-in_200ms_ease]" onClick={onClose}>
      {card}
    </div>
  );
}
