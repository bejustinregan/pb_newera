"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  // "local": hanya perangkat ini yang keluar, perangkat lain tetap login
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
