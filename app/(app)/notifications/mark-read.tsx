"use client";

import { startTransition, useEffect } from "react";
import { markAllRead } from "./actions";

// Menandai semua sudah dibaca. Efeknya hanya jalan selagi tab Notifikasi terlihat.
export function MarkRead({ unread }: { unread: number }) {
  useEffect(() => {
    if (unread > 0) startTransition(() => markAllRead());
  }, [unread]);

  return null;
}
