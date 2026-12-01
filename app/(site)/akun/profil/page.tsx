import { LogOut } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { PasswordForm, ProfileForm } from "@/components/account/ProfileForms";

export default async function ProfilePage() {
  const u = await requireUser("/akun/profil");
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Profil</h1>
      <ProfileForm name={u.name} email={u.email} phone={u.phone ? `0${u.phone.replace(/^62/, "")}` : ""} />
      <PasswordForm hasPassword={!!u.password_hash} />
      <form method="post" action="/api/auth/logout">
        <button className="btn-ghost w-full text-rose-600 sm:w-auto"><LogOut className="size-4" aria-hidden /> Keluar dari akun</button>
      </form>
    </div>
  );
}
