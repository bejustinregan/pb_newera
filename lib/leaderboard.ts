import { createClient } from "@/lib/supabase/server";

export type Standing = {
  userId: string;
  name: string;
  played: number;
  // Jumlah main yang sama = peringkat sama (1, 1, 3, ...)
  rank: number;
};

// Anggota yang paling sering main, dihitung dari sesi yang sudah selesai.
export async function getLeaderboard(): Promise<Standing[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("leaderboard")
    .select("user_id, name, played")
    .order("played", { ascending: false })
    .order("name");

  if (error) throw new Error(`Gagal memuat leaderboard: ${error.message}`);
  return rankPlayers(
    data.map((row) => ({
      userId: row.user_id ?? "",
      name: row.name ?? "-",
      played: row.played ?? 0,
    })),
  );
}

// players harus sudah urut dari yang paling sering main
export function rankPlayers(players: Omit<Standing, "rank">[]): Standing[] {
  return players.map((player) => ({
    ...player,
    rank: players.findIndex((p) => p.played === player.played) + 1,
  }));
}
