import type { Match, Player, Team as TeamPlayers } from "@/lib/teams";
import { ReshuffleButton } from "./reshuffle-button";
import { StartTournamentButton } from "./tournament-buttons";

type Props = {
  sessionId: string;
  matches: Match[];
  waiting: Player[];
  teams: TeamPlayers[];
  isHost: boolean;
};

// Sisi belakang kartu jadwal
export function Teams({ sessionId, matches, waiting, teams, isHost }: Props) {
  return (
    <>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Pembagian tim</h2>
        {isHost && matches.length > 0 && <ReshuffleButton sessionId={sessionId} />}
      </div>

      {matches.length === 0 ? (
        <p className="text-sm opacity-70">
          Butuh minimal 4 pemain untuk main 2 lawan 2. Sekarang baru {waiting.length} orang.
        </p>
      ) : (
        <ol className="flex flex-col gap-3">
          {matches.map((match, i) => (
            <li
              key={match.teamA[0].id}
              className="rounded-lg border border-black/10 p-3 dark:border-white/15"
            >
              <p className="text-center text-xs opacity-60">Pertandingan {i + 1}</p>
              <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-sm">
                <Team players={match.teamA} />
                <span className="text-xs font-bold text-emerald-400">VS</span>
                <Team players={match.teamB} />
              </div>
            </li>
          ))}
        </ol>
      )}

      {matches.length > 0 && waiting.length > 0 && (
        <p className="text-sm break-words">
          <span className="opacity-60">Menunggu giliran: </span>
          {waiting.map((p) => p.name).join(", ")}
        </p>
      )}

      {isHost && teams.length >= 2 && (
        <StartTournamentButton
          sessionId={sessionId}
          teamCount={teams.length}
          unpaired={waiting.length % 2 ? waiting[waiting.length - 1].name : null}
        />
      )}
    </>
  );
}

function Team({ players }: { players: Player[] }) {
  return (
    <ul className="flex min-w-0 flex-col gap-1 text-center font-medium">
      {players.map((p) => (
        <li key={p.id} className="break-words">
          {p.name}
        </li>
      ))}
    </ul>
  );
}
