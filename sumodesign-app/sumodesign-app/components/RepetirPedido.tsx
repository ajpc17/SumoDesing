"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import CopiarEnlace from "./CopiarEnlace";
export default function RepetirPedido({ token, nombre }: { token: string; nombre: string }) {
  const sb = supabaseBrowser(), [f, setF] = useState(""), [e, setE] = useState(""), [nuevo, setNuevo] = useState(""), [c, setC] = useState(false);
  async function repetir() {
    const hoy = new Date().toISOString().slice(0, 10);
    if (!f) return setE("Elige la nueva fecha de corte."); if (f < hoy) return setE("La fecha de corte no puede ser pasada.");
    setC(true); const { data, error } = await sb.rpc("coord_repetir", { p_token: token, p_fecha: f }); setC(false);
    if (error) return setE(/limite_plan/.test(error.message) ? "El taller alcanzó su límite de pedidos activos. Pídele que cierre uno." : "No se pudo repetir el pedido.");
    setE(""); setNuevo(String(data));
  }
  return (<div className="mt-6 rounded-2xl border border-linea bg-white p-5">
    <h3 className="text-[18px]">Repetir pedido</h3><p className="mt-1 text-sm text-slate-500">Crea uno igual a “{nombre}”, sin pagos ni integrantes. Solo elige la nueva fecha de corte.</p>
    {nuevo ? (<div className="mt-4 space-y-3"><p className="rounded-xl border border-green-500 bg-green-50 p-3 text-sm text-green-700">Pedido repetido. Este es tu nuevo enlace de coordinadora:</p>
      <CopiarEnlace codigo={nuevo} ruta="c" titulo="Enlace de coordinadora del nuevo pedido" mensaje="Nuevo pedido:" /></div>) : (<>
      <input type="date" value={f} onChange={x => setF(x.target.value)} className={`campo mt-4 ${e ? "!border-red-500" : ""}`} />{e && <p className="mt-1 text-xs text-red-600">{e}</p>}
      <button disabled={c} onClick={repetir} className="btn mt-4">{c ? "Creando…" : "Repetir pedido"}</button></>)}</div>);
}
