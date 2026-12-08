"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function DisenoAcciones({ token, aprobado, abierto }: { token: string; aprobado: boolean; abierto: boolean }) {
  const sb = supabaseBrowser(), router = useRouter(), [nota, setNota] = useState(""), [corr, setCorr] = useState(false), [e, setE] = useState(""), [c, setC] = useState(false);
  if (aprobado) return <p className="mt-4 rounded-xl border border-green-500 bg-green-50 p-4 text-sm font-semibold text-green-700">Diseño aprobado. El taller ya puede pasar a producción.</p>;
  if (!abierto) return <p className="mt-4 text-sm text-slate-500">Este pedido ya no admite cambios de diseño.</p>;
  async function llamar(fn: string, args: object) {
    setC(true); const { error } = await sb.rpc(fn, args); setC(false);
    if (error) return setE(error.message.includes("sin_imagen") ? "El taller aún no ha subido la imagen del diseño." : error.message.includes("nota_invalida") ? "Cuéntale al taller qué debe corregir (mínimo 5 letras)." : "No se pudo guardar. Intenta de nuevo.");
    setE(""); router.refresh();
  }
  return (<div className="mt-4">
    {corr ? (<><textarea value={nota} onChange={x => setNota(x.target.value)} rows={3} className="campo" placeholder="¿Qué debe corregir el taller?" />{e && <p className="mt-1 text-xs text-red-600">{e}</p>}
      <div className="mt-3 grid grid-cols-2 gap-3"><button onClick={() => { setCorr(false); setE(""); }} className="rounded-xl border-2 border-linea bg-white py-3.5 font-bold">Cancelar</button>
        <button disabled={c} onClick={() => llamar("coord_pedir_correccion", { p_token: token, p_nota: nota })} className="rounded-xl bg-brand py-3.5 font-bold text-white">Enviar corrección</button></div></>) : (<>
      <button disabled={c} onClick={() => llamar("coord_aprobar_diseno", { p_token: token })} className="btn">Aprobar diseño</button>
      <button onClick={() => setCorr(true)} className="mt-3 block w-full rounded-xl border-2 border-brand bg-white py-3.5 font-bold text-brand">Pedir corrección</button>{e && <p className="mt-2 text-xs text-red-600">{e}</p>}</>)}</div>);
}
