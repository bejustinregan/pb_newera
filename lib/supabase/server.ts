import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "@/lib/database.types";

// Dipakai di Server Component, Server Action, dan Route Handler.
// Buat client baru di setiap request, jangan disimpan di variabel global.
export async function createClient() {
  const cookieStore = await cookies();

  // Supabase membaca jam saat ini untuk mengecek masa berlaku login, jadi
  // kode setelah ini harus jalan saat request, bukan saat prerender.
  await io();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Dipanggil dari Server Component (cookie tidak bisa diubah di sana).
            // Aman diabaikan karena proxy.ts yang memperbarui sesi login.
          }
        },
      },
    },
  );
}
