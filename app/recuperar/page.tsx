"use client";
import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Recuperar() {
  const [err, setErr] = useState(""), [ok, setOk] = useState(false), [carga, setCarga] = useState(false);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const email = String(new FormData(ev.currentTarget).get("email") ?? "").trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Ingresa un correo válido.");
    setErr(""); setCarga(true);
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email, { redirectTo: `${site}/auth/callback?next=/nueva-clave` });
    setCarga(false);
    if (error) setErr("No pudimos enviar el correo. Intenta de nuevo en unos minutos."); else setOk(true);
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6"><Logo alto={44} /></div>
      <form onSubmit={enviar} noValidate className="w-full max-w-md rounded-2xl border border-linea bg-white p-7">
        <h1 className="text-center text-2xl font-extrabold">Recupera tu contraseña</h1>
        {ok ? <p className="mt-4 rounded-xl bg-[#E8F0FF] p-3 text-sm">Si ese correo tiene cuenta, te enviamos un enlace para crear una contraseña nueva. Revisa también la carpeta de spam.</p> : <>
          <p className="mt-1 text-center text-sm text-slate-500">Te enviaremos un enlace para crear una nueva.</p>
          <label className={`mt-4 mb-1 block text-sm font-semibold ${err ? "text-red-600" : ""}`}>Correo</label>
          <input name="email" type="email" placeholder="tu@correo.com" className={`campo ${err ? "!border-red-500" : ""}`} />
          {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
          <button className="btn mt-5" disabled={carga}>{carga ? "Enviando…" : "Enviar enlace"}</button></>}
        <p className="mt-4 text-center text-sm"><Link href="/login" className="text-brand">Volver a iniciar sesión</Link></p>
      </form>
    </main>);
}
