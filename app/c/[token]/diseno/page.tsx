import Link from "next/link";
import Denegado from "@/components/Denegado";
import DisenoAcciones from "@/components/DisenoAcciones";
import { urlDiseno } from "@/lib/storage";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Diseno({ params }: { params: { token: string } }) {
  const { data: p } = await supabaseServer().rpc("coord_pedido", { p_token: params.token });
  if (!p) return <Denegado />;
  const abierto = ["cotizado", "anticipo_recibido"].includes(p.estado);
  return (<>
    <Link href={`/c/${params.token}`} className="text-[15px] font-semibold text-brand">← Volver al seguimiento</Link>
    <p className="mt-5 text-xs font-bold uppercase tracking-wider text-brand">Pedido · {p.nombre}</p>
    <h1 className="mt-2 text-[32px] leading-tight">Revisa el diseño antes de producir</h1>
    <p className="mt-2 text-slate-500">Lo que apruebes es exactamente lo que se va a sublimar en todas las prendas.</p>
    <span className={`mt-4 inline-block rounded-full px-4 py-2 text-sm font-bold ${p.aprobado_at ? "bg-[#E7F7EE] text-[#15803D]" : "bg-[#FEF3E2] text-[#B45309]"}`}>{p.aprobado_at ? "Aprobado" : p.correccion ? "Corrección solicitada" : "Pendiente de aprobación"}</span>
    <div className="mt-4 rounded-2xl border border-linea bg-white p-4">
      {p.diseno_imagen ? /* eslint-disable-next-line @next/next/no-img-element */ <a href={urlDiseno(p.diseno_imagen)} target="_blank" rel="noreferrer"><img src={urlDiseno(p.diseno_imagen)} alt="Diseño del pedido" className="max-h-[460px] w-full object-contain" /></a>
        : <div className="py-16 text-center"><p className="text-lg font-bold">El taller todavía no adjunta la imagen del diseño</p><p className="mt-2 text-sm text-slate-500">Cuando la suba, podrás revisarla y aprobarla aquí.</p></div>}</div>
    {p.correccion && <p className="mt-4 rounded-xl bg-[#FEF3E2] p-3 text-sm text-[#B45309]"><b>Corrección enviada al taller:</b> {p.correccion}</p>}
    <div className="mt-4 rounded-2xl border border-linea bg-white p-5"><h3 className="text-[18px]">Revisa con calma</h3>
      <ul className="mt-3 space-y-3 text-[15px]">{["Ortografía de cada palabra", "Fecha y nombre del evento", "Colores y posición del diseño"].map(x => <li key={x} className="flex items-center gap-3"><span className="grid h-6 w-6 place-items-center rounded-full border-2 border-brand text-xs text-brand">✓</span>{x}</li>)}</ul></div>
    {p.diseno_imagen && <DisenoAcciones token={params.token} aprobado={!!p.aprobado_at} abierto={abierto} />}
  </>);
}
