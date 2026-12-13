"use client";

import { useActionState, useState } from "react";
import { useCloseFormDialog } from "@/app/components/form-dialog";
import { costPerPerson, formatRupiah, parseRupiah } from "@/lib/format";
import type { Player } from "@/lib/teams";
import { finishSession, type ActionState } from "./actions";
import { errorText, input, label, primaryButton, secondaryButton } from "./ui";

type Props = {
  sessionId: string;
  players: Player[];
  tournamentRunning: boolean;
};

export function FinishForm({ sessionId, players, tournamentRunning }: Props) {
  const close = useCloseFormDialog();
  const [state, action, pending] = useActionState(
    async (_prev: ActionState, formData: FormData) => {
      const result = await finishSession(sessionId, formData);
      if (!result?.error) close();
      return result;
    },
    null,
  );
  // Di state supaya angkanya tidak hilang kalau server menolak
  const [totalCost, setTotalCost] = useState("");
  const [extras, setExtras] = useState<Record<string, string>>({});

  const total = parseRupiah(totalCost);
  const share = players.length ? costPerPerson(total, players.length) : 0;

  return (
    <form action={action} noValidate className="mt-4 flex flex-col gap-4">
      <label>
        <span className={label}>Total biaya (lapangan + kok)</span>
        <input
          type="text"
          inputMode="numeric"
          name="total_cost"
          autoComplete="off"
          value={totalCost}
          onChange={(e) => setTotalCost(e.target.value)}
          placeholder="mis. 150000"
          className={input}
        />
        <span className="mt-1 block text-xs opacity-60">
          Dibagi rata ke {players.length} orang{total > 0 && `, ${formatRupiah(share)} per orang`}.
        </span>
      </label>

      {players.length > 0 && (
        <fieldset>
          <legend className={label}>Tambahan per orang (kosongkan kalau tidak ada)</legend>
          <ul className="mt-2 flex flex-col gap-2">
            {players.map((p) => (
              <li key={p.id}>
                <label className="grid grid-cols-[1fr_7rem] items-center gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="block truncate">{p.name}</span>
                    <span className="block text-xs tabular-nums opacity-60">
                      Bayar {formatRupiah(share + parseRupiah(extras[p.id] ?? ""))}
                    </span>
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    name={`extra:${p.id}`}
                    autoComplete="off"
                    aria-label={`Tambahan untuk ${p.name}`}
                    value={extras[p.id] ?? ""}
                    onChange={(e) => setExtras((prev) => ({ ...prev, [p.id]: e.target.value }))}
                    placeholder="0"
                    className={`${input} mt-0 text-right tabular-nums`}
                  />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}

      {tournamentRunning && (
        <p className="text-sm text-amber-400">
          Turnamennya belum selesai. Setelah diakhiri, skornya tidak bisa diisi lagi.
        </p>
      )}

      <p className="text-xs opacity-60">
        Jadwal akan pindah ke History, dan biayanya tidak bisa diubah lagi.
      </p>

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
          {pending ? "Menyimpan…" : "Akhiri"}
        </button>
      </div>
    </form>
  );
}
