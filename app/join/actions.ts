"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type JoinState = { error: string } | null;

export async function joinWithCode(_prev: JoinState, formData: FormData): Promise<JoinState> {
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "Kode undangan belum diisi." };

  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("join_with_code", { code });

  if (error) {
    console.error(error);
    return { error: "Terjadi kesalahan. Silakan coba lagi." };
  }
  if (result === "locked") {
    return { error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." };
  }
  if (result !== "ok") {
    return { error: "Kode undangan salah." };
  }

  revalidatePath("/", "layout");
  redirect("/");
}
