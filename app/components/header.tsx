import { Suspense } from "react";
import Link from "next/link";
import { LogoMark } from "@/app/components/logo";
import { requireMember } from "@/lib/auth";

const MENU = [
  { href: "/", label: "Jadwal" },
  { href: "/history", label: "History" },
  { href: "/leaderboard", label: "Leaderboard" },
] as const;

type Props = {
  active: (typeof MENU)[number]["href"] | "/profile";
};

export function Header({ active }: Props) {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="flex shrink-0 items-center gap-2 text-lg font-semibold">
          <LogoMark />
          PB New Era
        </p>
        <Suspense>
          <UserMenu active={active === "/profile"} />
        </Suspense>
      </div>

      <nav
        aria-label="Menu utama"
        className="grid grid-cols-3 gap-1 rounded-xl bg-black/5 p-1 text-center text-sm font-medium dark:bg-white/10"
      >
        {MENU.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            aria-current={href === active ? "page" : undefined}
            className={`rounded-lg py-2 transition ${
              href === active ? "bg-background shadow-sm" : "opacity-60 hover:opacity-100"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

async function UserMenu({ active }: { active: boolean }) {
  const user = await requireMember();

  return (
    <div className="flex min-w-0 items-center gap-3 text-sm">
      <span className="truncate opacity-80">Halo, {user.name}</span>
      <Link
        href="/profile"
        aria-current={active ? "page" : undefined}
        className={`rounded-md border px-3 py-1.5 hover:bg-black/5 dark:hover:bg-white/10 ${
          active ? "border-emerald-600" : "border-black/15 dark:border-white/20"
        }`}
      >
        Profil
      </Link>
    </div>
  );
}
