"use client";

import { useActionState, useOptimistic } from "react";
import type { Player } from "@/lib/teams";
import { joinSession, leaveSession } from "./actions";
import { errorText, primaryButton, secondaryButton } from "./ui";

type Props = {
  sessionId: string;
  quota: number;
  players: Player[];
  user: Player;
};

// Daftar peserta dan tombol ikut / batal ikut.
export function Participants({ sessionId, quota, players, user }: Props) {
  // Daftar langsung berubah saat tombol ditekan, tanpa menunggu server.
  // Kalau server menolak, React mengembalikannya ke daftar yang asli.
  const [shown, setShown] = useOptimistic(players);
  const joined = shown.some((p) => p.id === user.id);
  const full = shown.length >= quota;

  const [state, action, pending] = useActionState(() => {
    if (joined) {
      setShown(shown.filter((p) => p.id !== user.id));
      return leaveSession(sessionId);
    }
    setShown([...shown, user]);
    return joinSession(sessionId);
  }, null);

  return (
    <>
      <div>
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">Yang ikut</h3>
          <span className="text-sm tabular-nums opacity-70">
            {shown.length} / {quota}
          </span>
        </div>
        {shown.length === 0 ? (
          <p className="mt-2 text-sm opacity-60">Belum ada yang ikut.</p>
        ) : (
          <ol className="mt-2 flex flex-col gap-1 text-sm">
            {shown.map((p, i) => (
              <li key={p.id} className="flex gap-2">
                <span className="w-5 shrink-0 text-right tabular-nums opacity-50">{i + 1}.</span>
                <span className="min-w-0 break-words">
                  {p.name}
                  {p.id === user.id && <span className="opacity-60"> (kamu)</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <form action={action} className="flex flex-col gap-2">
        {joined ? (
          <button type="submit" disabled={pending} className={secondaryButton}>
            Batal ikut
          </button>
        ) : (
          <button type="submit" disabled={pending || full} className={primaryButton}>
            {full ? "Kuota penuh" : "Ikut main"}
          </button>
        )}
        {state?.error && (
          <p role="alert" className={errorText}>
            {state.error}
          </p>
        )}
      </form>
    </>
  );
}
