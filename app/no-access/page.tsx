import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { card } from "@/app/sessions/ui";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Belum terdaftar | PB New Era",
};

// Untuk akun yang bisa login tapi bukan anggota
export default function NoAccessPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-6 sm:px-6">
      <div className={`${card} flex flex-col gap-4 px-6 py-8 text-center`}>
        <h1 className="text-2xl font-semibold">Akun belum terdaftar</h1>
        <p className="text-sm opacity-70">Minta admin PB New Era untuk membuatkan akun.</p>
        <Suspense>
          <SignOut />
        </Suspense>
      </div>
    </main>
  );
}

async function SignOut() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.isMember) redirect("/");

  return (
    <form action={signOut} className="text-sm">
      <button type="submit" className="underline underline-offset-2">
        Keluar
      </button>
    </form>
  );
}
