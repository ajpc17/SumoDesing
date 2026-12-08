"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { METODOS, usd } from "@/lib/pagos";
import { supabaseBrowser } from "@/lib/supabase/client";
const MSG: Record<string, string> = { monto_excedido: "El monto supera lo que le falta por pagar.", monto_invalido: "Escribe un monto mayor que 0.", referencia_invalida: "Escribe la referencia del pago (mínimo 4 caracteres).", referencia_repetida: "Esa referencia ya fue registrada en este pedido.", pedido_cancelado: "El pedido está cancelado." };
export default function RegistrarPago({ integranteId, nombre, saldo }: { integranteId: string; nombre: string; saldo: number }) {
  const sb = supabaseBrowser(), router = useRouter(), [abierto, setAbierto] = useState(false), [metodo, setMetodo] = useState("efectivo"), [e, setE] = useState(""), [c, setC] = useState(false);
  async function guardar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault(); const f = new FormData(ev.currentTarget);
    setC(true); setE("");
    const { error } = await sb.rpc("registrar_pago_taller", { p_integrante: integranteId, p_monto: Number(String(f.get("monto")).replace(",", ".")), p_metodo: metodo, p_referencia: String(f.get("ref") ?? "") });
    setC(false);
    if (error) { const k = Object.keys(MSG).find(x => error.message.includes(x)); return setE(k ? MSG[k] : "No se pudo registrar el pago. ¿Ejecutaste el SQL 0015?"); }
    setAbierto(false); router.refresh();
  }
  return (<>
    <button onClick={() => { setAbierto(true); setE(""); }} className="rounded-lg border border-linea px-3 py-1.5 text-xs font-semibold">Registrar pago</button>
    {abierto && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setAbierto(false)}><form onSubmit={guardar} className="w-full max-w-md rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
      <h2 className="text-xl">Registrar pago</h2><p className="mt-1 text-sm text-slate-500">{nombre} · le falta {usd(saldo)}</p>
      <label className="mt-4 mb-1 block text-sm font-semibold">Monto (US$)</label><input name="monto" defaultValue={saldo.toFixed(2)} inputMode="decimal" className="campo" />
      <label className="mt-3 mb-1 block text-sm font-semibold">Método</label>
      <select value={metodo} onChange={x => setMetodo(x.target.value)} className="campo">{Object.entries(METODOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      {metodo !== "efectivo" && (<><label className="mt-3 mb-1 block text-sm font-semibold">Referencia</label><input name="ref" className="campo" placeholder="Número de referencia" /></>)}
      <p className="mt-3 text-xs text-slate-500">El pago queda confirmado de inmediato, sin comprobante.</p>
      {e && <p className="mt-2 text-xs text-red-600">{e}</p>}
      <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setAbierto(false)} className="rounded-xl border border-linea px-5 py-2.5 text-sm font-semibold">Cancelar</button>
        <button disabled={c} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">{c ? "Guardando…" : "Registrar pago"}</button></div>
    </form></div>)}</>);
}
