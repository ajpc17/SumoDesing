import Link from "next/link";
import Encabezado from "@/components/Encabezado";
import Icono from "@/components/Icono";
import { AjusteStock, CopiarLista, NuevoArticulo } from "@/components/InventarioAcciones";
import Kpi from "@/components/Kpi";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Inventario({ searchParams }: { searchParams: { v?: string } }) {
  const sb = supabaseServer(), compra = searchParams.v === "compra";
  const { data } = await sb.from("inventario").select("*").order("articulo").order("variante");
  const { data: movs } = await sb.from("movimientos_inventario").select("*").order("created_at", { ascending: false }).limit(6);
  const { count: sinProducir } = await sb.from("pedidos").select("id", { count: "exact", head: true }).in("estado", ["cotizado", "anticipo_recibido"]);
  const items = (data ?? []) as any[], bajos = items.filter(i => i.stock < i.minimo), cerca = items.filter(i => i.stock >= i.minimo && i.stock <= i.minimo * 1.25);
  const nombre = (i: any) => `${i.articulo}${i.variante ? ` ${i.variante}` : ""}`, falta = (i: any) => i.minimo * 2 - i.stock;
  const tab = (on: boolean) => `-mb-px py-2.5 text-sm ${on ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`;
  const lista = bajos;
  const cab = (t: string, ic: string, sub?: string) => (<><h3 className="flex items-center gap-2 text-[18px]"><span className="text-brand"><Icono n={ic} /></span>{t}</h3>{sub && <p className="mt-0.5 text-sm text-slate-500">{sub}</p>}</>);
  return (<>
    <Encabezado titulo="Inventario" sub="El stock se descuenta solo cuando un pedido pasa a En producción." />
    <div className="my-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi t="Artículos" v={items.length} icono="list" color="blue" /><Kpi t="Bajo el mínimo" v={bajos.length} icono="alert" color="red" />
      <Kpi t="Cerca del mínimo" v={cerca.length} icono="alert" color="amber" /><Kpi t="Pedidos sin producir" v={sinProducir ?? 0} icono="users" color="blue" />
    </div>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="rounded-2xl border border-linea bg-white p-5">
        <div className="flex gap-6 border-b border-linea"><Link href="/panel/inventario" className={tab(!compra)}>Stock</Link><Link href="/panel/inventario?v=compra" className={tab(compra)}>Lista de compra</Link></div>
        <div className="overflow-x-auto"><table className="mt-4 w-full text-left text-sm">
          <thead><tr>{(compra ? ["Artículo", "Variante", "Stock actual", "Mínimo", "Comprar"] : ["Artículo", "Variante", "Stock actual", "Mínimo", "Nivel", "Ajustar"]).map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
          <tbody>
            {(compra ? lista : items).map(i => { const pct = Math.min(100, Math.round(i.stock / Math.max(i.minimo * 2, 1) * 100)), bajo = i.stock < i.minimo, med = !bajo && i.stock <= i.minimo * 1.25;
              return (<tr key={i.id} className="border-t border-linea align-middle"><td className="px-3 py-3.5">{i.articulo}</td><td className="px-3 py-3.5">{i.variante ?? "—"}</td>
                <td className={`px-3 py-3.5 font-bold ${bajo ? "text-red-600" : med ? "text-[#B45309]" : ""}`}>{i.stock}</td><td className="px-3 py-3.5">{i.minimo}</td>
                {compra ? <td className="px-3 py-3.5 font-bold">comprar {falta(i)}</td> : (<>
                  <td className="px-3 py-3.5"><div className="h-2 w-32 rounded-full bg-[#E2E8F3]"><div className={`h-2 rounded-full ${bajo ? "bg-red-600" : med ? "bg-[#B45309]" : "bg-[#15803D]"}`} style={{ width: `${pct}%` }} /></div></td>
                  <td className="px-3 py-3.5"><AjusteStock id={i.id} /></td></>)}</tr>); })}
            {!(compra ? lista : items).length && <tr><td colSpan={6} className="px-3 py-10 text-center text-slate-400">{compra ? "Todo está por encima del mínimo." : "Aún no tienes artículos. Agrégalos abajo."}</td></tr>}
          </tbody></table></div>
      </div>
      <div className="space-y-5">
        <div className="rounded-2xl border border-linea bg-white p-5">{cab("Lista de compra", "list", "Artículos bajo el mínimo")}
          <ul className="mt-3 space-y-2 text-sm">{bajos.map(i => (<li key={i.id} className="flex justify-between font-bold"><span>{nombre(i)}</span><span>comprar {falta(i)}</span></li>))}
            {!bajos.length && <li className="font-normal text-slate-500">Todo está por encima del mínimo.</li>}</ul>
          {!!bajos.length && <CopiarLista texto={"Lista de compra:\n" + bajos.map(i => `- ${nombre(i)}: ${falta(i)}`).join("\n")} />}</div>
        <div className="rounded-2xl border border-linea bg-white p-5">{cab("Últimos movimientos", "clock")}
          <ul className="mt-3 space-y-3 text-sm">{(movs ?? []).map((m: any) => (<li key={m.id}><b className="block">{m.motivo}</b>
            <span className={`font-bold ${m.cantidad < 0 ? "text-red-600" : "text-[#15803D]"}`}>{m.cantidad > 0 ? "+" : "−"}{Math.abs(m.cantidad)} {m.articulo}{m.variante ? ` ${m.variante}` : ""}</span></li>))}
            {!movs?.length && <li className="text-slate-500">Sin movimientos todavía.</li>}</ul></div>
      </div>
    </div>
    <NuevoArticulo vacio={!items.length} />
  </>);
}
