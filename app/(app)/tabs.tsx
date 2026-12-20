"use client";

import { Activity, useLayoutEffect, type ReactNode } from "react";
import { useActivePath } from "@/app/components/use-active-path";

// Menampilkan panel sesuai alamat halaman. Panel lain tetap ada tapi disembunyikan.
export function Tabs({ panels }: { panels: Record<string, ReactNode> }) {
  const pathname = useActivePath();

  // Semua tab berbagi satu halaman, jadi posisi gulir diatur ulang sendiri
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return Object.entries(panels).map(([href, panel]) => (
    <Activity key={href} mode={href === pathname ? "visible" : "hidden"}>
      <div className="flex flex-col gap-6">{panel}</div>
    </Activity>
  ));
}
