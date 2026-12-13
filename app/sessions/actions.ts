"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { parseRupiah, todayInJakarta } from "@/lib/format";
import { deliverNotifications } from "@/lib/push";
import { getActiveSession } from "@/lib/sessions";
import { makeMatches, sessionPlayers, shuffleKey } from "@/lib/teams";
import { buildBracket, findMatch, MAX_POINT, readTournament, setScore } from "@/lib/tournament";

// Semua aturan penting (1 sesi aktif, kuota, hanya pembuat yang bisa
// menutup sesi) dipaksa di database. Cek di sini hanya supaya pesan
// error-nya lebih jelas untuk user.

export type ActionState = { error?: string; message?: string } | null;

const MAX_COST = 100_000_000;

type DbError = { code?: string; message: string };

function errorMessage(error: DbError, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
  switch (error.code) {
    case "P0001": // pesan dari trigger database (sudah bahasa Indonesia)
      return error.message;
    case "42501": // ditolak Row Level Security
      return "Kamu tidak punya izin untuk melakukan ini.";
    default:
      console.error(error);
      return fallback;
  }
}

async function getUserId() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return { supabase, userId: data?.claims?.sub ?? null };
}

function done() {
  // Kirim notifikasi ke HP setelah jawaban untuk user selesai, supaya tidak menunggu
  after(deliverNotifications);
  // Segarkan semua halaman (jadwal & history)
  revalidatePath("/", "layout");
  return null;
}

type SessionInput = {
  play_date: string;
  start_time: string;
  location: string;
  quota: number;
};

// Dipakai saat membuat dan mengedit. Mengembalikan teks error kalau ada yang salah.
// currentDate = tanggal yang sudah tersimpan; boleh tetap dipakai walau sudah lewat.
function readSessionForm(formData: FormData, currentDate?: string): SessionInput | string {
  const playDate = String(formData.get("play_date") ?? "");
  const startTime = String(formData.get("start_time") ?? "");
  const location = String(formData.get("location") ?? "").trim();
  const quota = Number(formData.get("quota"));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(playDate)) return "Tanggal belum diisi.";
  if (playDate < todayInJakarta() && playDate !== currentDate) {
    return "Tanggal tidak boleh di masa lalu.";
  }
  if (!/^\d{2}:\d{2}$/.test(startTime)) return "Jam belum diisi.";
  if (!location) return "Lokasi belum diisi.";
  if (location.length > 100) return "Lokasi terlalu panjang (maks. 100 huruf).";
  if (!Number.isInteger(quota) || quota < 1 || quota > 100) {
    return "Kuota harus angka 1 sampai 100.";
  }
  return { play_date: playDate, start_time: startTime, location, quota };
}

// ---------- Buat sesi ----------
export async function createSession(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const values = readSessionForm(formData);
  if (typeof values === "string") return { error: values };

  const { data: session, error } = await supabase
    .from("sessions")
    .insert(values)
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { error: "Sudah ada jadwal aktif. Tunggu sampai jadwal itu selesai." };
    }
    return { error: errorMessage(error) };
  }

  // Pembuat sesi otomatis ikut main
  await supabase.from("attendances").insert({ session_id: session.id });

  return done();
}

// ---------- Ikut / batal ikut ----------
export async function joinSession(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { error } = await supabase.from("attendances").insert({ session_id: sessionId });
  if (error && error.code !== "23505") {
    // 23505 = sudah terdaftar, anggap berhasil
    return { error: errorMessage(error) };
  }
  return done();
}

export async function leaveSession(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { error } = await supabase
    .from("attendances")
    .delete()
    .eq("session_id", sessionId)
    .eq("user_id", userId);

  if (error) return { error: errorMessage(error) };
  return done();
}

// ---------- Khusus pembuat sesi ----------
export async function updateSession(sessionId: string, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { data: current, error: loadError } = await supabase
    .from("sessions")
    .select("play_date")
    .eq("id", sessionId)
    .eq("status", "open")
    .maybeSingle();
  if (loadError) return { error: errorMessage(loadError) };
  if (!current) return { error: "Jadwal ini sudah ditutup atau dibatalkan." };

  const values = readSessionForm(formData, current.play_date);
  if (typeof values === "string") return { error: values };

  const { data, error } = await supabase
    .from("sessions")
    .update(values)
    .eq("id", sessionId)
    .eq("status", "open")
    .select("id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa mengubah jadwal." };
  return done();
}

