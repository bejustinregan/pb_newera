import Link from "next/link";
import { CreateSession } from "@/app/sessions/create-session";
import { SessionCard } from "@/app/sessions/session-card";
import { secondaryButton } from "@/app/sessions/ui";
import { requireMember } from "@/lib/auth";
import { getBankAccount } from "@/lib/bank";
import { todayInJakarta } from "@/lib/format";
import { getLeaderboard } from "@/lib/leaderboard";
import { countUnread, getNotifications } from "@/lib/notifications";
import { getActiveSession, getFinishedSessions } from "@/lib/sessions";
import { HistoryList } from "./history/history-list";
import { Leaderboard } from "./leaderboard/leaderboard";
import { MarkRead } from "./notifications/mark-read";
import { NotificationList } from "./notifications/notification-list";
import { PushSettings } from "./notifications/push-settings";
import { BankForm } from "./profile/bank-form";
import { SignOutButton } from "./profile/sign-out-button";

// Isi setiap tab, ditampilkan oleh layout.tsx

export async function SchedulePanel() {
  const user = await requireMember();

  const session = await getActiveSession();
  if (!session) {
    const account = await getBankAccount(user.id);
    return <CreateSession today={todayInJakarta()} hasBankAccount={account !== null} />;
  }
  // key: jadwal baru mulai dari keadaan awal, misalnya kartu tidak dalam posisi terbalik
  return (
    <SessionCard key={session.id} session={session} user={user} today={todayInJakarta()} />
  );
}

export async function HistoryPanel() {
  const user = await requireMember();

  return <HistoryList sessions={await getFinishedSessions()} userId={user.id} />;
}

export async function LeaderboardPanel() {
  const user = await requireMember();

  return <Leaderboard standings={await getLeaderboard()} userId={user.id} />;
}

export async function NotificationsPanel() {
  await requireMember();
  const [items, unread] = await Promise.all([getNotifications(), countUnread()]);

  return (
    <>
      <PushSettings />
      <NotificationList items={items} />
      <MarkRead unread={unread} />
    </>
  );
}

export async function ProfilePanel() {
  const user = await requireMember();

  return (
    <>
      <BankForm account={await getBankAccount(user.id)} />
      {user.isAdmin && (
        <Link href="/admin" className={`flex items-center justify-center ${secondaryButton}`}>
          Kelola akun anggota
        </Link>
      )}
      <SignOutButton />
    </>
  );
}
