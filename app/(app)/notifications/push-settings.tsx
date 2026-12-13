"use client";

import { useEffect, useState } from "react";
import { card, errorText, primaryButton } from "@/app/sessions/ui";
import { disablePush, enablePush, getPushStatus, type PushStatus } from "@/lib/push-client";

const HELP: Record<PushStatus, string> = {
  on: "Aktif di perangkat ini.",
  off: "Dapat kabar jadwal baru dan pembayaran walau aplikasi sedang ditutup.",
  denied: "Notifikasi diblokir. Izinkan dulu lewat pengaturan browser atau HP untuk web ini.",
  install:
    "Di iPhone, pasang dulu aplikasinya: buka di Safari, tekan tombol Bagikan, lalu Tambah ke Layar Utama. Setelah itu buka dari ikonnya.",
  unsupported: "Browser ini tidak mendukung notifikasi.",
};

export function PushSettings() {
  const [status, setStatus] = useState<PushStatus | null>(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getPushStatus().then(setStatus, console.error);
  }, []);

  async function toggle() {
    setPending(true);
    setFailed(false);
    try {
      if (status === "on") {
        await disablePush();
        setStatus("off");
      } else {
        setStatus(await enablePush());
      }
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
    setPending(false);
  }

  return (
    <section className={card}>
      <h2 className="font-semibold">Notifikasi di HP</h2>
      {/* min-h: tinggi kartu tidak berubah saat statusnya selesai dicek */}
      <p className="mt-1 min-h-5 text-sm opacity-70">{status && HELP[status]}</p>
      {status === "off" && (
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          className={`mt-3 w-full ${primaryButton}`}
        >
          {pending ? "Mengaktifkan…" : "Aktifkan notifikasi"}
        </button>
      )}
      {status === "on" && (
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          className="mt-2 text-sm underline underline-offset-2 opacity-70 hover:opacity-100"
        >
          {pending ? "Mematikan…" : "Matikan"}
        </button>
      )}
      {failed && (
        <p role="alert" className={`mt-2 ${errorText}`}>
          Tidak berhasil. Silakan coba lagi.
        </p>
      )}
    </section>
  );
}
