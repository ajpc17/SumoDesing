"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function NuevaClave() {
  const router = useRouter(), [err, setErr] = useState(""), [carga, setCarga] = useState(false);
  async function guardar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), a = String(f.get("clave") ?? ""), b = String(f.get("repetir") ?? "");
    if (a.length < 8) return setErr("Usa al menos 8 caracteres.");
    if (a !== b) return setErr("Las contraseñas no coinciden.");
    setErr(""); setCarga(true);
    const { error } = await supabaseBrowser().auth.updateUser({ password: a });
    setCarga(false);
    if (error) setErr("El enlace venció. Pide uno nuevo desde “¿Olvidaste tu contraseña?”."); else { router.push("/panel"); router.refresh(); }
  }
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="mb-6"><Logo alto={44} /></div>
      <form onSubmit={guardar} noValidate className="w-full max-w-md rounded-2xl border border-linea bg-white p-7">
        <h1 className="text-center text-2xl font-extrabold">Crea tu nueva contraseña</h1>
        <label className="mt-4 mb-1 block text-sm font-semibold">Contraseña nueva</label>
        <input name="clave" type="password" placeholder="Mínimo 8 caracteres" className="campo" />
        <label className="mt-4 mb-1 block text-sm font-semibold">Repite la contraseña</label>
        <input name="repetir" type="password" placeholder="Repite la contraseña" className="campo" />
        {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
        <button className="btn mt-5" disabled={carga}>{carga ? "Guardando…" : "Guardar contraseña"}</button>
      </form>
    </main>);
}
