"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { normalizeUsername, usernameToEmail } from "@/lib/username";
import { errorText, input, label, primaryButton } from "@/app/sessions/ui";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dikirim langsung dari browser ke Supabase, supaya batas percobaan login
  // dihitung per orang, bukan digabung untuk semua pengguna web ini.
  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const username = normalizeUsername(String(form.get("username") ?? ""));
    const password = String(form.get("password") ?? "");
    if (!username || !password) {
      setError("Isi username dan password.");
      return;
    }

    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.signInWithPassword({
      email: usernameToEmail(username),
      password,
    });

    if (!error) {
      router.replace("/");
      // Buang halaman yang tersimpan dari sebelum login
      router.refresh();
      return;
    }
    setLoading(false);
    if (error.code === "invalid_credentials" || error.code === "validation_failed") {
      setError("Username atau password salah.");
    } else if (error.status === 429) {
      setError("Terlalu banyak percobaan. Coba lagi beberapa menit lagi.");
    } else {
      console.error(error);
      setError("Tidak bisa masuk. Cek koneksi internet lalu coba lagi.");
    }
  }

  return (
    // method="post": kalau JavaScript belum siap, password tidak muncul di alamat URL
    <form method="post" onSubmit={signIn} noValidate className="flex flex-col gap-4">
      <label>
        <span className={label}>Username</span>
        <input
          type="text"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className={input}
        />
      </label>
      <label>
        <span className={label}>Password</span>
        <input type="password" name="password" autoComplete="current-password" className={input} />
      </label>

      {error && (
        <p role="alert" className={errorText}>
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className={primaryButton}>
        {loading ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
