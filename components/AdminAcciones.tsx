"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function AdminAcciones({ id }: { id: string }) {
  const sb = supabaseBrowser(), router = useRouter(), [paso, setPaso] = useState<null | "aprobar" | "rechazar">(null), [c, setC] = useState(false), [e, setE] = useState("");
  async function ok() {
    setC(true); const { error } = await sb.rpc("admin_resolver_solicitud", { p_id: id, p_aprobar: paso === "aprobar" }); setC(false);
    if (error) return setE(error.message.includes("no_pendiente") ? "Ya fue resuelta." : "No se pudo guardar."); setPaso(null); router.refresh();
  }
  if (paso) return (<div className="min-w-[190px]"><p className="mb-2 text-xs font-semibold">{paso === "aprobar" ? "¿Ya verificaste el pago en Binance?" : "¿Rechazar esta solicitud?"}</p>
    <div className="flex gap-2"><button disabled={c} onClick={ok} className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white ${paso === "aprobar" ? "bg-green-600" : "bg-red-600"}`}>{c ? "…" : "Sí, " + paso}</button>
      <button onClick={() => { setPaso(null); setE(""); }} className="rounded-lg border border-linea px-3 py-1.5 text-xs">No</button></div>{e && <p className="mt-1 text-xs text-red-600">{e}</p>}</div>);
  return (<div className="flex gap-2"><button onClick={() => setPaso("aprobar")} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">Aprobar</button>
    <button onClick={() => setPaso("rechazar")} className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-600">Rechazar</button></div>);
}
