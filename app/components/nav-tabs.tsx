"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/", label: "Jadwal" },
  { href: "/history", label: "History" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function NavTabs() {
  const pathname = usePathname();
  const active = MENU.findIndex(({ href }) => href === pathname);

  return (
    <nav
      aria-label="Menu utama"
      className="rounded-xl bg-black/5 p-1 text-center text-sm font-medium dark:bg-white/10"
    >
      <div className="relative grid grid-cols-3">
        {/* Penanda tab aktif yang bergeser. Hilang di halaman di luar menu ini. */}
        <span
          aria-hidden="true"
          style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
          className={`absolute inset-y-0 left-0 w-1/3 rounded-lg bg-background shadow-sm transition duration-200 motion-reduce:transition-none ${
            active < 0 ? "opacity-0" : ""
          }`}
        />
        {MENU.map(({ href, label }, i) => (
          <Link
            key={href}
            href={href}
            aria-current={i === active ? "page" : undefined}
            className={`relative rounded-lg py-2 transition ${
              i === active ? "" : "opacity-60 hover:opacity-100"
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function NotificationsLink({ unread }: { unread: number }) {
  const active = usePathname() === "/notifications";

  return (
    <Link
      href="/notifications"
      aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : "Notifikasi"}
      title="Notifikasi"
      aria-current={active ? "page" : undefined}
      className={`relative flex size-10 shrink-0 items-center justify-center rounded-full transition ${
        active ? "text-emerald-600" : "hover:bg-black/5 dark:hover:bg-white/10"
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
  const pathname = usePathname();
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
