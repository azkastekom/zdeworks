"use client";

import { useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { Eye, EyeOff, Loader2, MailCheck } from "lucide-react";

type Mode = "login" | "register" | "forgot" | "reset";

const ENDPOINT: Record<Mode, string> = {
  login: "/api/auth/login",
  register: "/api/auth/register",
  forgot: "/api/auth/forgot",
  reset: "/api/auth/reset",
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function PasswordInput({ id, name, autoComplete, minLength }: { id: string; name: string; autoComplete: string; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input id={id} name={name} type={show ? "text" : "password"} required minLength={minLength} maxLength={200} autoComplete={autoComplete} className="input pr-12" />
      <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Sembunyikan password" : "Tampilkan password"} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-ink-500 hover:text-navy-900">
        {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  );
}

export function AuthForm({
  mode, next = "/akun", google = false, turnstileSiteKey = "", token = "", initialError = "", mailEnabled = true,
}: { mode: Mode; next?: string; google?: boolean; turnstileSiteKey?: string; token?: string; initialError?: string; mailEnabled?: boolean }) {
  const [error, setError] = useState(initialError);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const q = next && next !== "/akun" ? `?next=${encodeURIComponent(next)}` : "";

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const body: Record<string, unknown> = Object.fromEntries(f.entries());
    body.next = next;
    body.token = token;
    body.turnstile = f.get("cf-turnstile-response");
    if (mode === "register") body.agree = true; // persetujuan lewat teks "Dengan mendaftar…" di atas tombol
    setLoading(true);
    try {
      const res = await fetch(ENDPOINT[mode], { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json().catch(() => ({}))) as { next?: string; error?: { message?: string } };
      if (!res.ok) throw new Error(data.error?.message ?? "Terjadi kesalahan. Coba lagi.");
      if (mode === "forgot") return setSent(true);
      window.location.href = data.next ?? "/akun";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
      (window as { turnstile?: { reset: () => void } }).turnstile?.reset();
    } finally {
      setLoading(false);
    }
  }

  if (sent)
    return (
      <div className="space-y-4 text-center">
        <MailCheck className="mx-auto size-12 text-emerald-500" aria-hidden />
        <p className="text-sm text-ink-600">Jika email tersebut terdaftar, tautan untuk mengatur ulang password sudah kami kirim. Cek kotak masuk & folder spam (berlaku 60 menit).</p>
        <Link href="/masuk" className="btn-ghost w-full">Kembali ke halaman masuk</Link>
      </div>
    );

  const submitLabel = { login: "Masuk", register: "Daftar", forgot: "Kirim tautan reset", reset: "Simpan password baru" }[mode];

  return (
    <div className="space-y-5">
      {(mode === "login" || mode === "register") && (
        <>
          <a
            href={`/api/auth/google${q}`}
            onClick={(e) => { if (!google) { e.preventDefault(); setError("Masuk dengan Google sedang disiapkan. Untuk sementara gunakan email di bawah."); } }}
            className="flex min-h-12 w-full items-center justify-center gap-3 rounded-[10px] border border-ink-900/12 bg-white text-[15px] font-medium text-ink-900 transition-colors duration-150 hover:border-ink-900/24 hover:bg-brand-50"
          >
            <GoogleIcon /> {mode === "register" ? "Daftar dengan Google" : "Lanjutkan dengan Google"}
          </a>
          {mode === "register" && <p className="-mt-2 text-center text-xs text-ink-500">Satu klik. Nama dan email terisi otomatis dari akun Google Anda</p>}
          <div className="flex items-center gap-3 text-xs text-ink-500"><span className="h-px flex-1 bg-ink-900/8" />{mode === "register" ? "atau daftar dengan email" : "atau"}<span className="h-px flex-1 bg-ink-900/8" /></div>
        </>
      )}

      {mode === "forgot" && !mailEnabled ? (
        <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Reset lewat email belum aktif. Hubungi CS kami via WhatsApp — admin akan mengirimkan tautan reset password ke Anda.</p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate={false}>
          {mode === "register" && (
            <div>
              <label htmlFor="name" className="label">Nama lengkap</label>
              <input id="name" name="name" required minLength={2} maxLength={100} autoComplete="name" className="input" placeholder="Nama Anda" />
            </div>
          )}
          {mode !== "reset" && (
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" name="email" type="email" required maxLength={150} autoComplete="email" className="input" placeholder="kamu@email.com" />
            </div>
          )}
          {mode !== "forgot" && (
            <div>
              <label htmlFor="password" className="label">{mode === "reset" ? "Password baru" : "Password"}</label>
              <PasswordInput id="password" name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={mode === "login" ? undefined : 8} />
              {mode !== "login" && <p className="mt-1 text-xs text-ink-500">Minimal 8 karakter</p>}
            </div>
          )}
          {mode === "reset" && (
            <div>
              <label htmlFor="confirm" className="label">Ulangi password baru</label>
              <PasswordInput id="confirm" name="confirm" autoComplete="new-password" minLength={8} />
            </div>
          )}
          {mode === "register" && (
            <>
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
              <p className="text-xs leading-relaxed text-ink-500">
                Dengan mendaftar, Anda menyetujui <Link href="/syarat-ketentuan" target="_blank" className="font-medium text-navy-900 underline-offset-2 hover:underline">Syarat &amp; Ketentuan</Link> dan <Link href="/kebijakan-privasi" target="_blank" className="font-medium text-navy-900 underline-offset-2 hover:underline">Kebijakan Privasi</Link>
              </p>
            </>
          )}
          {turnstileSiteKey && mode !== "reset" && (
            <>
              <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
              <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-language="id" />
            </>
          )}
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <button type="submit" disabled={loading} className="btn-secondary min-h-12 w-full">
            {loading && <Loader2 className="size-4 animate-spin" aria-hidden />} {submitLabel}
          </button>
        </form>
      )}

      {mode === "login" && <p className="text-center"><Link href="/lupa-password" className="text-sm font-semibold text-navy-900">Lupa password?</Link></p>}
      <p className="border-t border-ink-900/8 pt-5 text-center text-sm text-ink-500">
        {mode === "login" ? (
          <>Belum punya akun? <Link href={`/daftar${q}`} className="font-semibold text-navy-900">Daftar gratis</Link></>
        ) : mode === "register" ? (
          <>Sudah punya akun? <Link href={`/masuk${q}`} className="font-semibold text-navy-900">Masuk</Link></>
        ) : (
          <Link href="/masuk" className="font-semibold text-navy-900">Kembali ke halaman masuk</Link>
        )}
      </p>
    </div>
  );
}
