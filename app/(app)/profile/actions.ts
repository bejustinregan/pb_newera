"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type BankState = { error?: string; message?: string } | null;

export async function saveBankAccount(_prev: BankState, formData: FormData): Promise<BankState> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return { error: "Silakan login dulu." };

  const bankName = String(formData.get("bank_name") ?? "").trim();
  // Terima "1234-5678-90" atau "1234 5678 90"
  const accountNumber = String(formData.get("account_number") ?? "").replace(/[\s.-]/g, "");

  // Dua-duanya dikosongkan = hapus rekening
  if (!bankName && !accountNumber) {
    const { data: deleted, error } = await supabase
      .from("bank_accounts")
      .delete()
      .eq("user_id", userId)
      .select("user_id");
    if (error) return failed(error);
    if (!deleted.length) return { error: "Nama bank dan nomor rekening belum diisi." };
    return done("Nomor rekening dihapus.");
  }

  if (!bankName) return { error: "Nama bank belum diisi." };
  if (bankName.length > 30) return { error: "Nama bank terlalu panjang (maks. 30 huruf)." };
  if (!accountNumber) return { error: "Nomor rekening belum diisi." };
  if (!/^[0-9]{5,20}$/.test(accountNumber)) {
    return { error: "Nomor rekening harus 5 sampai 20 angka." };
  }

  // user_id diisi otomatis oleh database dari akun yang login
  const { error } = await supabase
    .from("bank_accounts")
    .upsert({ bank_name: bankName, account_number: accountNumber });
  if (error) return failed(error);
  return done("Tersimpan.");
}

function failed(error: { message: string }): BankState {
  console.error(error);
  return { error: "Terjadi kesalahan. Silakan coba lagi." };
}

function done(message: string): BankState {
  // Rekening juga tampil di jadwal & history
  revalidatePath("/", "layout");
  return { message };
}
