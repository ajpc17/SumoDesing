"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function PagoAcciones({ id }: { id: string }) {
  const sb = supabaseBrowser(), router = useRouter();
  const [rech, setRech] = useState(false), [motivo, setMotivo] = useState(""), [err, setErr] = useState(""), [carga, setCarga] = useState(false);
  async function act(cambios: object) {
    setCarga(true);
    const { error } = await sb.from("pagos").update(cambios as never).eq("id", id);
    setCarga(false); if (error) return setErr("No se pudo guardar. Intenta de nuevo.");
    router.refresh();
  }
  if (rech) return (<div className="min-w-[220px]">
    <input value={motivo} onChange={x => setMotivo(x.target.value)} placeholder="Motivo del rechazo" className="campo !py-2" />
    {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
    <div className="mt-2 flex gap-2">
      <button disabled={carga} onClick={() => motivo.trim().length < 3 ? setErr("Escribe el motivo (obligatorio).") : act({ estado: "rechazado", motivo_rechazo: motivo.trim() })} className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">Rechazar</button>
      <button onClick={() => { setRech(false); setErr(""); }} className="rounded-lg border border-linea px-3 py-1.5 text-xs">Cancelar</button></div></div>);
  return (<div className="flex gap-2">
    <button disabled={carga} onClick={() => act({ estado: "pagado", motivo_rechazo: null })} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">Confirmar</button>
    <button onClick={() => setRech(true)} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600">Rechazar</button></div>);
}
