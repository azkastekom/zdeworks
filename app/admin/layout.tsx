import type { Metadata } from "next";
import { isAdmin } from "./guard";
import { AdminNav } from "@/components/admin/AdminNav";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) return <div className="min-h-screen bg-slate-50">{children}</div>;
  const unread = (db().prepare("SELECT COUNT(*) AS n FROM contact_messages WHERE is_read = 0").get() as { n: number }).n;
  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AdminNav unread={unread} />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
