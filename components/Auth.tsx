"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { supabaseBrowser } from "@/lib/supabase/client";

const G = (<svg width="18" height="18" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.8 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>);
type E = Record<string, string>;

export default function Auth({ modo }: { modo: "registro" | "login" }) {
  const reg = modo === "registro", router = useRouter();
  const [e, setE] = useState<E>({}), [carga, setCarga] = useState(false);
  const sb = supabaseBrowser(), site = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  async function google() {
    await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${site}/auth/callback` } });
  }
  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim(), er: E = {};
    if (reg && !v("taller")) er.taller = "Ingresa el nombre del taller";
    if (reg && !v("nombre")) er.nombre = "Ingresa tu nombre y apellido.";
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) er.email = "Ingresa un correo válido.";
    if (reg ? v("clave").length < 8 : !v("clave")) er.clave = reg ? "Usa al menos 8 caracteres" : "Escribe tu contraseña";
    setE(er); if (Object.keys(er).length) return;
    setCarga(true);
    if (reg) {
      const { error } = await sb.auth.signUp({ email: v("email"), password: v("clave"),
        options: { data: { taller: v("taller"), nombre: v("nombre") }, emailRedirectTo: `${site}/auth/callback` } });
      if (error) setE({ email: /registered/i.test(error.message) ? "Este correo ya está registrado. Inicia sesión" : error.message });
      else router.push("/panel");
    } else {
      const { error } = await sb.auth.signInWithPassword({ email: v("email"), password: v("clave") });
      if (error) setE({ top: "Correo o contraseña incorrectos" }); else router.push("/panel");
    }
    setCarga(false); router.refresh();
  }
  const campo = (k: string, label: string, ph: string, type = "text") => (
    <div className="mt-4">
      <label className={`mb-1 block text-sm font-semibold ${e[k] ? "text-red-600" : ""}`}>{label}</label>
      <input name={k} type={type} placeholder={ph} className={`campo ${e[k] ? "!border-red-500" : ""}`} />
      {e[k] ? <p className="mt-1 text-xs text-red-600">{e[k]}</p> : k === "clave" && reg && <p className="mt-1 text-xs text-slate-500">Mínimo 8 caracteres</p>}
    </div>);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6"><Logo alto={44} /></div>
      <form onSubmit={enviar} noValidate className="w-full max-w-md rounded-2xl border border-linea bg-white p-7">
        <h1 className="text-center text-2xl font-extrabold">{reg ? "Crea la cuenta de tu taller" : "Entra a tu taller"}</h1>
        {reg && <p className="mt-1 text-center text-sm text-slate-500">Empiezas con el plan Gratis. Sin tarjeta.</p>}
        <button type="button" onClick={google} className="btn-g mt-5">{G} Continuar con Google</button>
        <div className="mt-4 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-linea" />o<span className="h-px flex-1 bg-linea" /></div>
        {e.top && <p className="mt-3 rounded-xl border border-red-500 p-3 text-sm text-red-600">{e.top}</p>}
        {reg && campo("taller", "Nombre del taller", "Nombre de tu taller")}
        {reg && campo("nombre", "Nombre y apellido", "Tu nombre y apellido")}
        {campo("email", "Correo", "tu@correo.com", "email")}
        {campo("clave", "Contraseña", reg ? "Crea una contraseña" : "Escribe tu contraseña", "password")}
        {!reg && <div className="mt-2 text-right"><Link href="/recuperar" className="text-sm text-brand">¿Olvidaste tu contraseña?</Link></div>}
        <button className="btn mt-5" disabled={carga}>{carga ? "Un momento…" : reg ? "Crear cuenta" : "Iniciar sesión"}</button>
        <p className="mt-4 text-center text-sm">
          {reg ? <Link href="/login" className="text-brand">¿Ya tienes cuenta? Inicia sesión</Link>
               : <Link href="/registro" className="text-brand">Crear cuenta de taller</Link>}
        </p>
      </form>
      <p className="mt-4 text-center text-xs text-slate-500">Al continuar aceptas los <Link href="/terminos" className="text-brand">Términos</Link> y la <Link href="/privacidad" className="text-brand">Política de privacidad</Link>.</p>
    </main>);
}
