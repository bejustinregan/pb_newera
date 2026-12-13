"use client";

import { useActionState, useState } from "react";
import { card, errorText, input, label, primaryButton } from "@/app/sessions/ui";
import type { BankAccount } from "@/lib/bank";
import { saveBankAccount } from "./actions";

export function BankForm({ account }: { account: BankAccount | null }) {
  const [state, action, pending] = useActionState(saveBankAccount, null);
  // Di state supaya isian tidak hilang kalau server menolak
  const [bankName, setBankName] = useState(account?.bank_name ?? "");
  const [accountNumber, setAccountNumber] = useState(account?.account_number ?? "");
  // Pesan hasil simpan disembunyikan lagi begitu isiannya diubah
  const [edited, setEdited] = useState(false);

  return (
    <section className={card}>
      <h2 className="font-semibold">Nomor rekening</h2>
      <p className="mt-1 text-sm opacity-70">
        Kalau kamu membuat jadwal, anggota lain akan transfer ke rekening ini.
      </p>

      <form
        action={action}
        onSubmit={() => setEdited(false)}
        noValidate
        className="mt-4 flex flex-col gap-3"
      >
        <label>
          <span className={label}>Bank / e-wallet</span>
          <input
            type="text"
            name="bank_name"
            maxLength={30}
            autoComplete="off"
            value={bankName}
            onChange={(e) => {
              setBankName(e.target.value);
              setEdited(true);
            }}
            placeholder="mis. BCA"
            className={input}
          />
        </label>

        <label>
          <span className={label}>Nomor rekening</span>
          <input
            type="text"
            inputMode="numeric"
            name="account_number"
            maxLength={30}
            autoComplete="off"
            value={accountNumber}
            onChange={(e) => {
              setAccountNumber(e.target.value);
              setEdited(true);
            }}
            placeholder="mis. 1234567890"
            className={`${input} tabular-nums`}
          />
        </label>

        {!edited && state?.error && (
          <p role="alert" className={errorText}>
            {state.error}
          </p>
        )}
        {!edited && state?.message && (
          <p role="status" className="text-sm text-emerald-400">
            {state.message}
          </p>
        )}

        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan…" : "Simpan"}
        </button>
      </form>
    </section>
  );
}
