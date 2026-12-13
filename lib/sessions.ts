import { createClient } from "@/lib/supabase/server";

// Sesi yang sedang aktif (status open) beserta pembuat dan pesertanya.
// Database menjamin paling banyak hanya ada 1.
export async function getActiveSession() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .select(
      `id, play_date, start_time, location, quota, created_by, shuffle_seed,
       creator:profiles!sessions_created_by_fkey ( name ),
       tournament:tournaments ( teams, scores ),
       attendances ( user_id, joined_at, profile:profiles ( name ) )`,
    )
    .eq("status", "open")
    .order("joined_at", { referencedTable: "attendances", ascending: true })
    .maybeSingle();

  if (error) throw new Error(`Gagal memuat jadwal: ${error.message}`);
  return data;
}

export type ActiveSession = NonNullable<Awaited<ReturnType<typeof getActiveSession>>>;

// Semua sesi yang sudah ditutup, yang terbaru di atas.
export async function getFinishedSessions() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("sessions")
    .select(
      `id, play_date, start_time, location, total_cost, created_by,
       creator:profiles!sessions_created_by_fkey (
         name, bank:bank_accounts ( bank_name, account_number )
       ),
       tournament:tournaments ( teams, scores ),
       attendances ( user_id, joined_at, extra_cost, paid, profile:profiles ( name ) )`,
    )
    .eq("status", "finished")
    .order("play_date", { ascending: false })
    .order("start_time", { ascending: false })
    .order("joined_at", { referencedTable: "attendances", ascending: true });

  if (error) throw new Error(`Gagal memuat history: ${error.message}`);
  return data;
}

export type FinishedSession = Awaited<ReturnType<typeof getFinishedSessions>>[number];
