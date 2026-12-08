import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Inicio() {
  const { data: { user } } = await supabaseServer().auth.getUser();
  redirect(user ? "/panel" : "/login");
}
