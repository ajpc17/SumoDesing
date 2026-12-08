import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import Encabezado from "@/components/Encabezado";
import { ESTADOS, PILL } from "@/lib/estados";
export default async function Pedidos({ searchParams }: { searchParams: { v?: string } }) {
  const cobrados = searchParams.v === "cobrados";
  const sb = supabaseServer();
  const q = sb.from("pedidos").select("id, nombre, producto, estado, fecha_corte, integrantes(count)").order("created_at", { ascending: false });
  const { data } = await (cobrados ? q.eq("estado", "cobrado") : q.neq("estado", "cobrado"));
  const tab = (on: boolean) => `-mb-px py-2.5 text-sm ${on ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`;
  return (<>
    <Encabezado titulo="Pedidos grupales" sub="Todos los pedidos de tu taller."><Link href="/panel/pedidos/nuevo" className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">+ Nuevo pedido</Link></Encabezado>
    <div className="mt-5 flex gap-6 border-b border-linea">
      <Link href="/panel/pedidos" className={tab(!cobrados)}>Activos</Link>
      <Link href="/panel/pedidos?v=cobrados" className={tab(cobrados)}>Cobrados</Link>
    </div>
    <div className="mt-4 overflow-x-auto rounded-2xl border border-linea bg-white">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase text-slate-400"><tr>{["Pedido", "Producto", "Integrantes", "Fecha de corte", "Estado", ""].map(h => <th key={h} className="px-5 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>
          {(data ?? []).map((p: any) => (
            <tr key={p.id} className="border-t border-linea">
              <td className="px-5 py-4 font-semibold">{p.nombre}</td><td className="px-5 py-4">{p.producto}</td>
              <td className="px-5 py-4">{p.integrantes?.[0]?.count ?? 0}</td><td className="px-5 py-4">{p.fecha_corte}</td>
              <td className="px-5 py-4"><span className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold ${PILL[p.estado]}`}>{ESTADOS[p.estado]}</span></td>
              <td className="whitespace-nowrap px-5 py-4"><Link href={`/panel/pedidos/${p.id}`} className="font-semibold text-brand">Ver detalle</Link></td>
            </tr>))}
          {!data?.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-slate-400">{cobrados ? "Aún no tienes pedidos cobrados." : "Aún no tienes pedidos activos. Crea el primero con “Nuevo pedido”."}</td></tr>}
        </tbody>
      </table>
    </div>
  </>);
}
