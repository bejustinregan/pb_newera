"use client";

import { useTransition } from "react";
import { signOut } from "@/app/auth/actions";
import { floatingButton } from "@/app/sessions/ui";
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
      className={floatingButton}
    >
      {pending ? "Keluar…" : "Keluar dari akun"}
    </button>
  );
}
