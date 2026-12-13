"use client";

import { useActionState, useRef } from "react";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { cancelTournament, startTournament } from "./actions";
import { errorText, primaryButton } from "./ui";

type StartProps = {
  sessionId: string;
  teamCount: number;
  // Nama pemain yang tidak dapat pasangan karena jumlahnya ganjil
  unpaired: string | null;
};

export function StartTournamentButton({ sessionId, teamCount, unpaired }: StartProps) {
  const [state, action, pending] = useActionState(() => startTournament(sessionId), null);

  return (
    <form action={action} className="flex flex-col gap-2">
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Memulai…" : "Mulai turnamen"}
      </button>
      <p className="text-center text-xs opacity-60">
        {teamCount} tim, sistem gugur. Tim dikunci sesuai pembagian ini.
        {unpaired && ` ${unpaired} belum dapat pasangan, jadi tidak ikut turnamen.`}
      </p>
      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}
    </form>
  );
}

export function CancelTournamentButton({ sessionId }: { sessionId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(() => cancelTournament(sessionId), null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="rounded-md border border-white/20 px-3 py-1.5 text-sm hover:bg-white/10"
      >
        Batalkan
      </button>
      <ConfirmDialog
        ref={dialogRef}
        title="Batalkan turnamen?"
        description="Bracket dan semua skornya akan dihapus. Setelah itu tim bisa diacak lagi."
        confirmLabel="Ya, batalkan"
        pendingLabel="Membatalkan…"
        action={action}
        pending={pending}
        error={state?.error}
      />
    </>
  );
}
