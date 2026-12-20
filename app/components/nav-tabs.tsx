"use client";

import Link from "next/link";
import { useActivePath } from "@/app/components/use-active-path";

const iconProps = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

const MENU = [
  {
    href: "/",
    label: "Jadwal",
    icon: (
      <svg {...iconProps}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    href: "/history",
    label: "History",
    icon: (
      <svg {...iconProps}>
        <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 7.5V12l3 2" />
      </svg>
    ),
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: (
      <svg {...iconProps}>
        <path d="M8 4h8v6a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 14v3M8.5 20.5h7M9.5 20.5c0-2 1-3.5 2.5-3.5s2.5 1.5 2.5 3.5" />
      </svg>
    ),
  },
];

// Menu utama ala aplikasi HP: melayang di bawah layar
export function NavTabs() {
  const pathname = useActivePath();
  const active = MENU.findIndex(({ href }) => href === pathname);

  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto max-w-md rounded-full border border-black/10 bg-background/80 p-1.5 shadow-lg shadow-black/30 backdrop-blur-xl dark:border-white/10">
        <div className="relative grid grid-cols-3 text-center text-[11px] font-medium">
          {/* Penanda tab aktif yang bergeser. Hilang di halaman di luar menu ini. */}
          <span
            aria-hidden="true"
            style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
            className={`absolute inset-y-0 left-0 w-1/3 rounded-full bg-black/5 transition duration-200 motion-reduce:transition-none dark:bg-white/10 ${
              active < 0 ? "opacity-0" : ""
            }`}
          />
          {MENU.map(({ href, label, icon }, i) => (
            <Link
              key={href}
              href={href}
              aria-current={i === active ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 rounded-full py-2 transition ${
                i === active ? "" : "opacity-60 hover:opacity-100"
              }`}
            >
              {icon}
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function NotificationsLink({ unread }: { unread: number }) {
  const active = useActivePath() === "/notifications";

  return (
    <Link
      href="/notifications"
      aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
      title="Notifikasi"
      aria-current={active ? "page" : undefined}
      className={`relative flex size-10 shrink-0 items-center justify-center rounded-full transition ${
        active ? "text-emerald-400" : "hover:bg-black/5 dark:hover:bg-white/10"
      }`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9M10 20a2.2 2.2 0 0 0 4 0" />
      </svg>
      {unread > 0 && (
        <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white tabular-nums">
          {unread > 9 ? "9+" : unread}
        </span>
      )}
    </Link>
  );
}

// Ikon profil: huruf pertama dari nama
export function ProfileLink({ name }: { name: string }) {
  const pathname = useActivePath();
  const active = pathname === "/profile" || pathname === "/admin";

  return (
    <Link
      href="/profile"
      aria-label="Profil"
      title="Profil"
      aria-current={pathname === "/profile" ? "page" : undefined}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-base font-semibold transition ${
        active
          ? "bg-emerald-600 text-white"
          : "bg-black/10 hover:bg-black/15 dark:bg-white/15 dark:hover:bg-white/25"
      }`}
    >
      {(Array.from(name.trim())[0] ?? "?").toUpperCase()}
    </Link>
  );
}
