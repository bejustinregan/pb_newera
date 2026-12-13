"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FormDialog } from "@/app/components/form-dialog";
import { findMatch, type Bracket as BracketData, type BracketMatch } from "@/lib/tournament";
import { ScoreForm } from "./score-form";

type Props = {
  bracket: BracketData;
  // Hanya diisi untuk pembuat jadwal: pertandingan bisa ditekan untuk mengisi skor
  scoringSessionId?: string;
};

export function Bracket({ bracket, scoringSessionId }: Props) {
  const { rounds, third } = bracket;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  // Bertambah setiap pop-up dibuka, supaya isian form kembali ke awal
  const [openCount, setOpenCount] = useState(0);
  const openMatch = openKey ? findMatch(bracket, openKey) : null;

  const openScore = (key: string) => {
    flushSync(() => {
      setOpenKey(key);
      setOpenCount((n) => n + 1);
    });
    dialogRef.current?.showModal();
  };
  const onScore = scoringSessionId ? openScore : undefined;

  return (
    <div className="flex flex-col gap-4">
      {/* Lebih dari 2 babak tidak muat di HP, jadi bisa digeser ke samping */}
      <div className="flex gap-5 overflow-x-auto pb-1">
        {rounds.map(({ label, matches }, r) => (
          <section key={r} className="flex min-w-36 flex-1 flex-col gap-2">
            <h3 className="text-center text-xs opacity-60">{label}</h3>
            {/* Semua baris sama tinggi, supaya garisnya tepat di tengah dua pertandingan */}
            <ol className="grid flex-1 auto-rows-fr grid-cols-1">
              {matches.map((match, i) => {
                const feeders = r > 0 ? rounds[r - 1].matches.slice(i * 2, i * 2 + 2) : [];
                return (
                  <li key={i} className="relative flex items-center py-1.5">
                    {feeders.some(Boolean) && (
                      <span className="absolute top-1/2 right-full w-2.5 border-t border-white/30" />
                    )}
                    {match && <MatchBox match={match} onScore={onScore} />}
                    {match && r < rounds.length - 1 && (
                      <span
                        className={`absolute left-full h-1/2 w-2.5 border-r border-white/30 ${
                          i % 2 ? "bottom-1/2 rounded-br border-b" : "top-1/2 rounded-tr border-t"
                        }`}
                      />
                    )}
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>

      {third && (
        <section className="flex flex-col gap-2">
          <h3 className="text-center text-xs opacity-60">{third.label}</h3>
          <div className="mx-auto w-full max-w-52">
            <MatchBox match={third} onScore={onScore} />
          </div>
        </section>
      )}

      {scoringSessionId && (
        <FormDialog ref={dialogRef} title={openMatch?.label ?? "Skor"}>
          {openMatch && (
            <ScoreForm key={openCount} sessionId={scoringSessionId} match={openMatch} />
          )}
        </FormDialog>
      )}
    </div>
  );
}

function MatchBox({
  match,
  onScore,
}: {
  match: BracketMatch;
  onScore?: (key: string) => void;
}) {
  const { teams, score, winner } = match;
  const canScore = onScore && teams[0] && teams[1];
  const box = "block w-full min-w-0 overflow-hidden rounded-lg border text-left text-xs";

  const rows = teams.map((team, i) => (
    <span
      key={i}
      className={`flex min-h-11 items-center gap-2 px-2.5 py-1.5 ${i === 1 ? "border-t border-white/10" : ""} ${
        winner === i ? "bg-emerald-500/15 font-semibold" : winner !== null ? "opacity-60" : ""
      }`}
    >
      <span className="min-w-0 flex-1">
        {team ? (
          team.map((p) => (
            <span key={p.id} className="block truncate">
              {p.name}
            </span>
          ))
        ) : (
          <span className="opacity-50">Menunggu</span>
        )}
      </span>
      {score && <span className="shrink-0 text-sm tabular-nums">{score[i]}</span>}
    </span>
  ));

  if (!canScore) return <div className={`${box} border-white/15`}>{rows}</div>;
  return (
    <button
      type="button"
      onClick={() => onScore(match.key)}
      className={`${box} transition hover:bg-white/5 ${score ? "border-white/15" : "border-emerald-500/60"}`}
    >
      {rows}
      <span
        className={`block border-t border-white/10 py-1 text-center ${score ? "opacity-60" : "text-emerald-400"}`}
      >
        {score ? "Ubah skor" : "Isi skor"}
      </span>
    </button>
  );
}
