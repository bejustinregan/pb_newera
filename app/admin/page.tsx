import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/app/components/header";
import { card } from "@/app/sessions/ui";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailToUsername } from "@/lib/username";
import { AccountDialog } from "./account-dialog";
import type { Account } from "./account-form";

export const metadata: Metadata = {
  title: "Kelola akun | PB New Era",
};

export default function AdminPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <Header active="/profile" />

      <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>
        <Accounts />
      </Suspense>
    </main>
  );
}

async function Accounts() {
  await requireAdmin();
  const accounts = await getAccounts();

  if (!accounts) {
    return (
      <section className={card}>
        <h1 className="font-semibold">Kelola akun belum aktif</h1>
        <p className="mt-1 text-sm opacity-70">SUPABASE_SECRET_KEY belum diisi di server.</p>
      </section>
    );
  }

  return (
    <section className={`${card} flex flex-col gap-4`}>
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-semibold">Akun anggota ({accounts.length})</h1>
        <AccountDialog />
      </div>
      <ul className="flex flex-col divide-y divide-black/10 dark:divide-white/15">
        {accounts.map((account) => (
          <li key={account.id} className="flex items-center justify-between gap-3 py-3 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">
                {account.name}
                {account.isAdmin && <span className="font-normal opacity-60"> (admin)</span>}
              </p>
              <p className="truncate opacity-70">
                {account.username ?? "Belum punya username"}
              </p>
            </div>
            <AccountDialog account={account} />
          </li>
        ))}
      </ul>
    </section>
  );
}

// null = kunci server belum diisi
async function getAccounts(): Promise<Account[] | null> {
  const admin = createAdminClient();
  if (!admin) return null;

  const [members, users] = await Promise.all([
    admin.from("members").select("user_id, is_admin, profile:profiles ( name )").order("joined_at"),
    admin.auth.admin.listUsers({ perPage: 1000 }),
  ]);
  if (members.error) throw new Error(`Gagal memuat anggota: ${members.error.message}`);
  if (users.error) throw new Error(`Gagal memuat akun: ${users.error.message}`);

  const emails = new Map(users.data.users.map((u) => [u.id, u.email]));
  return members.data.map((m) => ({
    id: m.user_id,
    name: m.profile?.name ?? "-",
    username: emailToUsername(emails.get(m.user_id)),
    isAdmin: m.is_admin,
  }));
}
