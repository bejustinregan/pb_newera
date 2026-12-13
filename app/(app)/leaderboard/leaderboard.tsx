import type { Standing } from "@/lib/leaderboard";
import { card } from "@/app/sessions/ui";
import { CrownIcon, MedalIcon, TrophyIcon } from "./icons";

type Props = {
  standings: Standing[];
  userId: string;
};

// Warna dan tinggi podium untuk peringkat 1, 2, dan 3
const PODIUM = {
  1: { tone: "text-amber-500", block: "h-32 bg-amber-500/20 border-amber-500/50" },
  2: { tone: "text-slate-400", block: "h-24 bg-slate-400/20 border-slate-400/50" },
  3: { tone: "text-orange-600", block: "h-16 bg-orange-600/20 border-orange-600/50" },
} as const;

// Posisi kolom: juara 1 di tengah, 2 di kiri, 3 di kanan.
// Di HTML tetap urut 1, 2, 3 supaya pembaca layar membacanya dengan benar.
const COLUMNS = ["col-start-2", "col-start-1", "col-start-3"];

export function Leaderboard({ standings, userId }: Props) {
  if (standings.length === 0) {
    return (
      <section className={`${card} flex flex-col items-center py-8 text-center`}>
        <TrophyIcon className="size-12 text-amber-500" />
        <h1 className="mt-3 font-semibold">Podium masih kosong</h1>
        <p className="mt-1 text-sm opacity-70">
          Peringkat muncul setelah ada permainan yang diakhiri.
        </p>
      </section>
    );
  }

  const top = standings.slice(0, 3);
  const rest = standings.slice(3);

  return (
    <section className={`${card} flex flex-col gap-6`}>
      <div className="text-center">
        <h1 className="flex items-center justify-center gap-2 text-lg font-semibold">
          <TrophyIcon className="size-5 text-amber-500" />
          Paling sering main
        </h1>
        <p className="mt-1 text-xs opacity-60">Dihitung dari permainan yang sudah selesai</p>
      </div>

      <ol className="grid grid-cols-3 items-end gap-2">
        {top.map((player, i) => {
          const { tone, block } = PODIUM[player.rank as 1 | 2 | 3];
          const Icon = player.rank === 1 ? CrownIcon : MedalIcon;
          return (
            <li
              key={player.userId}
              className={`row-start-1 flex min-w-0 flex-col items-center text-center ${COLUMNS[i]}`}
            >
              <Icon className={`${player.rank === 1 ? "size-10" : "size-8"} ${tone}`} />
              <p className="mt-1 line-clamp-2 w-full text-sm font-medium break-words">
                {player.name}
              </p>
              {player.userId === userId && <p className="text-xs opacity-60">(kamu)</p>}
              <div
                className={`mt-2 flex w-full flex-col items-center justify-center rounded-t-lg border border-b-0 ${block}`}
              >
                <span className={`text-2xl leading-none font-bold ${tone}`}>
                  <span className="sr-only">Peringkat </span>
                  {player.rank}
                </span>
                <span className="mt-1 text-xs tabular-nums">{player.played}x main</span>
              </div>
            </li>
          );
        })}
      </ol>

      {rest.length > 0 && (
        <ol className="flex flex-col divide-y divide-black/10 dark:divide-white/15">
          {rest.map((player) => {
            const medal = PODIUM[player.rank as 1 | 2 | 3];
            return (
              <li key={player.userId} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="flex w-6 shrink-0 justify-center tabular-nums opacity-80">
                  {player.rank}
                </span>
                {/* Seri dengan penghuni podium: tetap dapat medali */}
                {medal && <MedalIcon className={`size-5 shrink-0 ${medal.tone}`} />}
                <span className="min-w-0 flex-1 truncate">
                  {player.name}
                  {player.userId === userId && <span className="opacity-60"> (kamu)</span>}
                </span>
                <span className="shrink-0 tabular-nums opacity-70">{player.played}x main</span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
