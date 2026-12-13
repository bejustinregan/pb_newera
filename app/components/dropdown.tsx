"use client";

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { input, label as labelClass } from "@/app/sessions/ui";

const CloseContext = createContext<() => void>(() => {});

// Dipakai isi panel untuk menutup dropdown setelah user memilih
export const useCloseDropdown = () => useContext(CloseContext);

type Props = {
  label: string;
  placeholder: string;
  // Teks pilihan saat ini, kosong kalau belum memilih
  valueText: string;
  panelClassName?: string;
  children: ReactNode;
};

// Kotak input yang membuka panel di bawahnya.
// Dipakai oleh DatePicker dan TimePicker.
export function Dropdown({ label, placeholder, valueText, panelClassName = "", children }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Tutup kalau user klik di luar
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          // Kalau ada di dalam pop-up, jangan ikut menutup pop-up-nya
          e.preventDefault();
          close();
        }
      }}
      onBlur={(e) => {
        // Tutup kalau fokus keyboard pindah ke luar
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <span id={`${id}-label`} className={labelClass}>
        {label}
      </span>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => setOpen((v) => !v)}
        className={`${input} flex items-center justify-between gap-2 text-left`}
      >
        <span id={`${id}-value`} className={valueText ? "truncate" : "truncate opacity-50"}>
          {valueText || placeholder}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          className={`shrink-0 opacity-60 transition ${open ? "rotate-180" : ""}`}
        >
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          role="dialog"
          aria-labelledby={`${id}-label`}
          className={`absolute top-full z-10 mt-1 rounded-xl border border-black/10 bg-background shadow-lg dark:border-white/15 ${panelClassName}`}
        >
          <CloseContext value={close}>{children}</CloseContext>
        </div>
      )}
    </div>
  );
}
