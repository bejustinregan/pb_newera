import { CrownIcon, MedalIcon } from "@/app/(app)/leaderboard/icons";
import type { Bracket } from "@/lib/tournament";

const TONES = ["text-amber-500", "text-slate-400", "text-orange-600"];

// Juara 1-3. Baru muncul setelah finalnya selesai.
export function Podium({ podium }: { podium: Bracket["podium"] }) {
  if (!podium[0]) return null;

  return (
    <ol className="flex flex-col gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
      {podium.map((team, i) => {
        const Icon = i === 0 ? CrownIcon : MedalIcon;
        return (
          <li key={i} className="flex items-center gap-3">
            <Icon className={`size-6 shrink-0 ${TONES[i]}`} />
            <span className="min-w-0">
              <span className="block text-xs opacity-60">Juara {i + 1}</span>
              <span className={`block break-words ${i === 0 ? "font-semibold" : ""}`}>
                {team ? `${team[0].name} & ${team[1].name}` : "Belum dimainkan"}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
