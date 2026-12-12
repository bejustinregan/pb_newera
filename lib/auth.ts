import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  name: string;
};

// Mengambil user yang sedang login beserta namanya dari tabel profiles.
// Mengembalikan null kalau belum login. Dibungkus cache() supaya dalam
// satu request database hanya ditanya sekali walau dipanggil berkali-kali.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, name")
    .eq("id", userId)
    .single();

  return profile ?? null;
});
