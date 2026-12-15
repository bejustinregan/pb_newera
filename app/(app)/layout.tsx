import { Suspense } from "react";
import { Header } from "@/app/components/header";
import { LiveUpdates } from "@/app/components/live-updates";
import { card } from "@/app/sessions/ui";
import { requireMember } from "@/lib/auth";
import {
  HistoryPanel,
  LeaderboardPanel,
  NotificationsPanel,
  ProfilePanel,
  SchedulePanel,
} from "./panels";
import { Tabs } from "./tabs";

// Kerangka semua halaman anggota. Layout tidak dibuat ulang saat pindah halaman,
// jadi isi semua tab dimuat sekali di sini dan perpindahannya langsung tampil.
// Datanya dijaga tetap baru oleh LiveUpdates.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    // pb besar: ruang untuk menu yang melayang di bawah layar
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-6 pb-40 sm:px-6">
      <Header />
      <Tabs
        panels={{
          "/": <Panel content={<SchedulePanel />} />,
          "/history": <Panel content={<HistoryPanel />} />,
          "/leaderboard": <Panel content={<LeaderboardPanel />} />,
          "/notifications": <Panel content={<NotificationsPanel />} />,
          "/profile": <Panel content={<ProfilePanel />} />,
        }}
      />
      {children}
      <Suspense>
        <MemberLiveUpdates />
      </Suspense>
    </main>
  );
}

function Panel({ content }: { content: React.ReactNode }) {
  return (
    <Suspense fallback={<div className={`${card} h-48 animate-pulse`} />}>{content}</Suspense>
  );
}

async function MemberLiveUpdates() {
  const user = await requireMember();

  // key: ganti akun berarti sambungan baru
  return <LiveUpdates key={user.id} />;
}
