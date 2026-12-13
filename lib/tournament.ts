import type { Json } from "./database.types";
import type { Team } from "./teams";

export type Score = [number, number];
// Kunci = kode pertandingan: "<babak>-<urutan>", atau "third" untuk perebutan juara 3
export type Scores = Record<string, Score>;
export type Tournament = { teams: Team[]; scores: Scores };

// Kolom jsonb dari database. Isinya selalu ditulis oleh web ini.
export function readTournament(row: { teams: Json; scores: Json } | null): Tournament | null {
  return row as Tournament | null;
}

export type BracketMatch = {
  key: string;
  label: string;
  // null = masih menunggu pemenang babak sebelumnya
  teams: [Team | null, Team | null];
  score: Score | null;
  winner: 0 | 1 | null;
};

export type Bracket = {
  // null = tempat kosong, karena timnya langsung ke babak berikutnya
  rounds: { label: string; matches: (BracketMatch | null)[] }[];
  third: BracketMatch | null;
  // Juara 1, 2, dan 3. null = belum diketahui
  podium: (Team | null)[];
};

export const THIRD = "third";
export const MAX_POINT = 99;

// Sistem gugur. Tim 1 vs 2, 3 vs 4, dan seterusnya, sama seperti pembagian tim.
// Kalau jumlah tim bukan 2, 4, 8, ..., tim terakhir langsung ke babak kedua.
export function buildBracket({ teams, scores }: Tournament): Bracket {
  const roundCount = Math.ceil(Math.log2(teams.length));
  const firstSlots = 2 ** (roundCount - 1);
  const firstMatches = teams.length - firstSlots;

  const makeMatch = (key: string, label: string, a: Team | null, b: Team | null): BracketMatch => {
    const score = a && b ? (scores[key] ?? null) : null;
    return { key, label, teams: [a, b], score, winner: score && (score[0] > score[1] ? 0 : 1) };
  };

  // Pertandingan babak pertama disebar, supaya tim yang langsung lolos
  // tidak berkumpul di satu sisi bracket
  const played = new Set(spreadOrder(firstSlots).slice(0, firstMatches));
  let nextPair = 0;
  let nextBye = firstMatches * 2;

  const rounds: Bracket["rounds"] = [];
  let entrants: (Team | null)[] = [];
  for (let r = 0; r < roundCount; r++) {
    const label = roundLabel(r, roundCount);
    const slots = firstSlots / 2 ** r;
    const matches = Array.from({ length: slots }, (_, i) => {
      const name = slots === 1 ? label : `${label} ${i + 1}`;
      if (r > 0) return makeMatch(`${r}-${i}`, name, entrants[i * 2], entrants[i * 2 + 1]);
      if (!played.has(i)) return null;
      return makeMatch(`0-${i}`, name, teams[nextPair++], teams[nextPair++]);
    });
    entrants = matches.map((m) => (m ? winnerOf(m) : teams[nextBye++]));
    rounds.push({ label, matches });
  }

  const final = rounds[roundCount - 1].matches[0]!;
  const semis = roundCount > 1 ? rounds[roundCount - 2].matches : [];
  const losers = semis.flatMap((m) => (m ? [loserOf(m)] : []));
  // 3 tim: hanya ada 1 semifinal, jadi yang kalah otomatis juara 3
  const third =
    losers.length === 2 ? makeMatch(THIRD, "Perebutan juara 3", losers[0], losers[1]) : null;

  const podium = [winnerOf(final), loserOf(final)];
  if (third) podium.push(winnerOf(third));
  else if (losers.length === 1) podium.push(losers[0]);

  return { rounds, third, podium };
}

export function findMatch({ rounds, third }: Bracket, key: string) {
  const all = [...rounds.flatMap((r) => r.matches), third];
  return all.find((m) => m?.key === key) ?? null;
}

// Menyimpan skor satu pertandingan. Kalau pemenangnya berubah, lawan di babak
// berikutnya juga berubah, jadi skor yang sudah terisi di sana dikosongkan.
export function setScore(tournament: Tournament, match: BracketMatch, score: Score): Scores {
  const scores = { ...tournament.scores, [match.key]: score };
  const winner = score[0] > score[1] ? 0 : 1;
  if (match.key === THIRD || match.winner === null || match.winner === winner) return scores;

  let [round, index] = match.key.split("-").map(Number);
  const isFinal = 2 ** (round + 1) >= tournament.teams.length;
  if (isFinal) return scores;
  delete scores[THIRD];
  while (2 ** (round + 1) < tournament.teams.length) {
    round++;
    index = Math.floor(index / 2);
    delete scores[`${round}-${index}`];
  }
  return scores;
}

const winnerOf = (m: BracketMatch) => (m.winner === null ? null : m.teams[m.winner]);
const loserOf = (m: BracketMatch) => (m.winner === null ? null : m.teams[1 - m.winner]);

function roundLabel(round: number, roundCount: number) {
  return (
    ["Final", "Semifinal", "Perempat final"][roundCount - 1 - round] ?? `Babak ${round + 1}`
  );
}

// 4 -> [0, 2, 1, 3]: urutan mengisi yang selalu menyebar (slots = 1, 2, 4, 8, ...)
function spreadOrder(slots: number): number[] {
  if (slots === 1) return [0];
  const half = spreadOrder(slots / 2);
  return [...half.map((n) => n * 2), ...half.map((n) => n * 2 + 1)];
}
