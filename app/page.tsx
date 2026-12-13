import { Suspense } from "react";
import { requireMember } from "@/lib/auth";
import { getBankAccount } from "@/lib/bank";
import { getActiveSession } from "@/lib/sessions";
import { todayInJakarta } from "@/lib/format";
import { Header } from "@/app/components/header";
import { CreateSession } from "@/app/sessions/create-session";
import { SessionCard } from "@/app/sessions/session-card";
import { card } from "@/app/sessions/ui";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <Header active="/" />

      <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>
        <Schedule />
      </Suspense>
    </main>
  );
}

async function Schedule() {
  const user = await requireMember();

  const session = await getActiveSession();
  if (!session) {
    const account = await getBankAccount(user.id);
    return <CreateSession today={todayInJakarta()} hasBankAccount={account !== null} />;
  }
  return <SessionCard session={session} userId={user.id} today={todayInJakarta()} />;
}
