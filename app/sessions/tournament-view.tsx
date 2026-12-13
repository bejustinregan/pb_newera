import type { Player } from "@/lib/teams";
import type { Bracket as BracketData } from "@/lib/tournament";
import { Bracket } from "./bracket";
import { Podium } from "./podium";
import { CancelTournamentButton } from "./tournament-buttons";

type Props = {
  sessionId: string;
  bracket: BracketData;
  // Peserta jadwal yang tidak masuk bracket
  absent: Player[];
  isHost: boolean;
};

// Sisi belakang kartu jadwal setelah turnamen dimulai
export function TournamentView({ sessionId, bracket, absent, isHost }: Props) {
  return (
    <>
      <div className="flex min-h-8 items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Turnamen</h2>
        {isHost && <CancelTournamentButton sessionId={sessionId} />}
      </div>

      <Podium podium={bracket.podium} />
      <Bracket bracket={bracket} scoringSessionId={isHost ? sessionId : undefined} />

      {absent.length > 0 && (
        <p className="text-sm break-words">
          <span className="opacity-60">Tidak ikut turnamen: </span>
          {absent.map((p) => p.name).join(", ")}
        </p>
      )}
    </>
  );
}
