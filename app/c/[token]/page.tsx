import Link from "next/link";
import CopiarEnlace from "@/components/CopiarEnlace";
import Denegado from "@/components/Denegado";
import RepetirPedido from "@/components/RepetirPedido";
import Seguimiento from "@/components/Seguimiento";
import { corta } from "@/lib/fechas";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Coordinadora({ params }: { params: { token: string } }) {
  const { data: p } = await supabaseServer().rpc("coord_pedido", { p_token: params.token });
  if (!p) return <Denegado />;
  const ints = p.integrantes as { nombre: string; talla: string; estado: string; motivo: string | null; pagado?: number; saldo?: number }[], pagados = ints.filter(i => i.estado === "pagado").length, pct = ints.length ? Math.round(pagados / ints.length * 100) : 0,
    cobrado = ints.reduce((t, i) => t + Number(i.pagado ?? 0), 0), esperado = Number(p.precio) * ints.length;
  return (<>
    <p className="text-xs font-bold uppercase tracking-wider text-brand">Pedidos grupales</p>
    <h1 className="mt-2 text-[32px] leading-tight">Seguimiento del pedido</h1><p className="mt-1 text-slate-500">{p.nombre}</p>
    <div className="mt-5 rounded-2xl border border-linea bg-white p-5">
      <p className="font-display text-[30px] font-extrabold">{pagados} de {ints.length} pagados</p>
      {esperado > 0 && <p className="mt-1 text-sm text-slate-500">Cobrado confirmado: US$ {cobrado.toFixed(2)} de US$ {esperado.toFixed(2)}</p>}
      <div className="mt-3 h-2.5 rounded-full bg-[#E8F0FF]"><div className="h-2.5 rounded-full bg-brand" style={{ width: `${pct}%` }} /></div>
      <p className="mt-3 text-sm text-slate-500">Fecha de corte · {corta(p.fecha_corte)}</p></div>
    <Link href={`/c/${params.token}/diseno`} className="mt-4 flex items-center justify-between rounded-2xl border border-linea bg-white p-4">
      <span><b className="block">Diseño del pedido</b><small className={p.aprobado_at ? "text-[#15803D]" : "text-[#B45309]"}>{p.aprobado_at ? "Aprobado" : p.correccion ? "Corrección solicitada" : !p.diseno_imagen ? "El taller aún no sube la imagen" : "Pendiente de aprobación"}</small></span><span className="font-bold text-brand">Revisar ›</span></Link>
    <Seguimiento ints={ints} slug={p.slug} pedido={p.nombre} producto={p.producto} fecha={corta(p.fecha_corte)} />
    <div className="mt-6"><CopiarEnlace codigo={p.slug} mensaje={`Hola, inscríbete en el pedido "${p.nombre}" con este enlace:`} /></div>
    <RepetirPedido token={params.token} nombre={p.nombre} />
  </>);
}
