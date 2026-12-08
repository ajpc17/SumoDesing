import { notFound } from "next/navigation";
import AdminAcciones from "@/components/AdminAcciones";
import Encabezado from "@/components/Encabezado";
import Kpi from "@/components/Kpi";
import { PLANES } from "@/lib/planes";
import { supabaseServer } from "@/lib/supabase/server";
const PILL: Record<string, string> = { pendiente: "bg-[#FEF3E2] text-[#B45309]", aprobada: "bg-[#E7F7EE] text-[#15803D]", rechazada: "bg-red-50 text-red-600" };
export default async function Admin() {
  const sb = supabaseServer();
  const { data: admin } = await sb.rpc("es_admin");
  if (!admin) notFound();
  const { data } = await sb.rpc("admin_solicitudes");
  const L = (data ?? []) as { id: string; taller: string; correo: string; plan: string; monto: number; referencia: string; estado: string; created_at: string; periodo?: string }[];
  const pend = L.filter(s => s.estado === "pendiente"), cobrado = L.filter(s => s.estado === "aprobada").reduce((s, x) => s + Number(x.monto), 0);
  return (<>
    <Encabezado titulo="Pagos de planes" sub="Verifica cada referencia en tu historial de Binance Pay antes de aprobar." />
    <div className="my-5 grid gap-4 sm:grid-cols-3"><Kpi t="Pendientes" v={pend.length} icono="clock" color="amber" oscuro={pend.length > 0} /><Kpi t="Aprobadas" v={L.filter(s => s.estado === "aprobada").length} icono="check" color="green" /><Kpi t="Total aprobado" v={`US$ ${cobrado.toFixed(2)}`} icono="dollar" /></div>
    <div className="overflow-x-auto rounded-2xl border border-linea bg-white p-5"><table className="w-full text-left text-sm">
      <thead><tr>{["Taller", "Plan", "Monto", "Referencia (ID de la orden)", "Fecha", "Estado", "Acción"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
      <tbody>{L.map(s => { const pp = PLANES.find(p => p.k === s.plan), esperado = s.periodo === "anual" ? pp?.anual : pp?.precio; return (<tr key={s.id} className="border-t border-linea align-top">
        <td className="px-3 py-3.5"><b>{s.taller}</b><small className="block text-xs text-slate-500">{s.correo}</small></td>
        <td className="px-3 py-3.5">{PLANES.find(p => p.k === s.plan)?.n ?? s.plan}<small className="block text-xs text-slate-500">{s.periodo === "anual" ? "Anual" : "Mensual"}</small></td>
        <td className="px-3 py-3.5">US$ {Number(s.monto).toFixed(2)}{esperado !== undefined && Number(s.monto) !== esperado && <small className="block text-xs text-red-600">Esperado: US$ {esperado}</small>}</td>
        <td className="px-3 py-3.5 font-mono text-xs">{s.referencia}</td><td className="px-3 py-3.5">{new Date(s.created_at).toLocaleString("es-VE", { dateStyle: "short", timeStyle: "short" })}</td>
        <td className="px-3 py-3.5"><span className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize ${PILL[s.estado]}`}>{s.estado}</span></td>
        <td className="px-3 py-3.5">{s.estado === "pendiente" ? <AdminAcciones id={s.id} /> : <span className="text-slate-400">—</span>}</td></tr>); })}
        {!L.length && <tr><td colSpan={7} className="px-3 py-10 text-center text-slate-400">Aún no hay solicitudes de plan.</td></tr>}</tbody></table></div>
  </>);
}
