"use client";

import { useSelectedLayoutSegment } from "next/navigation";

// Alamat halaman yang sedang dibuka, misalnya "/" atau "/history".
// Hanya untuk komponen yang dipasang di app/(app)/layout.tsx.
// Jangan pakai usePathname() di sana: HTML "/" yang dibuat ulang oleh Vercel bisa
// memakai alamat lain, sehingga tidak ada tab yang cocok dan halamannya kosong.
export function useActivePath() {
  return `/${useSelectedLayoutSegment() ?? ""}`;
}
