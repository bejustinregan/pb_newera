import type { CurrentUser } from "@/lib/auth";
import type { ActiveSession } from "@/lib/sessions";
import { formatDate, formatTime } from "@/lib/format";
import { makeMatches } from "@/lib/teams";
import { FlipCard } from "./flip-card";
import { Participants } from "./participants";
import { SessionMenu } from "./session-menu";
import { Teams } from "./teams";

type Props = {
  session: ActiveSession;
  user: CurrentUser;
  today: string;
};

export function SessionCard({ session, user, today }: Props) {
  const players = session.attendances.map((a) => ({
    id: a.user_id,
    name: a.profile?.name ?? "-",
  }));
  const isHost = session.created_by === user.id;
  const { matches, waiting } = makeMatches(players, `${session.id}:${session.shuffle_seed}`);

  const front = (
    <>
      <div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-emerald-600">
              Jadwal berikutnya
            </p>
            <h2 className="mt-1 text-lg font-semibold">{formatDate(session.play_date)}</h2>
          </div>
          {isHost && (
            <SessionMenu
              today={today}
              players={players}
              session={{
                id: session.id,
                date: session.play_date,
                time: formatTime(session.start_time),
                location: session.location,
                quota: session.quota,
              }}
            />
          )}
        </div>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="opacity-60">Jam</dt>
          <dd>{formatTime(session.start_time)} WIB</dd>
          <dt className="opacity-60">Lokasi</dt>
          <dd className="min-w-0 break-words">{session.location}</dd>
          <dt className="opacity-60">Dibuat oleh</dt>
          <dd className="min-w-0 break-words">{session.creator?.name ?? "-"}</dd>
        </dl>
      </div>

      <Participants
        sessionId={session.id}
        quota={session.quota}
        players={players}
        user={{ id: user.id, name: user.name }}
      />
    </>
  );

  return (
    <FlipCard
      front={front}
      back={
        <Teams sessionId={session.id} matches={matches} waiting={waiting} isHost={isHost} />
      }
    />
  );
}
