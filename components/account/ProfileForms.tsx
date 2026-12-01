"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

function useSubmit(url: string) {
  const [state, setState] = useState<{ busy: boolean; ok?: string; error?: string }>({ busy: false });
  async function submit(e: React.FormEvent<HTMLFormElement>, okMsg: string) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true });
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form).entries())) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error?.message ?? "Gagal menyimpan.");
      setState({ busy: false, ok: okMsg });
      if (url.endsWith("password")) form.reset();
    } catch (err) {
      setState({ busy: false, error: err instanceof Error ? err.message : "Gagal menyimpan." });
    }
  }
  return { state, submit };
}

const Msg = ({ ok, error }: { ok?: string; error?: string }) =>
  ok ? <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{ok}</p>
    : error ? <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p> : null;

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const { state, submit } = useSubmit("/api/account/profile");
  return (
    <form onSubmit={(e) => submit(e, "Profil disimpan.")} className="card space-y-4 p-5 sm:p-6">
      <h2 className="font-semibold">Data diri</h2>
      <div><label htmlFor="p-name" className="label">Nama lengkap</label><input id="p-name" name="name" defaultValue={name} required minLength={2} maxLength={100} className="input" /></div>
      <div><label htmlFor="p-email" className="label">Email</label><input id="p-email" value={email} readOnly className="input bg-slate-50 text-ink-500" /></div>
      <div><label htmlFor="p-phone" className="label">Nomor WhatsApp</label><input id="p-phone" name="phone" type="tel" defaultValue={phone} required pattern="^(\+?62|0)8[0-9]{7,12}$" className="input" placeholder="08xxxxxxxxxx" /></div>
      <Msg ok={state.ok} error={state.error} />
      <button disabled={state.busy} className="btn-secondary">{state.busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Simpan profil</button>
    </form>
  );
}

export function PasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const { state, submit } = useSubmit("/api/account/password");
  return (
    <form onSubmit={(e) => submit(e, "Password disimpan.")} className="card space-y-4 p-5 sm:p-6">
      <h2 className="font-semibold">{hasPassword ? "Ganti password" : "Buat password"}</h2>
      {!hasPassword && <p className="text-sm text-ink-500">Akun Anda masuk lewat Google. Buat password agar bisa masuk juga dengan email.</p>}
      {hasPassword && <div><label htmlFor="pw-cur" className="label">Password lama</label><input id="pw-cur" name="current" type="password" required autoComplete="current-password" className="input" /></div>}
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="pw-new" className="label">Password baru</label><input id="pw-new" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
        <div><label htmlFor="pw-conf" className="label">Ulangi password baru</label><input id="pw-conf" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
      </div>
      <Msg ok={state.ok} error={state.error} />
      <button disabled={state.busy} className="btn-secondary">{state.busy && <Loader2 className="size-4 animate-spin" aria-hidden />} Simpan password</button>
    </form>
  );
}
