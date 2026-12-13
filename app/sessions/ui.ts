// Kelas Tailwind yang dipakai berulang di halaman jadwal

export const card =
  "rounded-xl border border-black/10 bg-background p-4 shadow-lg shadow-black/10 dark:border-white/15";

export const label = "text-xs font-medium opacity-70";

// text-base (16px) di HP: di bawah itu iPhone otomatis men-zoom layar saat kolom ditekan
export const input =
  "mt-1 h-10 w-full rounded-lg border border-black/15 bg-transparent px-3 text-base outline-none sm:text-sm focus:border-emerald-600 dark:border-white/20";

export const primaryButton =
  "h-10 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60";

export const secondaryButton =
  "h-10 rounded-lg border border-black/15 px-4 text-sm font-medium transition hover:bg-black/5 disabled:opacity-60 dark:border-white/20 dark:hover:bg-white/10";

// Untuk tombol di luar kartu: alasnya pekat supaya terbaca di atas gambar latar
export const floatingButton =
  "h-10 rounded-lg border border-white/15 bg-background px-4 text-sm font-medium shadow-lg shadow-black/10 transition hover:brightness-125 disabled:opacity-60";

export const solidDangerButton =
  "h-10 rounded-lg bg-red-600 px-4 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-60";

export const errorText = "text-sm text-red-600 dark:text-red-400";
