"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { DatePicker } from "@/app/components/date-picker";
import { useCloseFormDialog } from "@/app/components/form-dialog";
import { TimePicker } from "@/app/components/time-picker";
import { createSession, updateSession, type ActionState } from "./actions";
import { errorText, input, label, primaryButton, secondaryButton } from "./ui";

export type SessionValues = {
  id: string;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:MM"
  location: string;
  quota: number;
};

type Props = {
  today: string;
  // Diisi = edit jadwal ini, kosong = buat jadwal baru
  session?: SessionValues;
  showBankReminder?: boolean;
};

export function SessionForm({ today, session, showBankReminder = false }: Props) {
  const close = useCloseFormDialog();
  const [state, action, pending] = useActionState(
    async (prev: ActionState, formData: FormData) => {
      const result = session
        ? await updateSession(session.id, formData)
        : await createSession(prev, formData);
      if (!result?.error) close();
      return result;
    },
    null,
  );

  // Disimpan di state supaya isian tidak hilang kalau server menolak.
  // (React mengosongkan form setiap kali action selesai.)
  const [date, setDate] = useState(session?.date ?? "");
  const [time, setTime] = useState(session?.time ?? "");
  const [location, setLocation] = useState(session?.location ?? "");
  const [quota, setQuota] = useState(String(session?.quota ?? 8));

  return (
    <form action={action} noValidate className="mt-4 grid grid-cols-2 gap-3">
      <div className="col-span-2 sm:col-span-1">
        <DatePicker name="play_date" label="Tanggal" value={date} min={today} onChange={setDate} />
      </div>

      <div className="col-span-2 sm:col-span-1">
        <TimePicker name="start_time" label="Jam mulai" value={time} onChange={setTime} />
      </div>

      <label className="col-span-2">
        <span className={label}>Lokasi / lapangan</span>
        <input
          type="text"
          name="location"
          maxLength={100}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="mis. GOR Sumber Rejeki, Lapangan 2"
          className={input}
        />
      </label>

      <label className="col-span-2 sm:col-span-1">
        <span className={label}>Kuota pemain</span>
        <input
          type="number"
          name="quota"
          min={1}
          max={100}
          value={quota}
          onChange={(e) => setQuota(e.target.value)}
          className={input}
        />
      </label>

      {showBankReminder && (
        <p className="col-span-2 text-sm opacity-80">
          Nomor rekening kamu belum diisi.{" "}
          <Link href="/profile" className="text-emerald-600 underline underline-offset-2">
            Isi di Profil
          </Link>{" "}
          supaya yang ikut tahu harus transfer ke mana.
        </p>
      )}

      {state?.error && (
        <p role="alert" className={`col-span-2 ${errorText}`}>
          {state.error}
        </p>
      )}

      <div className="col-span-2 mt-2 grid grid-cols-2 gap-3">
        <button type="button" onClick={close} disabled={pending} className={secondaryButton}>
          Batal
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan…" : session ? "Simpan" : "Buat jadwal"}
        </button>
      </div>
    </form>
  );
}
