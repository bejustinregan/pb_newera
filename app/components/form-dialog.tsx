"use client";

import {
  createContext,
  useContext,
  useId,
  useLayoutEffect,
  type ReactNode,
  type RefObject,
} from "react";

const CloseContext = createContext<() => void>(() => {});

// Dipakai isi pop-up untuk menutup dirinya (tombol Batal, atau setelah tersimpan)
export const useCloseFormDialog = () => useContext(CloseContext);

type Props = {
  // Dibuka dari luar dengan ref.current.showModal()
  ref: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
};

// Pop-up berisi form.
// Klik di luar kotak sengaja tidak menutup pop-up, supaya isian tidak hilang
// saat user hanya ingin menutup kalender atau daftar jam.
export function FormDialog({ ref, title, children }: Props) {
  const titleId = useId();

  // Next.js menyimpan state halaman saat pindah halaman, jadi pop-up
  // harus ditutup supaya tidak masih terbuka saat user kembali.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, [ref]);

  const close = () => ref.current?.close();

  return (
    /* Dialog-nya selebar layar dan bisa digulir; kotaknya di dalam.
       Dengan begitu kalender tidak terpotong walau layarnya pendek.
       pointer-events-auto: pop-up tetap bisa diklik walau pembungkusnya tidak. */
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="pointer-events-auto m-0 h-dvh max-h-none w-full max-w-none cursor-default overflow-y-auto bg-transparent p-0 text-foreground backdrop:bg-black/60"
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-sm rounded-2xl border border-black/10 bg-background p-5 shadow-xl dark:border-white/15">
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          <CloseContext value={close}>{children}</CloseContext>
        </div>
      </div>
    </dialog>
  );
}
