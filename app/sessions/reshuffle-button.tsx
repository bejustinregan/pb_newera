"use client";

import { useActionState } from "react";
import { reshuffleTeams } from "./actions";
import { errorText } from "./ui";

export function ReshuffleButton({ sessionId }: { sessionId: string }) {
  const [state, action, pending] = useActionState(() => reshuffleTeams(sessionId), null);

  return (
    <form action={action} className="text-right">
      <button
        type="submit"
        disabled={pending}
        className="rounded-md border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10"
      >
        {pending ? "Mengacak…" : "Acak ulang"}
      </button>
      {state?.error && <p className={errorText}>{state.error}</p>}
    </form>
  );
}
