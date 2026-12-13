"use client";

import { useActionState, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { ConfirmDialog } from "@/app/components/confirm-dialog";
import { FormDialog } from "@/app/components/form-dialog";
import type { Player } from "@/lib/teams";
import { cancelSession } from "./actions";
import { FinishForm } from "./finish-form";
import { SessionForm, type SessionValues } from "./session-form";

type Props = {
  today: string;
  session: SessionValues;
  players: Player[];
  tournamentRunning: boolean;
};

const menuItem =
  "block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10";

// Menu titik tiga, hanya ditampilkan untuk pembuat jadwal
export function SessionMenu({ today, session, players, tournamentRunning }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLDialogElement>(null);
  const finishRef = useRef<HTMLDialogElement>(null);
  const deleteRef = useRef<HTMLDialogElement>(null);
  // Bertambah setiap pop-up dibuka, supaya isian form kembali ke awal
  const [openCount, setOpenCount] = useState(0);
  const [deleteState, deleteAction, deleting] = useActionState(
    () => cancelSession(session.id),
    null,
  );

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector("button")?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const openDialog = (dialog: HTMLDialogElement | null) => {
    // flushSync: form baru harus sudah terpasang sebelum pop-up dibuka,
    // supaya kolom pertamanya langsung mendapat fokus
    flushSync(() => {
      setOpen(false);
      setOpenCount((n) => n + 1);
    });
    // Supaya fokus kembali ke tombol titik tiga setelah pop-up ditutup
    buttonRef.current?.focus();
    dialog?.showModal();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll("button"));
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(current + step + items.length) % items.length].focus();
  };

  return (
    <>
      <div
        ref={rootRef}
        className="relative shrink-0"
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          aria-label="Menu jadwal"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="-mt-1 -mr-2 flex size-10 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <circle cx="10" cy="4" r="1.6" />
            <circle cx="10" cy="10" r="1.6" />
            <circle cx="10" cy="16" r="1.6" />
          </svg>
        </button>

        {open && (
          <div
            ref={menuRef}
            role="menu"
            aria-label="Menu jadwal"
            onKeyDown={onKeyDown}
            className="absolute top-full -right-2 z-10 w-48 cursor-default rounded-xl border border-black/10 bg-background p-1 shadow-lg dark:border-white/15"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => openDialog(editRef.current)}
              className={menuItem}
            >
              Edit jadwal
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openDialog(finishRef.current)}
              className={menuItem}
            >
              Akhiri permainan
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => openDialog(deleteRef.current)}
              className={`${menuItem} text-red-600 dark:text-red-400`}
            >
              Hapus jadwal
            </button>
          </div>
        )}
      </div>

      <FormDialog ref={editRef} title="Edit jadwal">
        <SessionForm key={openCount} today={today} session={session} />
      </FormDialog>

      <FormDialog ref={finishRef} title="Akhiri permainan">
        <FinishForm
          key={openCount}
          sessionId={session.id}
          players={players}
          tournamentRunning={tournamentRunning}
        />
      </FormDialog>

      <ConfirmDialog
        ref={deleteRef}
        title="Hapus jadwal ini?"
        description="Jadwal dan daftar peserta akan dihapus, dan tidak bisa dikembalikan."
        confirmLabel="Ya, hapus"
        pendingLabel="Menghapus…"
        action={deleteAction}
        pending={deleting}
        error={deleteState?.error}
      />
    </>
  );
}
