import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { signOut } from "@/app/auth/actions";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">🏸 PB New Era</h1>
        <Suspense>
          <UserMenu />
        </Suspense>
      </header>

      <section className="rounded-lg border border-black/10 p-4 text-sm dark:border-white/15">
        <p className="font-medium">Jadwal</p>
        <p className="mt-1 opacity-70">Fitur jadwal sedang dibuat.</p>
      </section>
    </main>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="opacity-80">Halo, {user.name}</span>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md border border-black/15 px-3 py-1.5 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Keluar
        </button>
      </form>
    </div>
  );
}
