"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { usd } from "@/lib/pagos";
export default function PagoAcciones({ id, nombre, monto, referencia }: { id: string; nombre?: string; monto?: number | string; referencia?: string | null }) {
  const sb = supabaseBrowser(), router = useRouter();
  const [rech, setRech] = useState(false), [motivo, setMotivo] = useState(""), [err, setErr] = useState(""), [carga, setCarga] = useState(false);
  async function act(cambios: object) {
    setCarga(true);
    const { error } = await sb.from("pagos").update(cambios as never).eq("id", id);
    setCarga(false); if (error) return setErr("No se pudo guardar. Intenta de nuevo.");
    setRech(false); router.refresh();
  }
  const detalle = [nombre, monto != null ? usd(monto) : null, referencia ? `Ref. ${referencia}` : null].filter(Boolean).join(" · ");
  return (<>
    <div className="flex gap-2">
      <button disabled={carga} onClick={() => act({ estado: "pagado", motivo_rechazo: null })} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">Confirmar</button>
      <button onClick={() => { setRech(true); setErr(""); }} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600">Rechazar</button></div>
    {rech && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setRech(false)}>
      <div className="w-full max-w-[520px] rounded-[28px] bg-white p-8 shadow-2xl" onClick={x => x.stopPropagation()}>
        <h2 className="text-[34px] leading-tight">Rechazar anticipo</h2>
        {detalle && <p className="mt-3 text-[17px] text-slate-500">{detalle}</p>}
        <label className="mt-6 block text-[17px] font-semibold text-navy">Motivo del rechazo *</label>
        <textarea autoFocus value={motivo} onChange={x => setMotivo(x.target.value)} rows={4} placeholder="Ej.: La referencia no aparece en mi banco" className={`campo mt-2 !rounded-2xl !text-[17px] ${err ? "!border-red-500" : ""}`} />
        {err ? <p className="mt-2 text-sm text-red-600">{err}</p> : <p className="mt-2 text-[15px] text-slate-500">El integrante verá este motivo</p>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={() => setRech(false)} className="rounded-2xl border-2 border-linea bg-white py-4 text-[17px] font-bold text-navy">Cancelar</button>
          <button disabled={carga} onClick={() => motivo.trim().length < 3 ? setErr("Escribe el motivo (obligatorio).") : act({ estado: "rechazado", motivo_rechazo: motivo.trim() })} className="rounded-2xl bg-[#DC2626] py-4 text-[17px] font-bold text-white disabled:opacity-60">Rechazar pago</button></div>
      </div></div>)}
  </>);
}
