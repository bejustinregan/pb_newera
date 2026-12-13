import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { signOut } from "@/app/auth/actions";
import { Header } from "@/app/components/header";
import { card, secondaryButton } from "@/app/sessions/ui";
import { requireMember } from "@/lib/auth";
import { getBankAccount } from "@/lib/bank";
import { BankForm } from "./bank-form";

export const metadata: Metadata = {
  title: "Profil | PB New Era",
};

export default function ProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <Header active="/profile" />

      <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>
        <Profile />
      </Suspense>
    </main>
  );
}

async function Profile() {
  const user = await requireMember();

  return (
    <>
      <BankForm account={await getBankAccount(user.id)} />
      {user.isAdmin && (
        <Link href="/admin" className={`flex items-center justify-center ${secondaryButton}`}>
          Kelola akun anggota
        </Link>
      )}
      <form action={signOut} className="text-center text-sm">
        <button type="submit" className="underline underline-offset-2 opacity-70 hover:opacity-100">
          Keluar dari akun
        </button>
      </form>
    </>
  );
}
