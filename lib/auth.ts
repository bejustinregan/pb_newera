import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  name: string;
  // false = bisa login, tapi bukan anggota
  isMember: boolean;
  isAdmin: boolean;
};

// Mengambil user yang sedang login beserta namanya dari tabel profiles.
// Mengembalikan null kalau belum login. Dibungkus cache() supaya dalam
// satu request database hanya ditanya sekali walau dipanggil berkali-kali.
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, name, member:members ( is_admin )")
    .eq("id", userId)
    .single();

  // Jangan dianggap "belum login": user akan bolak-balik antara / dan /login
  if (error) throw new Error(`Gagal memuat profil: ${error.message}`);

  return {
    id: profile.id,
    name: profile.name,
    isMember: profile.member !== null,
    isAdmin: profile.member?.is_admin ?? false,
  };
});

// Dipakai di halaman yang hanya untuk anggota. Ini untuk mengarahkan user;
// datanya sendiri dijaga Row Level Security di database.
export async function requireMember(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.isMember) redirect("/no-access");
  return user;
}

// Wajib dipanggil di setiap halaman dan action admin, karena client admin
// melewati Row Level Security.
export async function requireAdmin(): Promise<CurrentUser> {
  const user = await requireMember();
  if (!user.isAdmin) redirect("/");
  return user;
}
