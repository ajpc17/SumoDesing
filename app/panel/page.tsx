import Link from "next/link";
import Encabezado from "@/components/Encabezado";
import Icono from "@/components/Icono";
import Kpi from "@/components/Kpi";
import { ESTADOS, PILL } from "@/lib/estados";
import { corta, dias, enDias } from "@/lib/fechas";
import { usd } from "@/lib/pagos";
import { supabaseServer } from "@/lib/supabase/server";
const Panel2 = ({ icono, titulo, sub, children, der }: any) => (<div className="rounded-2xl border border-linea bg-white p-5"><div className="flex items-start justify-between gap-3"><div>
  <h3 className="flex items-center gap-2 text-[18px]"><span className="text-brand"><Icono n={icono} /></span>{titulo}</h3>{sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}</div>{der}</div>{children}</div>);
export default async function Resumen() {
  const sb = supabaseServer();
  const { data: peds } = await sb.from("pedidos").select("id, nombre, estado, fecha_corte, precio_unitario, costo_unitario, coordinadora_nombre, diseno_aprobado_at, integrantes(count)").neq("estado", "cobrado").is("cancelado_at", null).order("fecha_corte");
  const { data: pagos } = await sb.from("pagos").select("monto, estado, created_at, integrantes(nombre)").order("created_at", { ascending: false });
  const { data: inv } = await sb.from("inventario").select("articulo, variante, stock, minimo");
  const P = (peds ?? []) as any[], G = (pagos ?? []) as any[], bajos = ((inv ?? []) as any[]).filter(i => i.stock < i.minimo);
  const n = (p: any) => p.integrantes?.[0]?.count ?? 0, importe = (p: any) => n(p) * Number(p.precio_unitario);
  const pagado = G.filter(g => g.estado === "pagado").reduce((s, g) => s + Number(g.monto), 0), saldo = Math.max(0, P.reduce((s, p) => s + importe(p), 0) - pagado);
  const pend = G.filter(g => g.estado === "por_confirmar").length, sinDiseno = P.filter(p => !p.diseno_aprobado_at).length;
  const porProducir = P.filter(p => ["cotizado", "anticipo_recibido"].includes(p.estado)).reduce((s, p) => s + n(p), 0);
  const ganancia = P.reduce((s, p) => s + n(p) * (Number(p.precio_unitario) - Number(p.costo_unitario)), 0);
  const prox = P[0], cerca = prox && dias(prox.fecha_corte) <= 7 ? prox.id : null;
  const acc = [[pend, "Pagos por confirmar", "Revisa los comprobantes recibidos.", "text-[#B45309]", "/panel/pagos"], [sinDiseno, "Diseños sin aprobar", "Pide la aprobación a la coordinadora.", "text-brand", "/panel/pedidos"], [porProducir, "Prendas por producir", "Consulta el resumen por talla.", "text-navy", "/panel/pedidos"]] as const;
  return (<>
    <Encabezado titulo="Resumen del taller" sub="Una vista rápida de tus pedidos, cobros y producción."><Link href="/panel/pedidos/nuevo" className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">Nuevo pedido</Link></Encabezado>
    <div className="my-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi t="Pedidos activos" v={P.length} icono="list" color="blue" /><Kpi t="Saldo por cobrar" v={usd(saldo)} icono="card" oscuro />
      <Kpi t="Próxima fecha de corte" v={prox ? corta(prox.fecha_corte) : "—"} icono="clock" color="amber" sub={prox ? enDias(prox.fecha_corte).toLowerCase() : "sin pedidos"} /><Kpi t="Ganancia estimada" v={usd(ganancia)} icono="dollar" color="green" />
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="space-y-5">
        <Panel2 icono="list" titulo="Pedidos en curso" sub="Consulta el avance de tus pedidos grupales." der={<Link href="/panel/pedidos" className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Ver todos</Link>}>
          <table className="mt-4 w-full text-left text-sm"><thead><tr>{["Pedido", "Integrantes", "Importe", "Estado"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
            <tbody>{P.map(p => (<tr key={p.id} className={`border-t border-linea ${p.id === cerca ? "shadow-[inset_0_0_0_2px_#F59E0B]" : ""}`}>
              <td className="px-3 py-3"><Link href={`/panel/pedidos/${p.id}`} className="font-bold">{p.nombre}</Link>
                <small className="block text-xs text-slate-500">{p.coordinadora_nombre ? `Coordinadora: ${p.coordinadora_nombre}` : "Sin coordinadora"}</small>
                <small className="block text-xs text-[#B45309]">Cierra {corta(p.fecha_corte)} · {enDias(p.fecha_corte).toLowerCase()}</small></td>
              <td className="px-3 py-3">{n(p) || "—"}</td><td className="px-3 py-3">{n(p) ? usd(importe(p)) : "—"}</td>
              <td className="px-3 py-3"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${PILL[p.estado]}`}>{ESTADOS[p.estado]}</span></td></tr>))}
              {!P.length && <tr><td colSpan={4} className="px-3 py-8 text-center text-slate-400">Sin pedidos activos. <Link href="/panel/pedidos/nuevo" className="font-semibold text-brand">Crea el primero</Link>.</td></tr>}</tbody></table>
        </Panel2>
        <div className="grid gap-5 md:grid-cols-2">
          <Panel2 icono="box" titulo="Alertas de inventario" sub="Artículos bajo el mínimo.">
            <ul className="mt-3 space-y-2 text-sm">{bajos.map((i, k) => (<li key={k} className="flex justify-between rounded-xl bg-red-50 px-3 py-2.5"><span className="font-semibold">{i.articulo}{i.variante ? ` · ${i.variante}` : ""}</span><span className="font-bold text-red-600">{i.stock} / {i.minimo}</span></li>))}
              {!bajos.length && <li className="text-slate-500">Todo está por encima del mínimo.</li>}</ul></Panel2>
          <Panel2 icono="clock" titulo="Actividad reciente" sub="Últimos pagos registrados.">
            <ul className="mt-3 space-y-2.5 text-sm">{G.slice(0, 4).map((g, k) => (<li key={k} className="flex justify-between"><span><b>{g.integrantes?.nombre}</b> <span className="text-slate-500">{g.estado === "pagado" ? "pagó" : g.estado === "rechazado" ? "· rechazado" : "envió"} {usd(g.monto)}</span></span></li>))}
              {!G.length && <li className="text-slate-500">Aún no hay pagos.</li>}</ul></Panel2>
        </div>
      </div>
      <Panel2 icono="clock" titulo="Próximas acciones" sub="Prioriza lo que necesita tu atención.">
        <ul className="mt-3">{acc.map(([v, t, d, c, h]) => (<li key={t} className="border-b border-linea last:border-0"><Link href={h} className="flex items-center gap-4 py-3.5"><span className={`w-10 font-display text-[28px] font-extrabold ${c}`}>{String(v).padStart(2, "0")}</span><span><b className="block text-[15px]">{t}</b><small className="text-slate-500">{d}</small></span></Link></li>))}</ul>
      </Panel2>
    </div>
  </>);
}
