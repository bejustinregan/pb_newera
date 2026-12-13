"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { syncPush } from "@/lib/push-client";
import { createClient } from "@/lib/supabase/client";

// Memuat ulang data halaman setiap kali ada perubahan dari siapa pun.
// Pesannya dikirim oleh trigger database (lihat migration "realtime").
export function LiveUpdates() {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let channel: RealtimeChannel | undefined;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Satu aksi bisa mengirim beberapa pesan sekaligus, cukup muat ulang sekali
    const refresh = () => {
      clearTimeout(timer);
      timer = setTimeout(() => router.refresh(), 50);
    };

    const start = async () => {
      // Channel-nya khusus anggota, jadi token login harus terpasang dulu
      await supabase.realtime.setAuth();
      if (stopped) return;
      channel = supabase
        .channel("club", { config: { private: true } })
        .on("broadcast", { event: "changed" }, refresh)
        .subscribe((status) => {
          // Baru tersambung, atau tersambung lagi setelah sinyal hilang:
          // ambil perubahan yang mungkin terlewat
          if (status === "SUBSCRIBED") refresh();
        });
    };
    start().catch(console.error);

    // HP memutus koneksi saat layar mati atau pindah aplikasi
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
      if (channel) supabase.removeChannel(channel);
    };
  }, [router]);

  useEffect(() => {
    syncPush().catch(console.error);
  }, []);

  return null;
}
