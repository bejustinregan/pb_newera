"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { todayInJakarta } from "@/lib/format";

// Semua aturan penting (1 sesi aktif, kuota, hanya pembuat yang bisa
// menutup sesi) dipaksa di database. Cek di sini hanya supaya pesan
// error-nya lebih jelas untuk user.

export type ActionState = { error?: string } | null;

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
  // Segarkan semua halaman (jadwal & history)
  revalidatePath("/", "layout");
  return null;
}

// ---------- Buat sesi ----------
export async function createSession(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const playDate = String(formData.get("play_date") ?? "");
  const startTime = String(formData.get("start_time") ?? "");
  const location = String(formData.get("location") ?? "").trim();
  const quota = Number(formData.get("quota"));

  if (!/^\d{4}-\d{2}-\d{2}$/.test(playDate)) return { error: "Tanggal belum diisi." };
  if (playDate < todayInJakarta()) return { error: "Tanggal tidak boleh di masa lalu." };
  if (!/^\d{2}:\d{2}$/.test(startTime)) return { error: "Jam belum diisi." };
  if (!location) return { error: "Lokasi belum diisi." };
  if (location.length > 100) return { error: "Lokasi terlalu panjang (maks. 100 huruf)." };
  if (!Number.isInteger(quota) || quota < 1 || quota > 100) {
    return { error: "Kuota harus angka 1 sampai 100." };
  }

  const { data: session, error } = await supabase
    .from("sessions")
    .insert({ play_date: playDate, start_time: startTime, location, quota })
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
export async function finishSession(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase, userId } = await getUserId();
  if (!userId) return { error: "Silakan login dulu." };

  const sessionId = String(formData.get("session_id") ?? "");
  // Terima "120000", "120.000", atau "Rp 120.000"
  const totalCost = Number(String(formData.get("total_cost") ?? "").replace(/\D/g, ""));

  if (!totalCost || totalCost <= 0) return { error: "Isi total biaya terlebih dulu." };
  if (totalCost > 100_000_000) return { error: "Total biaya terlalu besar." };

  const { count } = await supabase
    .from("attendances")
    .select("user_id", { count: "exact", head: true })
    .eq("session_id", sessionId);
  if (!count) return { error: "Belum ada yang ikut, biaya tidak bisa dibagi." };

  const { data, error } = await supabase
    .from("sessions")
    .update({ status: "finished", total_cost: totalCost, finished_at: new Date().toISOString() })
    .eq("id", sessionId)
    .eq("status", "open")
    .select("id");

  if (error) return { error: errorMessage(error) };
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa menutup sesi." };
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
  if (!data.length) return { error: "Hanya pembuat jadwal yang bisa membatalkan sesi." };
  return done();
}
