/** Bar aksi menempel di bawah layar (mobile) — total/harga di kiri, tombol utama di kanan. */
export function MobileActionBar({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <>
      <div className="h-[calc(84px+env(safe-area-inset-bottom))] lg:hidden" aria-hidden />
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_-12px_rgb(11_46_107/0.3)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="truncate font-display text-lg font-bold text-navy-900">{value}</p>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}
