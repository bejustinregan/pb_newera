"use client";

import { useRef } from "react";
import { FormDialog } from "@/app/components/form-dialog";
import { SessionForm } from "./session-form";

type Props = {
  today: string;
  hasBankAccount: boolean;
};

// Tombol + yang melayang di pojok kanan bawah, tepat di atas menu bawah,
// sejajar dengan lebar konten
export function CreateSessionButton({ today, hasBankAccount }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-[calc(max(1rem,env(safe-area-inset-bottom))+5.25rem)] z-40 mx-auto flex w-full max-w-md justify-end px-4 sm:px-6">
        <button
          type="button"
          aria-label="Buat jadwal"
          onClick={() => dialogRef.current?.showModal()}
          className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:bg-emerald-700"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      <FormDialog ref={dialogRef} title="Buat jadwal">
        <SessionForm today={today} showBankReminder={!hasBankAccount} />
      </FormDialog>
    </>
  );
}
