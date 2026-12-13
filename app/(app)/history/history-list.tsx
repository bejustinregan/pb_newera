import { costPerPerson, formatDate, formatRupiah, formatTime } from "@/lib/format";
import type { FinishedSession } from "@/lib/sessions";
import { buildBracket, readTournament } from "@/lib/tournament";
import { Bracket } from "@/app/sessions/bracket";
import { PaymentInfo } from "@/app/sessions/payment-info";
import { Podium } from "@/app/sessions/podium";
import { card } from "@/app/sessions/ui";
import { PaymentStatus, RemindButton } from "./payment-status";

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
  const baseCost = session.total_cost ?? 0;
  const share = attendees.length ? costPerPerson(baseCost, attendees.length) : 0;
  const isHost = session.created_by === userId;
  // Pembuat jadwal adalah tujuan transfer, jadi tidak ikut dihitung
  const unpaid = attendees.filter((a) => !a.paid && a.user_id !== session.created_by).length;
  const tournament = readTournament(session.tournament);
  const bracket = tournament && buildBracket(tournament);
  const extraCost = attendees.reduce((sum, a) => sum + a.extra_cost, 0);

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
          <dd className="mt-0.5 text-base font-semibold tabular-nums text-emerald-400">
            {attendees.length ? formatRupiah(share) : "-"}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-60">Total biaya</dt>
          <dd className="mt-0.5 text-base tabular-nums">{formatRupiah(baseCost + extraCost)}</dd>
        </div>
      </dl>

      <PaymentInfo
        hostName={session.creator?.name ?? "-"}
        account={session.creator?.bank ?? null}
        isHost={isHost}
      />

      <div className="text-sm">
        <h3 className="font-medium">Yang hadir ({attendees.length})</h3>
        <ul className="mt-2 flex flex-col gap-1.5">
          {attendees.map((a) => (
            <li key={a.user_id} className="flex items-baseline justify-between gap-3">
              <span className="min-w-0 break-words">
                {a.profile?.name ?? "-"}
                {a.user_id === userId && <span className="opacity-60"> (kamu)</span>}
              </span>
              <div className="shrink-0 text-right tabular-nums">
                {formatRupiah(share + a.extra_cost)}
                {a.extra_cost > 0 && (
                  <span className="block text-xs opacity-60">
                    termasuk tambahan {formatRupiah(a.extra_cost)}
                  </span>
                )}
                {a.user_id !== session.created_by && (
                  <PaymentStatus
                    sessionId={session.id}
                    userId={a.user_id}
                    name={a.profile?.name ?? "-"}
                    paid={a.paid}
                    isHost={isHost}
                    isSelf={a.user_id === userId}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {isHost && unpaid > 0 && <RemindButton sessionId={session.id} count={unpaid} />}

      {bracket && (
        <div className="flex flex-col gap-3 text-sm">
          <h3 className="font-medium">Turnamen</h3>
          <Podium podium={bracket.podium} />
          <details>
            <summary className="cursor-pointer text-xs underline-offset-2 opacity-70 hover:underline">
              Lihat bracket dan skor
            </summary>
            <div className="mt-3">
              <Bracket bracket={bracket} />
            </div>
          </details>
        </div>
      )}

      <p className="text-xs opacity-60">Dibuat oleh {session.creator?.name ?? "-"}</p>
    </li>
  );
}
