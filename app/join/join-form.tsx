"use client";

import { useActionState, useState } from "react";
import { errorText, input, label, primaryButton } from "@/app/sessions/ui";
import { joinWithCode } from "./actions";

export function JoinForm() {
  const [state, action, pending] = useActionState(joinWithCode, null);
  // Di state supaya kodenya tidak hilang kalau ternyata salah ketik
  const [code, setCode] = useState("");

  return (
    <form action={action} noValidate className="flex flex-col gap-3">
      <label>
        <span className={label}>Kode undangan</span>
        <input
          type="text"
          name="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={50}
          className={`${input} text-center tracking-widest uppercase`}
        />
      </label>

      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Memeriksa…" : "Gabung"}
      </button>
    </form>
  );
}
