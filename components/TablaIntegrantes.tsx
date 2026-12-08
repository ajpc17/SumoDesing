"use client";
import { useState } from "react";
import PagoAcciones from "./PagoAcciones";
import { COLOR, estadoPago, usd } from "@/lib/pagos";
type Pago = { id: string; estado: string; monto: number | string; referencia: string | null };
type Int = { id: string; nombre: string; talla: string; nombre_espalda: string | null; detalle: string | null; pagos: Pago[] };
const TABS = ["Todos", "Por confirmar", "Por pagar", "Pagados"] as const;
const PILLP: Record<string, string> = { "Por confirmar": "bg-[#FEF3E2] text-[#B45309]", Pagado: "bg-[#E7F7EE] text-[#15803D]", Rechazado: "bg-red-50 text-red-600", "Por pagar": "bg-[#EBEEF4] text-[#5B6475]" };
export default function TablaIntegrantes({ ints }: { ints: Int[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Todos"), [q, setQ] = useState("");
  const est = (i: Int) => estadoPago(i.pagos);
  const cuenta = (t: string) => ints.filter(i => t === "Todos" || (t === "Pagados" ? est(i) === "Pagado" : t === "Por pagar" ? ["Por pagar", "Rechazado"].includes(est(i)) : est(i) === t)).length;
  const lista = ints.filter(i => (tab === "Todos" || (tab === "Pagados" ? est(i) === "Pagado" : tab === "Por pagar" ? ["Por pagar", "Rechazado"].includes(est(i)) : est(i) === tab))
    && (!q || (i.nombre + " " + (i.nombre_espalda ?? "") + i.pagos.map(p => p.referencia).join(" ")).toLowerCase().includes(q.toLowerCase())));
  return (<>
    <div className="mt-4 flex gap-6 border-b border-linea">{TABS.map(t => (<button key={t} onClick={() => setTab(t)} className={`-mb-px py-2.5 text-sm ${tab === t ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`}>{t} <span className="ml-1 text-xs">{cuenta(t)}</span></button>))}</div>
    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar por nombre o referencia" className="campo mt-4" />
    <div className="overflow-x-auto"><table className="mt-4 w-full text-left text-sm">
      <thead><tr>{["Integrante", "Talla", "Anticipo", "Estado", "Acción"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
      <tbody>{lista.map(i => { const e = est(i), pc = i.pagos.filter(g => g.estado === "por_confirmar"), ok = i.pagos.filter(g => g.estado === "pagado").reduce((s, g) => s + Number(g.monto), 0), ult = pc[0] ?? null;
        return (<tr key={i.id} className={`border-t border-linea align-top ${pc.length ? "bg-[#F5F8FF]" : ""}`}>
          <td className="px-3 py-3.5"><b>{i.nombre}</b><small className="block text-xs text-slate-500">{i.nombre_espalda ?? "Sin nombre en espalda"}</small></td>
          <td className="px-3 py-3.5"><span className="rounded-lg bg-[#EEF2F9] px-2.5 py-1 text-[13px] font-bold">{i.talla}</span></td>
          <td className="px-3 py-3.5">{ult ? usd(ult.monto) : ok ? usd(ok) : "—"}</td>
          <td className="px-3 py-3.5"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${PILLP[e]}`}>{e}</span></td>
          <td className="px-3 py-3.5">{pc.length ? <div className="space-y-2">{pc.map(g => <div key={g.id}><p className="mb-1 text-xs text-slate-500">ref. {g.referencia ?? "—"}</p><PagoAcciones id={g.id} nombre={i.nombre} monto={g.monto} referencia={g.referencia} /></div>)}</div> : <span className="text-slate-400">—</span>}</td></tr>); })}
        {!lista.length && <tr><td colSpan={5} className="px-3 py-10 text-center text-slate-400">{ints.length ? "Nadie coincide con este filtro." : "Nadie se ha inscrito todavía. Envía el enlace al grupo."}</td></tr>}</tbody></table></div>
  </>);
}
