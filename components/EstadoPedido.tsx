"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { ESTADOS } from "@/lib/estados";
import { usd } from "@/lib/pagos";
const MSG: Record<string, string> = { estado_invalido: "Primero el pedido debe estar en “Anticipo recibido”.", sin_integrantes: "El pedido todavía no tiene integrantes inscritos." };
export default function EstadoPedido({ id, estado, saldo = 0 }: { id: string; estado: string; saldo?: number }) {
  const sb = supabaseBrowser(), router = useRouter(), orden = Object.keys(ESTADOS);
  const [carga, setCarga] = useState(false), [err, setErr] = useState(""), [modal, setModal] = useState<null | { tipo: "saldo" } | { tipo: "diseno" } | { tipo: "stock"; faltas: any[] }>(null);
  const sig = orden[orden.indexOf(estado) + 1];
  async function pasar(forzar = false) {
    setCarga(true); setErr("");
    if (sig === "en_produccion") {
      const { error } = await sb.rpc("pasar_a_produccion", { p_pedido: id, p_forzar: forzar });
      if (error) {
        setCarga(false);
        if (error.message.includes("diseno_sin_aprobar")) return setModal({ tipo: "diseno" });
        if (error.message.includes("stock_insuficiente")) {
          const { data } = await sb.rpc("consumo_pedido", { p_pedido: id });
          return setModal({ tipo: "stock", faltas: ((data ?? []) as any[]).filter(x => x.disponible < x.necesario) });
        }
        const k = Object.keys(MSG).find(m => error.message.includes(m)); return setErr(k ? MSG[k] : "No se pudo cambiar el estado.");
      }
    } else {
      const { error } = await sb.from("pedidos").update({ estado: sig } as never).eq("id", id);
      if (error) { setCarga(false); return setErr("No se pudo cambiar el estado."); }
    }
    setModal(null); setCarga(false); router.refresh();
  }
  return (<div className="mt-4 rounded-2xl border border-linea bg-white p-5">
    <div className="flex flex-wrap items-center gap-2 text-[13px]">{orden.map((k, i) => (<span key={k} className="flex items-center gap-2">
      <span className={`rounded-lg border px-4 py-2 ${k === estado ? "border-green-700 bg-[#F2FBF6] font-bold text-green-700" : "border-linea bg-white text-slate-500"}`}>{ESTADOS[k]}</span>
      {i < orden.length - 1 && <span className="h-px w-5 bg-linea" />}</span>))}</div>
    <div className="mt-4 flex flex-wrap items-center gap-4"><span className="text-[13px] text-slate-500">Solo el dueño puede cambiar el estado</span>
    {sig && <button disabled={carga} onClick={() => (sig === "cobrado" && saldo > 0.005 ? setModal({ tipo: "saldo" }) : pasar())} className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white disabled:opacity-60">Pasar a {ESTADOS[sig]}</button>}</div>
    {err && <p className="mt-2 text-xs text-red-600">{err}</p>}
    {modal && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setModal(null)}>
      <div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
        {modal.tipo === "saldo" ? (<>
          <h2 className="text-xl font-extrabold">Hay saldo sin cobrar</h2>
          <p className="mt-2 text-sm text-slate-600">Todavía faltan <b>{usd(saldo)}</b> por cobrar en este pedido. Puedes registrar los pagos que falten en la tabla de integrantes o cobrar de todas formas.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2"><button onClick={() => setModal(null)} className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Volver</button>
            <button disabled={carga} onClick={() => pasar()} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Cobrar de todas formas</button></div></>) : modal.tipo === "diseno" ? (<>
          <h2 className="text-xl font-extrabold">Diseño sin aprobar</h2>
          <p className="mt-2 text-sm text-slate-600">No se puede pasar a producción hasta que el diseño esté aprobado. Sube la imagen del diseño y pídele a la coordinadora que lo apruebe desde su enlace.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button onClick={() => setModal(null)} className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Entendido</button></div></>) : (<>
          <h2 className="text-xl font-extrabold">Stock insuficiente</h2>
          <p className="mt-2 text-sm text-slate-600">Con el inventario actual no alcanza para este pedido:</p>
          <ul className="mt-3 space-y-1 text-sm">{modal.faltas.map((f, i) => (<li key={i} className="flex justify-between rounded-lg bg-red-50 px-3 py-2">
            <span>{f.articulo}{f.variante ? ` · ${f.variante}` : ""}</span><span className="font-semibold text-red-600">necesitas {f.necesario}, hay {f.disponible}</span></li>))}</ul>
          <p className="mt-3 text-xs text-slate-500">Si continúas, se descuenta lo que haya y el movimiento queda registrado en Inventario.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button onClick={() => setModal(null)} className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Cancelar</button>
            <Link href="/panel/inventario" className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Ir a Inventario</Link>
            <button onClick={() => pasar(true)} className="rounded-xl bg-navy px-4 py-2 text-sm font-semibold text-white">Continuar de todos modos</button></div></>)}
      </div></div>)}
  </div>);
}
