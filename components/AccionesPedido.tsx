"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
type P = { id: string; nombre: string; fecha_corte: string; coordinadora_nombre: string | null; precio_unitario: number; tieneIntegrantes: boolean };
const MSG: Record<string, string> = { precio_bloqueado: "El precio no se puede cambiar cuando ya hay integrantes inscritos.", nombre_invalido: "Escribe un nombre de al menos 3 letras.", precio_invalido: "Escribe un precio mayor que cero.", tiene_pagos: "Este pedido tiene pagos confirmados. Cancélalo en lugar de eliminarlo.", no_editable: "El pedido ya no admite este cambio." };
export default function AccionesPedido({ p }: { p: P }) {
  const sb = supabaseBrowser(), router = useRouter(), [m, setM] = useState<null | "editar" | "cancelar" | "eliminar">(null), [c, setC] = useState(false), [e, setE] = useState("");
  async function rpc(fn: string, args: object, despues: () => void) {
    setC(true); setE(""); const { error } = await sb.rpc(fn, args); setC(false);
    if (error) { const k = Object.keys(MSG).find(x => error.message.includes(x)); return setE(k ? MSG[k] : "No se pudo guardar. Intenta de nuevo."); }
    setM(null); despues();
  }
  function guardar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault(); const f = new FormData(ev.currentTarget);
    rpc("editar_pedido", { p_id: p.id, p_nombre: String(f.get("nombre")), p_corte: String(f.get("corte")), p_coord: String(f.get("coord")), p_precio: Number(String(f.get("precio")).replace(",", ".")) }, () => router.refresh());
  }
  const btn = "rounded-xl border border-linea bg-white px-4 py-2.5 text-sm font-semibold";
  return (<>
    <div className="flex flex-wrap gap-2"><button onClick={() => { setM("editar"); setE(""); }} className={btn}>Editar</button>
      <button onClick={() => { setM("cancelar"); setE(""); }} className={btn}>Cancelar pedido</button>
      <button onClick={() => { setM("eliminar"); setE(""); }} className={`${btn} !border-red-300 text-red-600`}>Eliminar</button></div>
    {m && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setM(null)}><div className="max-h-[92vh] w-full max-w-md overflow-auto rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
      {m === "editar" ? (<form onSubmit={guardar}><h2 className="text-xl">Editar pedido</h2>
        <label className="mt-4 mb-1 block text-sm font-semibold">Nombre del pedido</label><input name="nombre" defaultValue={p.nombre} className="campo" />
        <label className="mt-3 mb-1 block text-sm font-semibold">Fecha de corte</label><input name="corte" type="date" defaultValue={p.fecha_corte} className="campo" />
        <label className="mt-3 mb-1 block text-sm font-semibold">Coordinadora</label><input name="coord" defaultValue={p.coordinadora_nombre ?? ""} className="campo" />
        <label className="mt-3 mb-1 block text-sm font-semibold">Precio por prenda (US$)</label><input name="precio" defaultValue={String(p.precio_unitario)} inputMode="decimal" disabled={p.tieneIntegrantes} className="campo disabled:opacity-60" />
        {p.tieneIntegrantes && <p className="mt-1 text-xs text-slate-500">El precio se bloquea cuando ya hay integrantes inscritos.</p>}
        {e && <p className="mt-2 text-xs text-red-600">{e}</p>}
        <div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setM(null)} className={btn}>Cancelar</button><button disabled={c} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">{c ? "Guardando…" : "Guardar cambios"}</button></div></form>)
      : m === "cancelar" ? (<><h2 className="text-xl">¿Cancelar este pedido?</h2><p className="mt-2 text-sm text-slate-600">El enlace del grupo se cierra y el pedido deja de contar para el límite de tu plan. Se conserva el historial de integrantes y pagos.</p>
        {e && <p className="mt-2 text-xs text-red-600">{e}</p>}<div className="mt-5 flex justify-end gap-2"><button onClick={() => setM(null)} className={btn}>Volver</button>
        <button disabled={c} onClick={() => rpc("cancelar_pedido", { p_id: p.id }, () => router.refresh())} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white">{c ? "…" : "Sí, cancelar"}</button></div></>)
      : (<><h2 className="text-xl">¿Eliminar este pedido?</h2><p className="mt-2 text-sm text-slate-600">Se borra para siempre con sus integrantes y anticipos pendientes. No se puede eliminar si tiene pagos confirmados.</p>
        {e && <p className="mt-2 text-xs text-red-600">{e}</p>}<div className="mt-5 flex justify-end gap-2"><button onClick={() => setM(null)} className={btn}>Volver</button>
        <button disabled={c} onClick={() => rpc("eliminar_pedido", { p_id: p.id }, () => { router.push("/panel/pedidos"); router.refresh(); })} className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white">{c ? "…" : "Sí, eliminar"}</button></div></>)}
    </div></div>)}</>);
}
