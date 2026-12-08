import Link from "next/link";
import { notFound } from "next/navigation";
import BotonImprimir from "@/components/BotonImprimir";
import Encabezado from "@/components/Encabezado";
import { corta } from "@/lib/fechas";
import { urlDiseno } from "@/lib/storage";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Hoja({ params }: { params: { id: string } }) {
  const { data: p } = await supabaseServer().from("pedidos").select("*, integrantes(*)").eq("id", params.id).maybeSingle();
  if (!p) notFound();
  const ints = [...(p.integrantes ?? [])].sort((a: any, b: any) => a.nombre.localeCompare(b.nombre)) as any[];
  const tallas: Record<string, number> = {}; ints.forEach(i => tallas[i.talla] = (tallas[i.talla] ?? 0) + 1);
  const num = `#${String(p.slug).slice(0, 4).toUpperCase()}`;
  return (<>
    <div className="print:hidden"><Link href={`/panel/pedidos/${p.id}`} className="text-sm text-brand">← Volver al pedido</Link>
      <div className="mt-3"><Encabezado titulo="Hoja de producción" sub="Vista de impresión · A4 vertical · 210 × 297 mm"><BotonImprimir /></Encabezado></div>
      {!p.diseno_aprobado_at && <p className="mt-4 max-w-[760px] rounded-xl bg-[#FEF3E2] p-3 text-sm text-[#B45309]">⚠ El diseño de este pedido todavía no está aprobado. Esta hoja lo indica al imprimirla.</p>}</div>
    <article className="mx-auto mt-6 max-w-[760px] bg-white p-12 text-navy shadow-sm print:mt-0 print:max-w-none print:p-0 print:shadow-none">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500">SumoDesign / Hoja de producción</p>
      <h2 className="mt-4 text-[34px] leading-tight">{p.nombre}</h2>
      <p className="mt-2 text-[15px] text-slate-500">Pedido {num} · {p.producto}{p.diseno ? ` · Diseño: ${p.diseno}` : ""}</p>
      <p className="mt-1 text-sm text-slate-500">{p.coordinadora_nombre ? `Coordinadora: ${p.coordinadora_nombre} · ` : ""}Corte {corta(p.fecha_corte)}{p.diseno_aprobado_at ? "" : " · ⚠ Diseño sin aprobar"}</p>
      <hr className="my-6 border-linea" />
      <h3 className="text-[20px]">Resumen por talla</h3>
      <div className="mt-4 grid grid-cols-6 gap-3">{["XS", "S", "M", "L", "XL", "XXL"].map(t => (<div key={t} className="rounded-xl bg-[#EEF2F9] py-3 text-center text-[13px] text-slate-500">{t}<b className="block text-[26px] text-navy">{tallas[t] ?? 0}</b></div>))}</div>
      <p className="mt-5 text-[18px] font-bold">Total: {ints.length} prendas</p>
      {p.diseno_imagen && <>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={urlDiseno(p.diseno_imagen)} alt="Diseño del pedido" className="mt-5 max-h-64 rounded-xl border border-linea object-contain" /></>}
      <hr className="my-6 border-linea" />
      <h3 className="text-[20px]">Detalle de integrantes</h3>
      <table className="mt-4 w-full border-collapse text-left text-[15px]">
        <thead><tr className="bg-[#EEF2F9] text-xs uppercase text-slate-600">{["Integrante", "Talla", "Nombre en la espalda", "Descripción / Detalles"].map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{ints.map(i => (<tr key={i.id} className="border-b border-linea"><td className="px-4 py-3.5">{i.nombre}</td><td className="px-4 py-3.5 font-bold">{i.talla}</td>
          <td className={`px-4 py-3.5 ${i.nombre_espalda ? "" : "text-slate-400"}`}>{i.nombre_espalda ?? "Sin nombre en espalda"}</td><td className="px-4 py-3.5">{i.detalle ?? "—"}</td></tr>))}
          {!ints.length && <tr><td colSpan={4} className="py-8 text-center text-slate-400">Sin integrantes inscritos.</td></tr>}</tbody></table>
      <p className="mt-8 text-xs text-slate-500">Detalle mostrado: {ints.length} integrantes inscritos</p>
      <div className="mt-8 flex justify-between text-xs font-bold uppercase tracking-wider text-slate-500"><span>SumoDesign · Pedido {num}</span><span>A4</span></div>
    </article>
  </>);
}
