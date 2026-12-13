"use client";

import { useActionState, useState } from "react";
import { useCloseFormDialog } from "@/app/components/form-dialog";
import { THIRD, type BracketMatch } from "@/lib/tournament";
import { saveScore, type ActionState } from "./actions";
import { errorText, input, primaryButton, secondaryButton } from "./ui";

type Props = {
  sessionId: string;
  match: BracketMatch;
};

export function ScoreForm({ sessionId, match }: Props) {
  const close = useCloseFormDialog();
  const [state, action, pending] = useActionState(
    async (_prev: ActionState, formData: FormData) => {
      const result = await saveScore(sessionId, match.key, formData);
      if (!result?.error) close();
      return result;
    },
    null,
  );
  // Di state supaya angkanya tidak hilang kalau server menolak
  const [points, setPoints] = useState(() => match.teams.map((_, i) => `${match.score?.[i] ?? ""}`));
  const hasNextRound = match.key !== THIRD && match.label !== "Final";

  return (
    <form action={action} noValidate className="mt-4 flex flex-col gap-4">
      {match.teams.map((team, i) => (
        <label key={i} className="grid grid-cols-[1fr_5rem] items-center gap-3 text-sm">
          <span className="min-w-0 break-words">{team?.map((p) => p.name).join(" & ")}</span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={2}
            name={i === 0 ? "a" : "b"}
            autoComplete="off"
            value={points[i]}
            onChange={(e) => setPoints(points.map((p, j) => (j === i ? e.target.value : p)))}
            placeholder={i === 0 ? "21" : "15"}
            className={`${input} mt-0 text-center tabular-nums`}
          />
        </label>
      ))}

      {match.score && hasNextRound && (
        <p className="text-xs opacity-60">
          Kalau pemenangnya berubah, skor babak berikutnya yang terpengaruh akan dikosongkan.
        </p>
      )}

      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={close} disabled={pending} className={secondaryButton}>
          Batal
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </div>
    </form>
  );
}
