"use client";
import { useState } from "react";
import PagoAcciones from "./PagoAcciones";
import RegistrarPago from "./RegistrarPago";
import { resumenPago, usd } from "@/lib/pagos";
type Pago = { id: string; estado: string; monto: number | string; referencia: string | null };
type Int = { id: string; nombre: string; talla: string; nombre_espalda: string | null; detalle: string | null; pagos: Pago[] };
const TABS = ["Todos", "Por confirmar", "Por pagar", "Pagados"] as const;
const VERDE = "bg-[#E7F7EE] text-[#15803D]", AMBAR = "bg-[#FEF3E2] text-[#B45309]", GRIS = "bg-[#EBEEF4] text-[#5B6475]";
export default function TablaIntegrantes({ ints, precio, slug, pedido, activo }: { ints: Int[]; precio: number; slug: string; pedido: string; activo: boolean }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Todos"), [q, setQ] = useState("");
  const cat = (i: Int) => { const r = resumenPago(i.pagos, precio); return r.pend > 0 ? "Por confirmar" : r.completo ? "Pagados" : "Por pagar"; };
  const cuenta = (t: string) => ints.filter(i => t === "Todos" || cat(i) === t).length;
  const lista = ints.filter(i => (tab === "Todos" || cat(i) === tab) && (!q || (i.nombre + " " + (i.nombre_espalda ?? "") + i.pagos.map(p => p.referencia).join(" ")).toLowerCase().includes(q.toLowerCase())));
  function recordar(i: Int, saldo: number) {
    const msg = `Hola ${i.nombre}, te faltan ${usd(saldo)} para completar tu pedido "${pedido}". Puedes registrar tu pago aquí: ${window.location.origin}/p/${slug}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  }
  return (<>
    <div className="mt-4 flex gap-6 border-b border-linea">{TABS.map(t => (<button key={t} onClick={() => setTab(t)} className={`-mb-px py-2.5 text-sm ${tab === t ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`}>{t} <span className="ml-1 text-xs">{cuenta(t)}</span></button>))}</div>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por nombre o referencia" className="campo mt-4" />
    <div className="overflow-x-auto"><table className="mt-4 w-full text-left text-sm">
      <thead><tr>{["Integrante", "Talla", "Pagado", "Estado", "Acción"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
      <tbody>{lista.map(i => { const r = resumenPago(i.pagos, precio), pc = i.pagos.filter(g => g.estado === "por_confirmar"), rech = !r.pagado && !pc.length && i.pagos.some(g => g.estado === "rechazado");
        const [txt, clase] = pc.length ? ["Por confirmar", AMBAR] : r.completo ? ["Pagado completo", VERDE] : r.pagado > 0 ? [`Parcial · debe ${usd(r.saldo)}`, AMBAR] : rech ? ["Rechazado", "bg-red-50 text-red-600"] : ["Por pagar", GRIS];
        return (<tr key={i.id} className={`border-t border-linea align-top ${pc.length ? "bg-[#F5F8FF]" : ""}`}>
          <td className="px-3 py-3.5"><b>{i.nombre}</b><small className="block text-xs text-slate-500">{i.nombre_espalda ?? "Sin nombre en espalda"}</small></td>
          <td className="px-3 py-3.5"><span className="rounded-lg bg-[#EEF2F9] px-2.5 py-1 text-[13px] font-bold">{i.talla}</span></td>
          <td className="px-3 py-3.5">{usd(r.pagado)}<small className="block text-xs text-slate-500">de {usd(precio)}</small></td>
          <td className="px-3 py-3.5"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${clase}`}>{txt}</span></td>
          <td className="px-3 py-3.5"><div className="space-y-2">
            {pc.map(g => <div key={g.id}><p className="mb-1 text-xs text-slate-500">ref. {g.referencia ?? "—"}</p><PagoAcciones id={g.id} nombre={i.nombre} monto={g.monto} referencia={g.referencia} /></div>)}
            {activo && !r.completo && !pc.length && (<div className="flex flex-wrap gap-2"><RegistrarPago integranteId={i.id} nombre={i.nombre} saldo={r.saldo} />
              <button onClick={() => recordar(i, r.saldo)} className="rounded-lg border border-linea px-3 py-1.5 text-xs font-semibold text-brand">Recordar saldo</button></div>)}
            {!pc.length && (r.completo || !activo) && <span className="text-slate-400">—</span>}</div></td></tr>); })}
        {!lista.length && <tr><td colSpan={5} className="px-3 py-10 text-center text-slate-400">{ints.length ? "Nadie coincide con este filtro." : "Nadie se ha inscrito todavía. Envía el enlace al grupo."}</td></tr>}</tbody></table></div>
  </>);
}
