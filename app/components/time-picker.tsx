"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { Dropdown, useCloseDropdown } from "./dropdown";

// Pilihan jam: 05:00 sampai 23:30, setiap 30 menit
const FIRST_HOUR = 5;
const TIMES = Array.from({ length: (24 - FIRST_HOUR) * 2 }, (_, i) => {
  const hour = String(FIRST_HOUR + Math.floor(i / 2)).padStart(2, "0");
  return `${hour}:${i % 2 ? "30" : "00"}`;
});

// Posisi awal daftar kalau belum ada jam yang dipilih
const DEFAULT_TIME = "19:00";

type Props = {
  name: string;
  label: string;
  value: string; // "HH:MM"
  onChange: (time: string) => void;
};

export function TimePicker({ name, label, value, onChange }: Props) {
  return (
    <>
      <input type="hidden" name={name} value={value} />
      <Dropdown
        label={label}
        placeholder="Pilih jam"
        valueText={value && `${value} WIB`}
        panelClassName="inset-x-0 overflow-hidden"
      >
        <TimeList value={value} onSelect={onChange} />
      </Dropdown>
    </>
  );
}

function TimeList({ value, onSelect }: { value: string; onSelect: (time: string) => void }) {
  const close = useCloseDropdown();
  const listRef = useRef<HTMLDivElement>(null);

  // Saat dibuka, gulir ke jam terpilih tanpa menggeser halaman
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLButtonElement>("[data-initial]");
    if (!list || !item) return;
    list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
    item.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const items = Array.from(e.currentTarget.querySelectorAll("button"));
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    items[current + step]?.focus();
  };

  return (
    <div ref={listRef} onKeyDown={onKeyDown} className="relative max-h-56 overflow-y-auto p-1 [scrollbar-width:thin]">
      {TIMES.map((time) => {
        const selected = time === value;
        return (
          <button
            key={time}
            type="button"
            data-initial={time === (value || DEFAULT_TIME) || undefined}
            aria-pressed={selected}
            onClick={() => {
              onSelect(time);
              close();
            }}
            className={`block h-9 w-full rounded-lg px-3 text-left text-sm tabular-nums transition ${
              selected
                ? "bg-emerald-600 font-medium text-white"
                : "hover:bg-black/5 dark:hover:bg-white/10"
            }`}
          >
            {time}
          </button>
        );
      })}
    </div>
  );
}
