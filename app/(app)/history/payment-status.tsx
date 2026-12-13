"use client";

import { useActionState, useOptimistic } from "react";
import { remindUnpaid, setPaid } from "@/app/sessions/actions";
import { errorText, secondaryButton } from "@/app/sessions/ui";

type Props = {
  sessionId: string;
  userId: string;
  name: string;
  paid: boolean;
  isHost: boolean;
  isSelf: boolean;
};

// Status bayar satu orang. Peserta bisa menyatakan dirinya sudah bayar,
// pembuat jadwal bisa mengubah status siapa saja.
export function PaymentStatus({ sessionId, userId, name, paid, isHost, isSelf }: Props) {
  // Langsung berubah saat ditekan, dikembalikan kalau server menolak
  const [shown, setShown] = useOptimistic(paid);
  const [state, action, pending] = useActionState(() => {
    setShown(!shown);
    return setPaid(sessionId, userId, !shown);
  }, null);
  const canChange = isHost || (isSelf && !shown);

  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-x-3">
      <span className={`text-xs ${shown ? "text-emerald-400" : "text-amber-400"}`}>
        {shown ? "Sudah bayar" : "Belum bayar"}
      </span>
      {canChange && (
        <button
          type="submit"
          disabled={pending}
          aria-label={
            isHost ? `${shown ? "Batalkan status bayar" : "Tandai lunas"} ${name}` : undefined
          }
          className="py-1 text-xs font-medium underline underline-offset-2 disabled:opacity-60"
        >
          {isHost ? (shown ? "Batalkan" : "Tandai lunas") : "Saya sudah bayar"}
        </button>
      )}
      {state?.error && (
        <p role="alert" className={`w-full text-right ${errorText}`}>
          {state.error}
        </p>
      )}
    </form>
  );
}

// Untuk pembuat jadwal, selama masih ada yang belum bayar
export function RemindButton({ sessionId, count }: { sessionId: string; count: number }) {
  const [state, action, pending] = useActionState(() => remindUnpaid(sessionId), null);

  return (
    <form action={action} className="flex flex-col gap-2">
      <button type="submit" disabled={pending} className={secondaryButton}>
        {pending ? "Mengirim…" : `Ingatkan yang belum bayar (${count})`}
      </button>
      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}
      {state?.message && (
        <p role="status" className="text-sm text-emerald-400">
          {state.message}
        </p>
      )}
    </form>
  );
}
