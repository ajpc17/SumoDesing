"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PagoAcciones from "./PagoAcciones";
import Paginacion from "./Paginacion";
import { METODOS, usd } from "@/lib/pagos";
import { supabaseBrowser } from "@/lib/supabase/client";
type Pago = { id: string; pedido_id: string; monto: number | string; metodo: string; referencia: string | null; estado: string; motivo_rechazo: string | null; comprobante_path: string | null; integrante: string; pedido: string };
const ET: Record<string, string> = { por_confirmar: "Por confirmar", pagado: "Pagado", rechazado: "Rechazado" };
const PILL: Record<string, string> = { por_confirmar: "bg-[#FEF3E2] text-[#B45309]", pagado: "bg-[#E7F7EE] text-[#15803D]", rechazado: "bg-red-50 text-red-600" };
const TAM = 20;
const bs = (n: number) => n.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export default function ControlPagos({ pagos, urls, tasa, tallerId, importe, tasaAuto, fechaAuto, auto }: { pagos: Pago[]; urls: Record<string, string>; tasa: number; tallerId: string; importe: number; tasaAuto: number | null; fechaAuto: string; auto: boolean }) {
  const sb = supabaseBrowser(), router = useRouter();
  const [tab, setTab] = useState("Todos"), [q, setQ] = useState(""), [sel, setSel] = useState(pagos.find(p => p.estado === "por_confirmar")?.id ?? pagos[0]?.id), [t, setT] = useState(String(tasa)), [modo, setModo] = useState(auto), [msgT, setMsgT] = useState(""), [pag, setPag] = useState(1);
  const filtro = (p: Pago) => tab === "Todos" || ET[p.estado] === tab || (tab === "Pagados" && p.estado === "pagado") || (tab === "Rechazados" && p.estado === "rechazado");
  const lista = pagos.filter(p => filtro(p) && (!q || `${p.integrante} ${p.referencia ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const cuenta = (x: string) => pagos.filter(p => x === "Todos" || (x === "Por confirmar" && p.estado === "por_confirmar") || (x === "Pagados" && p.estado === "pagado") || (x === "Rechazados" && p.estado === "rechazado")).length;
  const conf = pagos.filter(p => p.estado === "pagado").reduce((s, p) => s + Number(p.monto), 0), p0 = pagos.find(p => p.id === sel), tn = modo && tasaAuto ? tasaAuto : Number(t.replace(",", ".")) || 0;
  async function guardarTasa() {
    const n = Number(t.replace(",", ".")); if (!modo && !(n > 0)) return setMsgT("Escribe una tasa mayor que 0.");
    const { error } = await sb.from("talleres").update({ tasa_auto: modo, ...(n > 0 ? { tasa_bs: n } : {}) } as never).eq("id", tallerId);
    setMsgT(error ? "No se pudo guardar. ¿Ejecutaste el SQL del Sprint 7?" : "Guardado."); if (!error) router.refresh(); setTimeout(() => setMsgT(""), 3000);
  }
  function csv() {
    const f = ["Integrante,Pedido,Importe USD,Método,Referencia,Estado", ...pagos.map(p => [p.integrante, p.pedido, p.monto, METODOS[p.metodo], p.referencia ?? "", ET[p.estado]].map(x => `"${String(x).replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + f], { type: "text/csv" })); a.download = "pagos.csv"; a.click();
  }
  const caja = "rounded-2xl border border-linea bg-white p-5";
  return (<>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[["Importe de pedidos activos", usd(importe), "", "text-navy"], ["Confirmado", usd(conf), `${pagos.filter(p => p.estado === "pagado").length} pagos confirmados`, "text-[#15803D]"],
        ["Por confirmar", `${cuenta("Por confirmar")} pagos`, "Comprobantes por revisar", "text-[#B45309]"], ["Saldo pendiente", usd(Math.max(0, importe - conf)), "Solo se descuentan pagos confirmados", "text-navy"]].map(([a, b, c, d]) => (
        <div key={a} className={caja}><p className="text-[13px] text-slate-500">{a}</p><p className={`mt-1.5 font-display text-[26px] font-extrabold ${d}`}>{b}</p>{c && <p className="mt-1 text-[13px] text-slate-500">{c}</p>}</div>))}
    </div>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className={caja}>
        <div className="flex items-start justify-between gap-3"><div><h3 className="text-[18px]">Movimientos de pago</h3><p className="text-sm text-slate-500">Todos tus pedidos activos</p></div>
          <button onClick={csv} className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Exportar</button></div>
        <div className="mt-4 flex gap-6 border-b border-linea">{["Todos", "Por confirmar", "Pagados", "Rechazados"].map(x => (<button key={x} onClick={() => { setTab(x); setPag(1); }} className={`-mb-px py-2.5 text-sm ${tab === x ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`}>{x} <span className="ml-1 text-xs">{cuenta(x)}</span></button>))}</div>
        <input value={q} onChange={e => { setQ(e.target.value); setPag(1); }} placeholder="Buscar por nombre o referencia" className="campo mt-4" />
        <div className="overflow-x-auto"><table className="mt-4 w-full text-left text-sm"><thead><tr>{["Integrante / Referencia", "Importe", "Equivalente Bs", "Estado", "Acción"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
          <tbody>{lista.slice((pag - 1) * TAM, pag * TAM).map(p => (<tr key={p.id} onClick={() => setSel(p.id)} className={`cursor-pointer border-t border-linea ${p.id === sel ? "bg-[#F5F8FF]" : ""}`}>
            <td className="px-3 py-3.5"><b>{p.integrante}</b><small className="block text-xs text-slate-500">{METODOS[p.metodo]}{p.referencia ? ` · Ref. ${p.referencia}` : p.comprobante_path ? "" : " · Sin comprobante"}</small></td>
            <td className="px-3 py-3.5">{usd(p.monto)}</td><td className="px-3 py-3.5">{tn ? `Bs. ${bs(Number(p.monto) * tn)}` : "—"}</td>
            <td className="px-3 py-3.5"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${PILL[p.estado]}`}>{ET[p.estado]}</span></td>
            <td className="px-3 py-3.5 font-semibold text-brand">{p.estado === "por_confirmar" ? "Revisar" : p.estado === "pagado" ? "Ver pago" : "Ver detalle"}</td></tr>))}
            {!lista.length && <tr><td colSpan={5} className="px-3 py-10 text-center text-slate-400">{pagos.length ? "Ningún pago coincide con este filtro." : "Aún no hay pagos registrados."}</td></tr>}</tbody></table></div>
        <Paginacion total={lista.length} pagina={pag} tam={TAM} onPage={setPag} />
      </div>
      <div className="space-y-5">
        <div className={caja}><h3 className="text-[18px]">Tasa del día</h3>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-bold"><button onClick={() => setModo(true)} className={`rounded-xl border-2 py-2 ${modo ? "border-brand bg-brand text-white" : "border-linea text-slate-500"}`}>Automática</button><button onClick={() => setModo(false)} className={`rounded-xl border-2 py-2 ${!modo ? "border-brand bg-brand text-white" : "border-linea text-slate-500"}`}>Manual</button></div>
          {modo ? (<div className="mt-3"><p className="font-display text-[26px] font-extrabold">{tasaAuto ? `Bs. ${bs(tasaAuto)}` : "No disponible"}</p>
            <p className="mt-1 text-xs text-slate-500">{tasaAuto ? `Tasa oficial del BCV, se actualiza sola${fechaAuto ? ` · ${new Date(fechaAuto).toLocaleDateString("es-VE")}` : ""}.` : "No se pudo consultar el BCV ahora. Se usa la tasa manual guardada."}</p></div>)
            : (<div className="mt-3 flex items-center gap-2"><span className="text-sm text-slate-500">Bs.</span><input value={t} onChange={e => setT(e.target.value)} inputMode="decimal" className="campo !py-2" /></div>)}
          <button onClick={guardarTasa} className="mt-3 w-full rounded-xl border border-linea py-2.5 text-sm font-bold">Guardar</button>{msgT && <p className="mt-2 text-xs text-slate-500">{msgT}</p>}
          <p className="mt-2 text-xs text-slate-500">La tasa guardada se conserva hasta que la cambies.</p></div>
        <div className={caja}><h3 className="text-[18px]">Anticipo por confirmar</h3>
          {p0 ? (<><p className="text-sm text-slate-500">Seleccionado · {p0.integrante}</p><span className={`mt-3 inline-block rounded-full px-3.5 py-1.5 text-xs font-bold ${PILL[p0.estado]}`}>{ET[p0.estado]}</span>
            <p className="mt-3 font-display text-[32px] font-extrabold">{usd(p0.monto)}</p><p className="text-sm text-slate-500">{METODOS[p0.metodo]}{p0.referencia ? ` · Ref. ${p0.referencia}` : ""}</p>
            <div className="mt-3 border-t border-linea pt-3 text-sm"><span className="text-[13px] text-slate-500">Pedido</span><Link href={`/panel/pedidos/${p0.pedido_id}`} className="block font-bold">{p0.pedido}</Link></div>
            {p0.motivo_rechazo && <p className="mt-2 text-xs text-red-600">Motivo: {p0.motivo_rechazo}</p>}
            {urls[p0.id] && <a href={urls[p0.id]} target="_blank" rel="noreferrer" className="mt-4 block rounded-xl border border-linea py-3 text-center text-sm font-bold">Ver comprobante</a>}
            {p0.estado === "por_confirmar" && <div className="mt-3"><PagoAcciones id={p0.id} nombre={p0.integrante} monto={p0.monto} referencia={p0.referencia} /><p className="mt-2 text-xs text-slate-500">Para rechazar, indica el motivo.</p></div>}</>) : <p className="mt-2 text-sm text-slate-500">Cuando haya pagos podrás revisarlos aquí.</p>}</div>
        <div className={caja}><h3 className="text-[18px]">Resumen de conciliación</h3>
          {[["Importe total", usd(importe), ""], ["Pagos confirmados", usd(conf), "text-[#15803D]"], ["Saldo por cobrar", usd(Math.max(0, importe - conf)), ""]].map(([a, b, c]) => (<div key={a} className="flex justify-between border-b border-linea py-3 text-sm last:border-0"><span className="text-slate-500">{a}</span><b className={c}>{b}</b></div>))}
          <p className="mt-2 text-xs text-slate-500">Solo se descuentan pagos confirmados.</p></div>
      </div>
    </div></>);
}