export async function finishSession(sessionId: string, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const totalCost = parseRupiah(String(formData.get("total_cost") ?? ""));
  if (totalCost <= 0) return { error: "Isi total biaya terlebih dulu." };
  if (totalCost > MAX_COST) return { error: "Total biaya terlalu besar." };

  // Kolom "extra:<user_id>" = tambahan untuk orang itu
  const extras: Record<string, number> = {};
  for (const [name, value] of formData) {
    if (!name.startsWith("extra:")) continue;
    const amount = parseRupiah(String(value));
    if (amount > MAX_COST) return { error: "Biaya tambahan terlalu besar." };
    if (amount > 0) extras[name.slice("extra:".length)] = amount;
  }

  const { error } = await supabase.rpc("finish_session", {
    p_session_id: sessionId,
    p_total_cost: totalCost,
    p_extras: extras,
  });

  if (error) return { error: errorMessage(error) };
  return done();
}

// ---------- Status bayar ----------
export async function setPaid(
  sessionId: string,
  userId: string,
  paid: boolean,
): Promise<ActionState> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("set_paid", {
    p_session_id: sessionId,
    p_user_id: userId,
    p_paid: paid,
  });

  if (error) return { error: errorMessage(error) };
  return done();
}

export async function remindUnpaid(sessionId: string): Promise<ActionState> {
  const supabase = await createClient();

  const { error } = await supabase.rpc("remind_unpaid", { p_session_id: sessionId });

  if (error) return { error: errorMessage(error) };
  done();
  return { message: "Pengingat terkirim." };
}

// ---------- Khusus pembuat sesi (lanjutan) ----------
export async function reshuffleTeams(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { data, error } = await supabase
    .from("sessions")
    .update({ shuffle_seed: Math.floor(Math.random() * 2 ** 31) })
    .eq("id", sessionId)
    .eq("status", "open")
    .select("id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa mengacak tim." };
  return done();
}

export async function cancelSession(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { data, error } = await supabase
    .from("sessions")
    .delete()
    .eq("id", sessionId)
    .select("id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa menghapus jadwal." };
  return done();
}

// ---------- Turnamen (khusus pembuat jadwal) ----------
export async function startTournament(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  // Tim dihitung ulang di server dari data terbaru, bukan dikirim dari HP
  const session = await getActiveSession();
  if (session?.id !== sessionId) return { error: "Jadwal ini sudah ditutup atau dibatalkan." };
  const { teams } = makeMatches(sessionPlayers(session), shuffleKey(session));
  if (teams.length < 2) return { error: "Butuh minimal 4 pemain untuk turnamen." };

  const { error } = await supabase.from("tournaments").insert({ session_id: sessionId, teams });

  if (error && error.code !== "23505") {
    // 23505 = sudah dimulai, anggap berhasil
    return { error: errorMessage(error) };
  }
  return done();
}

export async function saveScore(
  sessionId: string,
  matchKey: string,
  formData: FormData,
): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const points = [formData.get("a"), formData.get("b")].map((value) => {
    const text = String(value ?? "").trim();
    return /^\d{1,2}$/.test(text) ? Number(text) : null;
  });
  const [a, b] = points;
  if (a === null || b === null) return { error: `Isi kedua skor dengan angka 0 sampai ${MAX_POINT}.` };
  if (a === b) return { error: "Skor tidak boleh seri, harus ada yang menang." };

  const { data: row, error: loadError } = await supabase
    .from("tournaments")
    .select("teams, scores")
    .eq("session_id", sessionId)
    .maybeSingle();
  if (loadError) return { error: errorMessage(loadError) };
  const tournament = readTournament(row);
  if (!tournament) return { error: "Turnamen ini sudah dibatalkan." };

  const match = findMatch(buildBracket(tournament), matchKey);
  if (!match?.teams[0] || !match.teams[1]) {
    return { error: "Lawannya belum diketahui. Isi skor babak sebelumnya dulu." };
  }

  const { data, error } = await supabase
    .from("tournaments")
    .update({ scores: setScore(tournament, match, [a, b]) })
    .eq("session_id", sessionId)
    .select("session_id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa mengisi skor." };
  return done();
}

export async function cancelTournament(sessionId: string): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const { data, error } = await supabase
    .from("tournaments")
    .delete()
    .eq("session_id", sessionId)
    .select("session_id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa membatalkan turnamen." };
  return done();
}
