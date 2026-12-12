import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/auth/actions";
import { getCurrentUser } from "@/lib/auth";

const MENU = [
  { href: "/", label: "Jadwal" },
  { href: "/history", label: "History" },
] as const;

type Props = {
  active: (typeof MENU)[number]["href"];
};

export function Header({ active }: Props) {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="shrink-0 text-xl font-semibold">🏸 PB New Era</p>
        <Suspense>
          <UserMenu />
        </Suspense>
      </div>

      <nav
        aria-label="Menu utama"
        className="grid grid-cols-2 gap-1 rounded-xl bg-black/5 p-1 text-center text-sm font-medium dark:bg-white/10"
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

async function UserMenu() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-w-0 items-center gap-3 text-sm">
      <span className="truncate opacity-80">Halo, {user.name}</span>
      <form action={signOut}>
        <button
          type="submit"
          className="rounded-md border border-black/15 px-3 py-1.5 hover:bg-black/5 dark:border-white/20 dark:hover:bg-white/10"
        >
          Keluar
        </button>
      </form>
    </div>
  );
}
