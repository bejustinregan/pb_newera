"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  emailToUsername,
  isValidUsername,
  normalizeUsername,
  usernameToEmail,
} from "@/lib/username";

export type AccountState = { error?: string } | null;

const NO_KEY = "SUPABASE_SECRET_KEY belum diisi.";
const BAD_USERNAME =
  "Username harus 3 sampai 20 karakter: huruf, angka, titik, strip, atau garis bawah.";

function passwordError(password: string) {
  if (password.length < 8) return "Password minimal 8 karakter.";
  // Batas dari Supabase (bcrypt)
  if (new TextEncoder().encode(password).length > 72) return "Password terlalu panjang.";
  return null;
}

function authError(error: { code?: string; message: string }): AccountState {
  if (error.code === "email_exists" || error.code === "user_already_exists") {
    return { error: "Username sudah dipakai." };
  }
  if (error.code === "weak_password") return { error: "Password terlalu mudah ditebak." };
  console.error(error);
  return { error: "Terjadi kesalahan. Silakan coba lagi." };
}

export async function createAccount(formData: FormData): Promise<AccountState> {
  await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return { error: NO_KEY };

  const name = String(formData.get("name") ?? "").trim();
  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!name) return { error: "Nama belum diisi." };
  if (name.length > 50) return { error: "Nama terlalu panjang (maks. 50 huruf)." };
  if (!isValidUsername(username)) return { error: BAD_USERNAME };
  const badPassword = passwordError(password);
  if (badPassword) return { error: badPassword };

  // Profilnya dibuat otomatis oleh trigger database
  const { data, error } = await admin.auth.admin.createUser({
    email: usernameToEmail(username),
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  });
  if (error) return authError(error);

  const { error: memberError } = await admin.from("members").insert({ user_id: data.user.id });
  if (memberError) {
    // Jangan tinggalkan akun setengah jadi
    await admin.auth.admin.deleteUser(data.user.id);
    return authError(memberError);
  }

  revalidatePath("/admin");
  return null;
}

// Mengatur username, dan mengganti password kalau diisi
export async function updateAccount(userId: string, formData: FormData): Promise<AccountState> {
  await requireAdmin();
  const admin = createAdminClient();
  if (!admin) return { error: NO_KEY };

  const username = normalizeUsername(String(formData.get("username") ?? ""));
  const password = String(formData.get("password") ?? "");
  if (!isValidUsername(username)) return { error: BAD_USERNAME };

  const { data: current, error: loadError } = await admin.auth.admin.getUserById(userId);
  if (loadError) return authError(loadError);
  // Akun lama (Google) belum punya password
  if (!emailToUsername(current.user.email) && !password) return { error: "Password belum diisi." };
  if (password) {
    const badPassword = passwordError(password);
    if (badPassword) return { error: badPassword };
  }

  const { error } = await admin.auth.admin.updateUserById(userId, {
    email: usernameToEmail(username),
    email_confirm: true,
    ...(password && { password }),
  });
  if (error) return authError(error);

  revalidatePath("/admin");
  return null;
}
