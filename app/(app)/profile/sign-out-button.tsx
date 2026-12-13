"use client";

import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";
import { disablePush } from "@/lib/push-client";

export function SignOutButton() {
  const [pending, startTransition] = useTransition();

  const onClick = () =>
    startTransition(async () => {
      // Supaya notifikasi akun ini tidak lagi masuk ke perangkat ini
      await disablePush().catch(console.error);
      await signOut();
    });

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={pending}
      className="self-center text-sm underline underline-offset-2 opacity-70 hover:opacity-100"
    >
      {pending ? "Keluar…" : "Keluar dari akun"}
    </button>
  );
}
