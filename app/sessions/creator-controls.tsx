"use client";

import { useActionState, useState } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { cancelSession, finishSession } from "./actions";
import { errorText, input, label, primaryButton } from "./ui";

type Props = {
  sessionId: string;
  attendeeCount: number;
};

// Hanya ditampilkan untuk pembuat sesi
export function CreatorControls({ sessionId, attendeeCount }: Props) {
  const [finishState, finishAction, finishing] = useActionState(finishSession, null);
  // Di state supaya angkanya tidak hilang kalau server menolak
  const [totalCost, setTotalCost] = useState("");
  const [cancelState, cancelAction, cancelling] = useActionState(
    () => cancelSession(sessionId),
    null,
  );

  return (
    <div className="flex flex-col gap-4 border-t border-black/10 pt-4 dark:border-white/15">
      <form action={finishAction} className="flex flex-col gap-2">
        <input type="hidden" name="session_id" value={sessionId} />
        <label>
          <span className={label}>Total biaya (lapangan + kok), diisi setelah main</span>
          <input
            type="text"
            inputMode="numeric"
            name="total_cost"
            required
            value={totalCost}
            onChange={(e) => setTotalCost(e.target.value)}
            placeholder="mis. 150000"
            className={input}
          />
        </label>
        <p className="text-xs opacity-60">
          Dibagi rata ke {attendeeCount} orang yang ikut.
        </p>
        {finishState?.error && <p className={errorText}>{finishState.error}</p>}
        <button type="submit" disabled={finishing} className={primaryButton}>
          {finishing ? "Menyimpan…" : "Simpan biaya & tutup sesi"}
        </button>
      </form>

      <ConfirmDialog
        triggerLabel="Batalkan jadwal"
        title="Batalkan jadwal ini?"
        description="Jadwal dan daftar peserta akan dihapus, dan tidak bisa dikembalikan."
        confirmLabel="Ya, batalkan"
        pendingLabel="Membatalkan…"
        action={cancelAction}
        pending={cancelling}
        error={cancelState?.error}
      />
    </div>
  );
}
