export type Player = { id: string; name: string };
export type Team = [Player, Player];
export type Match = { teamA: Team; teamB: Team };

type SessionRow = {
  id: string;
  shuffle_seed: number;
  attendances: { user_id: string; profile: { name: string } | null }[];
};

export function sessionPlayers({ attendances }: SessionRow): Player[] {
  return attendances.map((a) => ({ id: a.user_id, name: a.profile?.name ?? "-" }));
}

export const shuffleKey = ({ id, shuffle_seed }: SessionRow) => `${id}:${shuffle_seed}`;

// Membagi pemain menjadi pertandingan 2 lawan 2. Yang tersisa menunggu giliran.
// Hasilnya selalu sama untuk seedText dan pemain yang sama,
// jadi semua orang melihat pembagian yang sama.
export function makeMatches(players: Player[], seedText: string) {
  const random = seededRandom(seedText);
  const shuffled = [...players].sort((a, b) => (a.id < b.id ? -1 : 1));
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // Semua pasangan, termasuk yang menunggu giliran. Dipakai untuk turnamen.
  const teams: Team[] = [];
  for (let i = 0; i + 1 < shuffled.length; i += 2) teams.push([shuffled[i], shuffled[i + 1]]);

  const matches: Match[] = [];
  while (shuffled.length >= 4) {
    const [a, b, c, d] = shuffled.splice(0, 4);
    matches.push({ teamA: [a, b], teamB: [c, d] });
  }
  return { matches, waiting: shuffled, teams };
}

// Pengganti Math.random() yang urutannya ditentukan oleh teks (FNV-1a + mulberry32)
function seededRandom(text: string) {
  let state = 2166136261;
  for (const char of text) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
