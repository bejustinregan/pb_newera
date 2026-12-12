import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getActiveSession } from "@/lib/sessions";
import { todayInJakarta } from "@/lib/format";
import { Header } from "@/app/components/header";
import { CreateSessionForm } from "@/app/sessions/create-session-form";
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
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const session = await getActiveSession();
  if (!session) {
    return <CreateSessionForm today={todayInJakarta()} />;
  }
  return <SessionCard session={session} userId={user.id} />;
}
