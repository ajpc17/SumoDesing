import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import Encabezado from "@/components/Encabezado";
import Paginacion from "@/components/Paginacion";
import { ESTADOS, PILL } from "@/lib/estados";
export default async function Pedidos({ searchParams }: { searchParams: { v?: string; p?: string } }) {
  const TAM = 20, pagina = Math.max(1, parseInt(searchParams.p ?? "1", 10) || 1);
  const cobrados = searchParams.v === "cobrados", cancelados = searchParams.v === "cancelados";
  const sb = supabaseServer();
  const q = sb.from("pedidos").select("id, nombre, producto, estado, fecha_corte, integrantes(id, pagos(estado))", { count: "exact" }).order("created_at", { ascending: false }).range((pagina - 1) * TAM, pagina * TAM - 1);
  const { data, count } = await (cancelados ? q.not("cancelado_at", "is", null) : cobrados ? q.eq("estado", "cobrado").is("cancelado_at", null) : q.neq("estado", "cobrado").is("cancelado_at", null));
  const tab = (on: boolean) => `-mb-px py-2.5 text-sm ${on ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`;
  return (<>
    <Encabezado titulo="Pedidos grupales" sub="Todos los pedidos de tu taller."><Link href="/panel/pedidos/nuevo" className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">+ Nuevo pedido</Link></Encabezado>
    <div className="mt-5 flex gap-6 border-b border-linea">
      <Link href="/panel/pedidos" className={tab(!cobrados && !cancelados)}>Activos</Link>
      <Link href="/panel/pedidos?v=cobrados" className={tab(cobrados)}>Cobrados</Link>
      <Link href="/panel/pedidos?v=cancelados" className={tab(cancelados)}>Cancelados</Link>
    </div>
    <div className="mt-4 overflow-x-auto rounded-2xl border border-linea bg-white">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-400"><tr>{["Pedido", "Producto", "Avance de pagos", "Fecha de corte", "Estado", ""].map(h => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {(data ?? []).map((p: any) => (
            <tr key={p.id} className="border-t border-linea">
              <td className="px-5 py-4 font-semibold">{p.nombre}</td><td className="px-5 py-4">{p.producto}</td>
              <td className="px-5 py-4">{(() => { const t = p.integrantes?.length ?? 0, ok = (p.integrantes ?? []).filter((i: any) => i.pagos?.some((g: any) => g.estado === "pagado")).length; return (<div className="min-w-[120px]"><span className="text-xs font-semibold">{ok}/{t} pagaron</span><div className="mt-1 h-1.5 rounded-full bg-[#EEF2F9]"><div className="h-1.5 rounded-full bg-green-500" style={{ width: `${t ? ok / t * 100 : 0}%` }} /></div></div>); })()}</td><td className="px-5 py-4">{p.fecha_corte}</td>
              <td className="px-5 py-4"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${PILL[p.estado]}`}>{ESTADOS[p.estado]}</span></td>
              <td className="whitespace-nowrap px-5 py-4"><Link href={`/panel/pedidos/${p.id}`} className="font-semibold text-brand">Ver detalle</Link></td>
            </tr>))}
          {!data?.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">{cancelados ? "No tienes pedidos cancelados." : cobrados ? "Aún no tienes pedidos cobrados." : "Aún no tienes pedidos activos. Crea el primero con “Nuevo pedido”."}</td></tr>}
        </tbody>
      </table>
    </div>
    <Paginacion total={count ?? 0} pagina={pagina} tam={TAM} base={`/panel/pedidos${cancelados ? "?v=cancelados" : cobrados ? "?v=cobrados" : ""}`} />
  </>);
}
