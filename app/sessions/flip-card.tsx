"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { card } from "./ui";

type Props = {
  front: ReactNode;
  back: ReactNode;
  // Tulisan tombol untuk membuka sisi belakang
  backLabel: string;
};

const side = `${card} flex min-w-0 flex-col gap-4 [grid-area:1/1] backface-hidden`;
const flipButton =
  "mt-auto self-center text-xs underline underline-offset-2 opacity-60 hover:opacity-100";

// Kartu dua sisi. Tekan di mana saja untuk membalik, kecuali di tombol, menu, dan pop-up.
export function FlipCard({ front, back, backLabel }: Props) {
  const [flipped, setFlipped] = useState(false);
  const flip = () => setFlipped((v) => !v);

  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, a, input, label, dialog, [role=menu]")) return;
    // Sedang memilih teks, bukan menekan kartu
    if (window.getSelection()?.toString()) return;
    flip();
  };

  return (
    <div className="perspective-[1200px]">
      <div
        onClick={onClick}
        className={`grid cursor-pointer grid-cols-1 transition-transform duration-500 transform-3d motion-reduce:transition-none ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* inert: sisi yang tidak terlihat tidak bisa diklik atau difokus */}
        <section inert={flipped} className={side}>
          {front}
          <button type="button" onClick={flip} className={flipButton}>
            {backLabel}
          </button>
        </section>
        <section inert={!flipped} className={`${side} rotate-y-180`}>
          {back}
          <button type="button" onClick={flip} className={flipButton}>
            Kembali ke jadwal
          </button>
        </section>
      </div>
    </div>
  );
}
