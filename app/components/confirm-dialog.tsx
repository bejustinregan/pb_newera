"use client";

import { useId, useLayoutEffect, type RefObject } from "react";
import { errorText, secondaryButton, solidDangerButton } from "@/app/sessions/ui";

type Props = {
  // Dibuka dari luar dengan ref.current.showModal()
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  description: string;
  confirmLabel: string;
  pendingLabel: string;
  action: () => void;
  pending: boolean;
  error?: string;
};

// Pop-up konfirmasi sebelum menjalankan action.
// Memakai elemen <dialog>: fokus keyboard dan tombol Esc sudah diurus browser,
// tampilannya kita atur sendiri.
export function ConfirmDialog({
  ref,
  title,
  description,
  confirmLabel,
  pendingLabel,
  action,
  pending,
  error,
}: Props) {
  const titleId = useId();
  const descriptionId = useId();

  // Next.js menyimpan state halaman saat pindah halaman, jadi pop-up
  // harus ditutup supaya tidak masih terbuka saat user kembali.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  const close = () => {
    if (!pending) ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(e) => {
        // Tombol Esc: jangan ditutup selagi proses berjalan
        if (pending) e.preventDefault();
      }}
      onClick={(e) => {
        // Klik di area gelap di luar kotak
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto w-[calc(100%-3rem)] max-w-sm rounded-2xl border border-black/10 bg-background p-0 text-foreground cursor-default shadow-xl backdrop:bg-black/60 dark:border-white/15"
    >
      <form action={action} className="flex flex-col gap-4 p-5">
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <p id={descriptionId} className="mt-1 text-sm opacity-70">
            {description}
          </p>
        </div>

        {error && (
          <p role="alert" className={errorText}>
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/* Ditaruh pertama supaya pilihan aman yang mendapat fokus */}
          <button type="button" onClick={close} disabled={pending} className={secondaryButton}>
            Tidak
          </button>
          <button type="submit" disabled={pending} className={solidDangerButton}>
            {pending ? pendingLabel : confirmLabel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
