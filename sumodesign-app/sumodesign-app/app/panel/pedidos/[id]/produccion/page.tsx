import Link from "next/link";
import { notFound } from "next/navigation";
import BotonImprimir from "@/components/BotonImprimir";
import { estadoPago } from "@/lib/pagos";
import { ESTADOS } from "@/lib/estados";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Hoja({ params }: { params: { id: string } }) {
  const { data: p } = await supabaseServer().from("pedidos").select("*, integrantes(*, pagos(*))").eq("id", params.id).maybeSingle();
  if (!p) notFound();
  const ints = [...(p.integrantes ?? [])].sort((a: any, b: any) => a.nombre.localeCompare(b.nombre));
  const tallas: Record<string, number> = {}; ints.forEach((i: any) => tallas[i.talla] = (tallas[i.talla] ?? 0) + 1);
  return (<div className="max-w-3xl">
    <div className="flex items-center justify-between print:hidden"><Link href={`/panel/pedidos/${p.id}`} className="text-sm text-brand">← Volver al pedido</Link><BotonImprimir /></div>
    <p className="mt-4 text-xs font-semibold tracking-wider text-slate-400">HOJA DE PRODUCCIÓN</p>
    <h1 className="text-3xl font-extrabold">{p.nombre}</h1>
    <p className="mt-1 text-sm text-slate-600">{p.producto}{p.diseno ? ` · Diseño: ${p.diseno}` : ""} · Corte {p.fecha_corte} · Estado: {ESTADOS[p.estado]}</p>
    <p className="mt-1 text-sm">{p.diseno_aprobado_at ? `Diseño aprobado el ${new Date(p.diseno_aprobado_at).toLocaleDateString("es-VE")}` : "⚠ Diseño sin aprobar"}</p>
    <h2 className="mt-6 font-extrabold">Resumen por talla · {ints.length} prendas</h2>
    <div className="mt-2 flex flex-wrap gap-2">{Object.entries(tallas).map(([t, n]) => <span key={t} className="rounded-lg border border-linea bg-white px-4 py-2 text-sm font-semibold">{t} × {n}</span>)}</div>
    <table className="mt-6 w-full border-collapse text-left text-sm">
      <thead><tr className="border-b-2 border-navy text-xs uppercase">{["", "#", "Integrante", "Talla", "Nombre en la espalda", "Detalle", "Pago"].map(h => <th key={h} className="px-2 py-2">{h}</th>)}</tr></thead>
      <tbody>{ints.map((i: any, n: number) => (<tr key={i.id} className="border-b border-linea">
        <td className="px-2 py-3"><span className="inline-block h-4 w-4 border border-navy" /></td><td className="px-2 py-3">{n + 1}</td>
        <td className="px-2 py-3 font-semibold">{i.nombre}</td><td className="px-2 py-3">{i.talla}</td><td className="px-2 py-3">{i.nombre_espalda ?? "—"}</td>
        <td className="px-2 py-3">{i.detalle ?? "—"}</td><td className="px-2 py-3">{estadoPago(i.pagos ?? [])}</td></tr>))}
        {!ints.length && <tr><td colSpan={7} className="py-8 text-center text-slate-400">Sin integrantes inscritos.</td></tr>}</tbody></table>
  </div>);
}
