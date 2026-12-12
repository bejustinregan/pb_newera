import { costPerPerson, formatDate, formatRupiah, formatTime } from "@/lib/format";
import type { FinishedSession } from "@/lib/sessions";
import { card } from "@/app/sessions/ui";

type Props = {
  sessions: FinishedSession[];
  userId: string;
};

export function HistoryList({ sessions, userId }: Props) {
  if (sessions.length === 0) {
    return (
      <section className={card}>
        <h2 className="font-semibold">Belum ada history</h2>
        <p className="mt-1 text-sm opacity-70">
          Sesi akan muncul di sini setelah pembuat jadwal mengisi biaya dan menutup sesi.
        </p>
      </section>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {sessions.map((session) => (
        <HistoryCard key={session.id} session={session} userId={userId} />
      ))}
    </ul>
  );
}

function HistoryCard({ session, userId }: { session: FinishedSession; userId: string }) {
  const attendees = session.attendances;
  const total = session.total_cost ?? 0;

  return (
    <li className={`${card} flex flex-col gap-4`}>
      <div>
        <h2 className="font-semibold">{formatDate(session.play_date)}</h2>
        <p className="mt-0.5 text-sm break-words opacity-70">
          {formatTime(session.start_time)} WIB · {session.location}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-lg bg-black/5 p-3 text-sm dark:bg-white/5">
        <div>
          <dt className="text-xs opacity-60">Biaya per orang</dt>
          <dd className="mt-0.5 text-base font-semibold tabular-nums text-emerald-600">
            {attendees.length ? formatRupiah(costPerPerson(total, attendees.length)) : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-60">Total biaya</dt>
          <dd className="mt-0.5 text-base tabular-nums">{formatRupiah(total)}</dd>
        </div>
      </dl>

      <div className="text-sm">
        <h3 className="font-medium">Yang hadir ({attendees.length})</h3>
        <ul className="mt-2 flex flex-wrap gap-2">
          {attendees.map((a) => (
            <li
              key={a.user_id}
              className="max-w-full truncate rounded-full border border-black/10 px-3 py-1 text-xs dark:border-white/15"
            >
              {a.profile?.name ?? "-"}
              {a.user_id === userId && <span className="opacity-60"> (kamu)</span>}
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs opacity-60">Dibuat oleh {session.creator?.name ?? "-"}</p>
    </li>
  );
}
