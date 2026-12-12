"use client";

import { useActionState, useState } from "react";
import { DatePicker } from "@/app/components/date-picker";
import { TimePicker } from "@/app/components/time-picker";
import { createSession } from "./actions";
import { card, errorText, input, label, primaryButton } from "./ui";

export function CreateSessionForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(createSession, null);

  // Disimpan di state supaya isian tidak hilang kalau server menolak.
  // (React mengosongkan form setiap kali action selesai.)
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [location, setLocation] = useState("");
  const [quota, setQuota] = useState("8");

  return (
    <section className={card}>
      <h2 className="font-semibold">Belum ada jadwal</h2>
      <p className="mt-1 text-sm opacity-70">Buat jadwal main berikutnya.</p>

      <form action={action} className="mt-4 grid grid-cols-2 gap-3">
        <div className="col-span-2 sm:col-span-1">
          <DatePicker
            name="play_date"
            label="Tanggal"
            value={date}
            min={today}
            onChange={setDate}
          />
        </div>

        <div className="col-span-2 sm:col-span-1">
          <TimePicker name="start_time" label="Jam mulai" value={time} onChange={setTime} />
        </div>

        <label className="col-span-2">
          <span className={label}>Lokasi / lapangan</span>
          <input
            type="text"
            name="location"
            required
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
            required
            min={1}
            max={100}
            value={quota}
            onChange={(e) => setQuota(e.target.value)}
            className={input}
          />
        </label>

        {state?.error && (
          <p role="alert" className={`col-span-2 ${errorText}`}>
            {state.error}
          </p>
        )}

        <button type="submit" disabled={pending} className={`col-span-2 ${primaryButton}`}>
          {pending ? "Menyimpan…" : "Buat jadwal"}
        </button>
      </form>
    </section>
  );
}
