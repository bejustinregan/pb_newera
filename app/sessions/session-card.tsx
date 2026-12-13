import type { ActiveSession } from "@/lib/sessions";
import { formatDate, formatTime } from "@/lib/format";
import { makeMatches } from "@/lib/teams";
import { FlipCard } from "./flip-card";
import { JoinButton } from "./join-button";
import { SessionMenu } from "./session-menu";
import { Teams } from "./teams";

type Props = {
  session: ActiveSession;
  userId: string;
  today: string;
};

export function SessionCard({ session, userId, today }: Props) {
  const players = session.attendances.map((a) => ({
    id: a.user_id,
    name: a.profile?.name ?? "-",
  }));
  const joined = players.some((p) => p.id === userId);
  const full = players.length >= session.quota;
  const isHost = session.created_by === userId;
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
          <dd>{session.creator?.name ?? "-"}</dd>
        </dl>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">Yang ikut</h3>
          <span className="text-sm tabular-nums opacity-70">
            {players.length} / {session.quota}
          </span>
        </div>
        {players.length === 0 ? (
          <p className="mt-2 text-sm opacity-60">Belum ada yang ikut.</p>
        ) : (
          <ol className="mt-2 flex flex-col gap-1 text-sm">
            {players.map((p, i) => (
              <li key={p.id} className="flex gap-2">
                <span className="w-5 text-right tabular-nums opacity-50">{i + 1}.</span>
                <span>
                  {p.name}
                  {p.id === userId && <span className="opacity-60"> (kamu)</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <JoinButton sessionId={session.id} joined={joined} full={full} />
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
