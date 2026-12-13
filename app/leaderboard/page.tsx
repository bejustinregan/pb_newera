import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/app/components/header";
import { card } from "@/app/sessions/ui";
import { requireMember } from "@/lib/auth";
import { getLeaderboard } from "@/lib/leaderboard";
import { Leaderboard } from "./leaderboard";

export const metadata: Metadata = {
  title: "Leaderboard | PB New Era",
};

export default function LeaderboardPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 p-6">
      <Header active="/leaderboard" />

      <Suspense fallback={<div className={`${card} h-72 animate-pulse`} />}>
        <Standings />
      </Suspense>
    </main>
  );
}

async function Standings() {
  const user = await requireMember();

  return <Leaderboard standings={await getLeaderboard()} userId={user.id} />;
}
