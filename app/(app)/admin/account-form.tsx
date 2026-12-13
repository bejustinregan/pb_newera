"use client";

import { useActionState, useState } from "react";
import { useCloseFormDialog } from "@/app/components/form-dialog";
import { errorText, input, label, primaryButton, secondaryButton } from "@/app/sessions/ui";
import { createAccount, updateAccount, type AccountState } from "./actions";

export type Account = {
  id: string;
  name: string;
  username: string | null;
  isAdmin: boolean;
};

// account kosong = buat akun baru
export function AccountForm({ account }: { account?: Account }) {
  const close = useCloseFormDialog();
  const [state, action, pending] = useActionState(
    async (_prev: AccountState, formData: FormData) => {
      const result = account
        ? await updateAccount(account.id, formData)
        : await createAccount(formData);
      if (!result?.error) close();
      return result;
    },
    null,
  );
  // Di state supaya isian tidak hilang kalau server menolak
  const [name, setName] = useState("");
  const [username, setUsername] = useState(account?.username ?? "");
  const [password, setPassword] = useState("");

  return (
    <form action={action} noValidate className="mt-4 flex flex-col gap-3">
      {!account && (
        <label>
          <span className={label}>Nama</span>
          <input
            type="text"
            name="name"
            maxLength={50}
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={input}
          />
        </label>
      )}
      <label>
        <span className={label}>Username</span>
        <input
          type="text"
          name="username"
          maxLength={20}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={input}
        />
      </label>
      <label>
        <span className={label}>
          {account?.username ? "Password baru (kosongkan kalau tidak diganti)" : "Password"}
        </span>
        {/* Sengaja terlihat: admin perlu memberikannya ke anggota */}
        <input
          type="text"
          name="password"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Minimal 8 karakter"
          className={input}
        />
      </label>

      {state?.error && (
        <p role="alert" className={errorText}>
          {state.error}
        </p>
      )}

      <div className="mt-2 grid grid-cols-2 gap-3">
        <button type="button" onClick={close} disabled={pending} className={secondaryButton}>
          Batal
        </button>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Menyimpan…" : account ? "Simpan" : "Buat akun"}
        </button>
      </div>
    </form>
  );
}
