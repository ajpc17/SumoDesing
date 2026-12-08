import Icono from "@/components/Icono";
import Logo from "@/components/Logo";
import FormIntegrante from "@/components/FormIntegrante";
import { corta, dias } from "@/lib/fechas";
import { urlDiseno } from "@/lib/storage";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const { data: p } = await supabaseServer().rpc("pedido_publico", { p_slug: params.slug });
  if (!p) return { title: "Enlace no válido · SumoDesign" };
  const titulo = `${p.nombre} · SumoDesign`, desc = `Inscríbete en el pedido “${p.nombre}”${p.coordinadora ? `, organizado por ${p.coordinadora}` : ""}. Elige tu talla y registra tu anticipo.`;
  return { title: titulo, description: desc, openGraph: { title: titulo, description: desc, ...(p.diseno_imagen ? { images: [urlDiseno(p.diseno_imagen)] } : {}) } };
}
const Marco = ({ children }: { children: React.ReactNode }) => (<div className="mx-auto min-h-screen max-w-[480px] bg-fondo">
  <header className="flex items-center justify-between border-b border-linea bg-white px-5 py-4"><Logo alto={30} /><span className="flex items-center gap-2 text-sm text-slate-500"><span className="text-brand"><Icono n="check" c="h-4 w-4" /></span>Sin registro</span></header>
  <main className="px-5 pb-12 pt-6">{children}</main>
  <footer className="px-5 pb-10 text-center text-xs text-slate-400"><a href="/privacidad">Privacidad</a> · <a href="/terminos">Términos</a></footer></div>);
export default async function Inscripcion({ params }: { params: { slug: string } }) {
  const { data: p } = await supabaseServer().rpc("pedido_publico", { p_slug: params.slug });
  const caja = (t: string, d: string) => (<Marco><div className="pt-14 text-center"><h1 className="text-2xl">{t}</h1><p className="mt-2 text-slate-500">{d}</p></div></Marco>);
  if (!p) return caja("Enlace no válido", "Revisa que el enlace esté completo o pídele uno nuevo a tu coordinadora.");
  if (!p.abierto) return (<Marco><div className="pt-10 text-center"><h1 className="text-2xl">Este pedido ya cerró</h1><p className="mt-2 text-slate-500">El pedido “{p.nombre}” ya no recibe inscripciones. Habla con tu coordinadora.</p></div><FormIntegrante slug={params.slug} pedido={p.nombre} cerrado /></Marco>);
  const d = dias(p.fecha_corte), queda = d <= 0 ? "Cierra hoy" : d === 1 ? "Te queda 1 día" : `Te quedan ${d} días`;
  return (<Marco>
    <p className="text-xs font-bold uppercase tracking-wider text-brand">Te invitaron a un pedido</p>
    <h1 className="mt-3 text-[38px] leading-[1.1]">{p.nombre}</h1>
    <p className="mt-2 text-[16px] text-slate-500">{p.coordinadora ? `Organizado por ${p.coordinadora}` : `Taller ${p.taller}`}</p>
    <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#FEF3E2] px-4 py-3.5 text-[16px] text-[#B45309]"><Icono n="clock" c="h-5 w-5" />Cierra el {corta(p.fecha_corte)} · {queda}</div>
    <div className="mt-5 flex items-center gap-4 rounded-3xl border border-linea bg-white p-4">
      {p.diseno_imagen /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={urlDiseno(p.diseno_imagen)} alt="Diseño" className="h-[96px] w-[96px] flex-none rounded-2xl border border-linea object-cover" />
        : <div className="grid h-[96px] w-[96px] flex-none place-items-center overflow-hidden rounded-2xl bg-navy p-2 text-center text-[12px] font-extrabold uppercase leading-tight text-white">{(p.diseno || p.nombre).slice(0, 36)}</div>}
      <div className="min-w-0"><p className="text-[19px] font-bold leading-snug">{p.producto}</p>{p.diseno && <p className="text-sm text-slate-500">Diseño {p.diseno}</p>}
        <p className="mt-1"><span className="font-display text-[26px] font-extrabold">US$ {Number(p.precio).toFixed(2)}</span> <span className="text-sm text-slate-500">por unidad</span></p></div></div>
    <FormIntegrante slug={params.slug} pedido={p.nombre} />
  </Marco>);
}
