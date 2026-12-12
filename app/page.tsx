import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getActiveSession } from "@/lib/sessions";
import { todayInJakarta } from "@/lib/format";
import { signOut } from "@/app/auth/actions";
import { CreateSessionForm } from "@/app/sessions/create-session-form";
import { SessionCard } from "@/app/sessions/session-card";
import { card } from "@/app/sessions/ui";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">🏸 PB New Era</h1>
        <Suspense>
          <UserMenu />
        </Suspense>
      </header>

      <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>
        <Schedule />
      </Suspense>
    </main>
  );
}

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="truncate opacity-80">Halo, {user.name}</span>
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

async function Schedule() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const session = await getActiveSession();
  if (!session) {
    return <CreateSessionForm today={todayInJakarta()} />;
  }
  return <SessionCard session={session} userId={user.id} />;
}
