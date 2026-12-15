import { Suspense } from "react";
import { LogoMark } from "@/app/components/logo";
import { NavTabs, NotificationsLink, ProfileLink } from "@/app/components/nav-tabs";
import { requireMember } from "@/lib/auth";
import { countUnread } from "@/lib/notifications";

export function Header() {
  return (
    <>
      {/* min-h-10 = tinggi ikon profil, supaya halaman tidak bergeser saat ikonnya muncul */}
      <header className="flex min-h-10 items-center justify-between gap-3">
        <p className="flex shrink-0 items-center gap-2 text-lg font-semibold">
          <LogoMark />
          PB New Era
        </p>
        <Suspense>
          <UserMenu />
        </Suspense>
      </header>
      <NavTabs />
    </>
  );
}

async function UserMenu() {
  const user = await requireMember();
  const unread = await countUnread();

  return (
    <div className="flex min-w-0 items-center gap-2 text-sm">
      {/* Di HP yang sangat kecil tidak ada tempat untuk nama */}
      <span className="hidden truncate opacity-80 min-[375px]:inline">Halo, {user.name}</span>
      <NotificationsLink unread={unread} />
      <ProfileLink name={user.name} />
    </div>
  );
}
