import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";
// Google y el enlace del correo vuelven aquí con un código que se cambia por la sesión.
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  if (code) await supabaseServer().auth.exchangeCodeForSession(code);
  const next = req.nextUrl.searchParams.get("next") ?? "";
  const destino = next.startsWith("/") && !next.startsWith("//") ? next : "/panel";
  return NextResponse.redirect(new URL(destino, req.url));
}
