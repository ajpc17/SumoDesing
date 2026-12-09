import Link from "next/link";
import { notFound } from "next/navigation";
import AprobarDiseno from "@/components/AprobarDiseno";
import CopiarEnlace from "@/components/CopiarEnlace";
import Encabezado from "@/components/Encabezado";
import DisenoImagen from "@/components/DisenoImagen";
import EstadoPedido from "@/components/EstadoPedido";
import AccionesPedido from "@/components/AccionesPedido";
import Icono from "@/components/Icono";
import Kpi from "@/components/Kpi";
import TablaIntegrantes from "@/components/TablaIntegrantes";
import { corta, dias, enDias } from "@/lib/fechas";
import { usd } from "@/lib/pagos";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Detalle({ params, searchParams }: { params: { id: string }; searchParams: { nuevo?: string } }) {
  const { data: p } = await supabaseServer().from("pedidos").select("*, integrantes(*, pagos(*))").eq("id", params.id).maybeSingle();
  if (!p) notFound();
  const ints = [...(p.integrantes ?? [])].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at)) as any[];
  const tallas: Record<string, number> = {}; ints.forEach(i => tallas[i.talla] = (tallas[i.talla] ?? 0) + 1);
  const precio = Number(p.precio_unitario), total = ints.length * precio;
  const ok = ints.flatMap(i => i.pagos).filter((g: any) => g.estado === "pagado"), pagado = ok.reduce((s: number, g: any) => s + Number(g.monto), 0);
  const pagaron = new Set(ok.map((g: any) => g.integrante_id)).size, d = dias(p.fecha_corte);
  const cancelado = !!p.cancelado_at, editable = !cancelado && ["cotizado", "anticipo_recibido"].includes(p.estado);
  const caja = "rounded-2xl border border-linea bg-white p-5";
  return (<>
    <Link href="/panel/pedidos" className="text-sm text-brand">← Pedidos grupales</Link>
    <div className="mt-3"><Encabezado eyebrow={`Pedido / ${String(p.producto).toUpperCase()}`} titulo={p.nombre}
      sub={<>{p.coordinadora_nombre ? `Coordinadora: ${p.coordinadora_nombre}` : "Sin coordinadora asignada"}</>}>
      {!cancelado && <a href="#enlace" className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">Compartir enlace</a>}</Encabezado></div>
    {cancelado && <p className="mt-3 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700"><b>Pedido cancelado.</b> El enlace del grupo está cerrado. Sigue ocupando un lugar de tu plan hasta 30 días después de su creación.</p>}
    {editable && <div className="mt-3"><AccionesPedido p={{ id: p.id, nombre: p.nombre, fecha_corte: p.fecha_corte, coordinadora_nombre: p.coordinadora_nombre, precio_unitario: Number(p.precio_unitario), tieneIntegrantes: ints.length > 0 }} /></div>}
    <p className="mt-3 flex items-center gap-2 text-[13px] text-slate-500">Cierre: {corta(p.fecha_corte)} <span className={`rounded-full px-3 py-1 text-xs font-bold ${d <= 4 ? "bg-[#FEF3E2] text-[#B45309]" : "bg-[#EBEEF4] text-[#5B6475]"}`}>{enDias(p.fecha_corte)}</span></p>
    {searchParams.nuevo && <p className="mt-4 rounded-xl border border-green-500 bg-green-50 p-3 text-sm text-green-700">Pedido creado. Comparte el enlace con el grupo.</p>}
    {p.diseno_correccion && <p className="mt-4 rounded-xl border border-amber-400 bg-[#FEF3E2] p-3 text-sm text-[#B45309]"><b>La coordinadora pidió una corrección del diseño:</b> {p.diseno_correccion}</p>}
    {!cancelado && <EstadoPedido id={p.id} estado={p.estado} saldo={Math.max(0, total - pagado)} />}
    <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi t="Integrantes registrados" v={ints.length} icono="users" sub="integrantes en el pedido" /><Kpi t="Total del pedido" v={usd(total)} icono="list" sub={`${ints.length} × ${usd(precio)}`} />
      <Kpi t="Pagos confirmados" v={usd(pagado)} icono="check" color="green" sub={`${pagaron} integrantes`} /><Kpi t="Saldo por cobrar" v={usd(Math.max(0, total - pagado))} icono="card" oscuro sub="Solo se descuentan pagos confirmados" />
    </div>
    <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className={caja}>
        <div className="flex items-start justify-between gap-3"><div><h3 className="flex items-center gap-2 text-[18px]"><span className="text-brand"><Icono n="card" /></span>Integrantes y pagos</h3>
          <p className="mt-0.5 text-sm text-slate-500">Revisa los anticipos antes de pasar a producción.</p></div>
          <Link href={`/panel/pedidos/${p.id}/produccion`} className="rounded-xl border border-linea px-4 py-2 text-sm font-semibold">Hoja de producción</Link></div>
        <TablaIntegrantes ints={ints} precio={precio} slug={p.slug} pedido={p.nombre} activo={!cancelado} />
      </div>
      <div className="space-y-5">
        <div className={caja}><h3 className="flex items-center gap-2 text-[18px]"><span className="text-brand"><Icono n="box" /></span>Resumen para producir</h3><p className="mt-0.5 text-sm text-slate-500">{p.producto}</p>
          <div className="my-3 grid grid-cols-6 gap-1.5">{["XS", "S", "M", "L", "XL", "XXL"].map(t => (<div key={t} className="rounded-lg bg-[#EEF2F9] py-1.5 text-center text-[11px] text-slate-500"><b className="block text-[17px] text-navy">{tallas[t] ?? 0}</b>{t}</div>))}</div>
          <div className="space-y-2 border-t border-linea pt-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">Costo de materiales</span><b>{usd(ints.length * Number(p.costo_unitario))}</b></div>
            <div className="flex justify-between"><span className="text-slate-500">Ganancia estimada</span><b className="text-[#15803D]">{usd(ints.length * (precio - Number(p.costo_unitario)))}</b></div></div>
          </div>
        <div className={caja}><h3 className="flex items-center gap-2 text-[18px]">Diseño del pedido</h3><p className="mb-3 mt-0.5 text-sm text-slate-500">La coordinadora revisa y aprueba esta imagen.</p>
          <DisenoImagen pedidoId={p.id} imagen={p.diseno_imagen} bloqueado={!["cotizado", "anticipo_recibido"].includes(p.estado)} />
          <div className="mt-3 border-t border-linea pt-3"><AprobarDiseno id={p.id} aprobado={p.diseno_aprobado_at} /></div></div>
        <div id="enlace" className="space-y-5">
          <CopiarEnlace codigo={p.slug} mensaje={`Hola, inscríbete en el pedido "${p.nombre}" con este enlace:`} />
          <CopiarEnlace codigo={p.coord_token} ruta="c" titulo="Enlace para la coordinadora" mensaje={`Hola${p.coordinadora_nombre ? " " + p.coordinadora_nombre : ""}, aquí puedes seguir los pagos y aprobar el diseño de "${p.nombre}":`} />
        </div>
      </div>
    </div>
  </>);
}
