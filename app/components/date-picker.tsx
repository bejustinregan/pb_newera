"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { formatDate, formatDateShort, formatMonth } from "@/lib/format";
import { Dropdown, useCloseDropdown } from "./dropdown";

const DAY_NAMES = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

type Props = {
  name: string;
  label: string;
  // Semua tanggal dalam format "YYYY-MM-DD"
  value: string;
  min: string;
  onChange: (date: string) => void;
};

export function DatePicker({ name, label, value, min, onChange }: Props) {
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Dropdown
        label={label}
        placeholder="Pilih tanggal"
        valueText={value && formatDateShort(value)}
        panelClassName="left-0 w-72 max-w-full p-3 sm:max-w-none"
      >
        <Calendar value={value} min={min} onSelect={onChange} />
      </Dropdown>
    </>
  );
}

type CalendarProps = {
  value: string;
  min: string;
  onSelect: (date: string) => void;
};

function Calendar({ value, min, onSelect }: CalendarProps) {
  const [month, setMonth] = useState((value || min).slice(0, 7)); // "YYYY-MM"
  const close = useCloseDropdown();
  const gridRef = useRef<HTMLDivElement>(null);

  // Saat dibuka, fokus ke tanggal terpilih atau hari ini
  useEffect(() => {
    gridRef.current
      ?.querySelector<HTMLButtonElement>("[data-initial]")
      ?.focus({ preventScroll: true });
  }, []);

  const [year, monthNumber] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  // Jumlah kotak kosong sebelum tanggal 1 (minggu dimulai hari Senin)
  const offset = (new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay() + 6) % 7;

  const moveMonth = (step: number) => {
    setMonth(new Date(Date.UTC(year, monthNumber - 1 + step, 1)).toISOString().slice(0, 7));
  };

  // Tombol panah keyboard: kiri/kanan = 1 hari, atas/bawah = 1 minggu
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!step) return;
    e.preventDefault();
    const days = Array.from(e.currentTarget.querySelectorAll("button"));
    const current = days.indexOf(document.activeElement as HTMLButtonElement);
    days[current + step]?.focus();
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <MonthButton
          label="Bulan sebelumnya"
          path="m10 4-4 4 4 4"
          disabled={month <= min.slice(0, 7)}
          onClick={() => moveMonth(-1)}
        />
        <p className="text-sm font-medium" aria-live="polite">
          {formatMonth(month)}
        </p>
        <MonthButton label="Bulan berikutnya" path="m6 4 4 4-4 4" onClick={() => moveMonth(1)} />
      </div>

      <div className="mt-2 grid grid-cols-7 text-center text-xs opacity-60" aria-hidden="true">
        {DAY_NAMES.map((day) => (
          <span key={day} className="py-1">
            {day}
          </span>
        ))}
      </div>

      <div ref={gridRef} onKeyDown={onKeyDown} className="grid grid-cols-7 gap-y-1">
        {Array.from({ length: daysInMonth }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const selected = date === value;
          const isToday = date === min;

          return (
            <button
              key={date}
              type="button"
              disabled={date < min}
              data-initial={date === (value || min) || undefined}
              aria-label={formatDate(date)}
              aria-pressed={selected}
              aria-current={isToday ? "date" : undefined}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              onClick={() => {
                onSelect(date);
                close();
              }}
              className={`mx-auto flex h-9 w-full max-w-9 items-center justify-center rounded-lg text-sm tabular-nums transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-30 ${
                selected
                  ? "bg-emerald-600 font-medium text-white"
                  : "enabled:hover:bg-black/5 dark:enabled:hover:bg-white/10"
              } ${isToday && !selected ? "font-semibold text-emerald-400" : ""}`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </>
  );
}

type MonthButtonProps = {
  label: string;
  path: string;
  disabled?: boolean;
  onClick: () => void;
};

function MonthButton({ label, path, disabled, onClick }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-lg transition enabled:hover:bg-black/5 disabled:opacity-30 dark:enabled:hover:bg-white/10"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d={path} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
