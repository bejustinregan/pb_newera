import type { ActiveSession } from "@/lib/sessions";
import { formatDate, formatTime } from "@/lib/format";
import { CreatorControls } from "./creator-controls";
import { JoinButton } from "./join-button";
import { card } from "./ui";

type Props = {
  session: ActiveSession;
  userId: string;
};

export function SessionCard({ session, userId }: Props) {
  const attendees = session.attendances;
  const joined = attendees.some((a) => a.user_id === userId);
  const full = attendees.length >= session.quota;
  const isCreator = session.created_by === userId;

  return (
    <section className={`${card} flex flex-col gap-4`}>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-600">
          Jadwal berikutnya
        </p>
        <h2 className="mt-1 text-lg font-semibold">{formatDate(session.play_date)}</h2>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="opacity-60">Jam</dt>
          <dd>{formatTime(session.start_time)} WIB</dd>
          <dt className="opacity-60">Lokasi</dt>
          <dd>{session.location}</dd>
          <dt className="opacity-60">Dibuat oleh</dt>
          <dd>{session.creator?.name ?? "-"}</dd>
        </dl>
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">Yang ikut</h3>
          <span className="text-sm tabular-nums opacity-70">
            {attendees.length} / {session.quota}
          </span>
        </div>
        {attendees.length === 0 ? (
          <p className="mt-2 text-sm opacity-60">Belum ada yang ikut.</p>
        ) : (
          <ol className="mt-2 flex flex-col gap-1 text-sm">
            {attendees.map((a, i) => (
              <li key={a.user_id} className="flex gap-2">
                <span className="w-5 text-right tabular-nums opacity-50">{i + 1}.</span>
                <span>
                  {a.profile?.name ?? "-"}
                  {a.user_id === userId && <span className="opacity-60"> (kamu)</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <JoinButton sessionId={session.id} joined={joined} full={full} />

      {isCreator && (
        <CreatorControls sessionId={session.id} attendeeCount={attendees.length} />
      )}
    </section>
  );
}
