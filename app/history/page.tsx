import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getFinishedSessions } from "@/lib/sessions";
import { Header } from "@/app/components/header";
import { card } from "@/app/sessions/ui";
import { HistoryList } from "./history-list";

export const metadata: Metadata = {
  title: "History | PB New Era",
};

export default function HistoryPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <Header active="/history" />

      <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>
        <History />
      </Suspense>
    </main>
  );
}

async function History() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return <HistoryList sessions={await getFinishedSessions()} userId={user.id} />;
}
