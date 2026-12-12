import { createClient } from "@/lib/supabase/server";

// Sesi yang sedang aktif (status open) beserta pembuat dan pesertanya.
// Database menjamin paling banyak hanya ada 1.
export async function getActiveSession() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .select(
      `id, play_date, start_time, location, quota, created_by,
       creator:profiles!sessions_created_by_fkey ( name ),
       attendances ( user_id, joined_at, profile:profiles ( name ) )`,
    )
    .eq("status", "open")
    .order("joined_at", { referencedTable: "attendances", ascending: true })
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat jadwal: ${error.message}`);
  return data;
}

export type ActiveSession = NonNullable<Awaited<ReturnType<typeof getActiveSession>>>;
