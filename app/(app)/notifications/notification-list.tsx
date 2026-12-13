import Link from "next/link";
import { card } from "@/app/sessions/ui";
import { formatDateTime } from "@/lib/format";
import type { NotificationItem } from "@/lib/notifications";

export function NotificationList({ items }: { items: NotificationItem[] }) {
  return (
    <section className={card}>
      <h2 className="font-semibold">Notifikasi</h2>
      {items.length === 0 ? (
        <p className="mt-1 text-sm opacity-70">
          Belum ada. Jadwal baru dan kabar pembayaran akan muncul di sini.
        </p>
      ) : (
        <ul className="mt-2 flex flex-col divide-y divide-black/10 text-sm dark:divide-white/15">
          {items.map((item) => (
            <li key={item.id}>
              <Link href={item.url} className="block py-3 hover:opacity-80">
                <span className="block font-medium break-words">{item.title}</span>
                <span className="mt-0.5 block break-words opacity-70">{item.body}</span>
                <span className="mt-1 block text-xs opacity-50">
                  {formatDateTime(item.createdAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
