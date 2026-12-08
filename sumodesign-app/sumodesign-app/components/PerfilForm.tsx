"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function PerfilForm({ id, nombre, email }: { id: string; nombre: string; email: string }) {
  const sb = supabaseBrowser(), router = useRouter(), [n, setN] = useState(nombre), [m, setM] = useState("");
  async function guardar() {
    if (n.trim().length < 2) return setM("Escribe el nombre del taller.");
    const { error } = await sb.from("talleres").update({ nombre: n.trim() } as never).eq("id", id);
    setM(error ? "No se pudo guardar." : "Cambios guardados."); if (!error) router.refresh();
  }
  return (<div className="mt-6 max-w-xl rounded-2xl border border-linea bg-white p-6">
    <label className="mb-1 block text-[13px] text-slate-500">Nombre del taller</label><input value={n} onChange={x => setN(x.target.value)} className="campo" />
    <label className="mb-1 mt-4 block text-[13px] text-slate-500">Correo de la cuenta</label><input value={email} disabled className="campo disabled:bg-[#EDF0F6]" />
    <div className="mt-5 flex items-center gap-3"><button onClick={guardar} className="rounded-xl bg-brand px-8 py-3 text-sm font-bold text-white">Guardar cambios</button><span className="text-sm text-slate-500">{m}</span></div></div>);
}
