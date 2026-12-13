"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FormDialog } from "@/app/components/form-dialog";
import { primaryButton } from "@/app/sessions/ui";
import { AccountForm, type Account } from "./account-form";

export function AccountDialog({ account }: { account?: Account }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Bertambah setiap pop-up dibuka, supaya isian form kembali ke awal
  const [openCount, setOpenCount] = useState(0);

  const open = () => {
    flushSync(() => setOpenCount((n) => n + 1));
    dialogRef.current?.showModal();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={account && `Atur akun ${account.name}`}
        className={
          account
            ? "shrink-0 rounded-md border border-black/15 px-3 py-1.5 text-sm hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
            : primaryButton
        }
      >
        {account ? "Atur" : "Buat akun"}
      </button>
      <FormDialog ref={dialogRef} title={account ? `Akun ${account.name}` : "Buat akun"}>
        <AccountForm key={openCount} account={account} />
      </FormDialog>
    </>
  );
}
