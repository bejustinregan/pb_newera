import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/auth";
import { JoinForm } from "./join-form";

export const metadata: Metadata = {
  title: "Kode undangan | PB New Era",
};

export default function JoinPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <div className="text-center">
        <div className="text-4xl" aria-hidden="true">🏸</div>
        <h1 className="mt-3 text-2xl font-semibold">Masukkan kode undangan</h1>
        <p className="mt-1 text-sm opacity-70">
          Minta kodenya ke grup PB New Era. Cukup sekali, login berikutnya langsung masuk.
        </p>
      </div>

      <Suspense fallback={<div className="h-28 animate-pulse rounded-xl bg-black/5 dark:bg-white/5" />}>
        <Join />
      </Suspense>
    </main>
  );
}

async function Join() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.isMember) redirect("/");

  return (
    <>
      <JoinForm />
      <form action={signOut} className="text-center text-sm">
        <span className="opacity-70">Masuk sebagai {user.name}. </span>
        <button type="submit" className="underline underline-offset-2">
          Ganti akun
        </button>
      </form>
    </>
  );
}
