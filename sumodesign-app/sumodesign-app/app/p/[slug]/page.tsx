import { corta } from "@/lib/fechas";
import Logo from "@/components/Logo";
import FormIntegrante from "@/components/FormIntegrante";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Inscripcion({ params }: { params: { slug: string } }) {
  const { data: p } = await supabaseServer().rpc("pedido_publico", { p_slug: params.slug });
  const caja = (t: string, d: string) => (<main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 text-center">
    <Logo alto={36} /><h1 className="mt-6 text-2xl font-extrabold">{t}</h1><p className="mt-2 text-slate-500">{d}</p></main>);
  if (!p) return caja("Enlace no válido", "Revisa que el enlace esté completo o pídele uno nuevo a tu coordinadora.");
  if (!p.abierto) return caja("Este pedido ya cerró", `El pedido “${p.nombre}” ya no recibe inscripciones. Habla con tu coordinadora.`);
  return (
    <main className="mx-auto max-w-md px-5 py-8">
      <div className="mb-6 flex justify-center"><Logo alto={34} /></div>
      <p className="text-xs font-semibold tracking-wider text-brand">{String(p.taller).toUpperCase()}</p>
      <h1 className="mt-1 text-2xl font-extrabold">{p.nombre}</h1>
      <p className="mt-1 text-sm text-slate-500">{p.producto} · US$ {Number(p.precio).toFixed(2)} · Inscríbete hasta el {corta(p.fecha_corte)}</p>
      <FormIntegrante slug={params.slug} pedido={p.nombre} />
    </main>);
}
