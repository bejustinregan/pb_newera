"use client";

import { useActionState } from "react";
import { joinSession, leaveSession } from "./actions";
import { errorText, primaryButton, secondaryButton } from "./ui";

type Props = {
  sessionId: string;
  joined: boolean;
  full: boolean;
};

export function JoinButton({ sessionId, joined, full }: Props) {
  const [state, action, pending] = useActionState(
    () => (joined ? leaveSession(sessionId) : joinSession(sessionId)),
    null,
  );

  return (
    <form action={action} className="flex flex-col gap-2">
      {joined ? (
        <button type="submit" disabled={pending} className={secondaryButton}>
          {pending ? "Memproses…" : "Batal ikut"}
        </button>
      ) : (
        <button type="submit" disabled={pending || full} className={primaryButton}>
          {full ? "Kuota penuh" : pending ? "Memproses…" : "Ikut main"}
        </button>
      )}
      {state?.error && <p className={errorText}>{state.error}</p>}
    </form>
  );
}
