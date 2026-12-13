import { createClient } from "@/lib/supabase/server";

export type BankAccount = {
  bank_name: string;
  account_number: string;
};

// Rekening milik user itu sendiri, atau null kalau belum diisi.
export async function getBankAccount(userId: string): Promise<BankAccount | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("bank_accounts")
    .select("bank_name, account_number")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat nomor rekening: ${error.message}`);
  return data;
}
