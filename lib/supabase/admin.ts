import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// Client dengan akses penuh: melewati semua Row Level Security.
// Hanya untuk halaman admin, dan selalu panggil requireAdmin() sebelumnya.
// null = SUPABASE_SECRET_KEY belum diisi.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) return null;

  return createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
