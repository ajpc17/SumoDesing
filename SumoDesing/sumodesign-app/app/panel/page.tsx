import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function Panel() {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: taller } = await sb.from("talleres").select("nombre, plan").eq("owner_id", user.id).maybeSingle();
  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-60 flex-col bg-navy p-5 text-white md:flex">
        <div className="mb-8 text-xl font-extrabold">sumo<span className="text-blue-400">Design</span></div>
        <p className="mb-2 text-xs tracking-wider text-blue-200">ESPACIO DEL TALLER</p>
        {["Resumen", "Pedidos grupales", "Pagos", "Inventario", "Catálogo"].map((x, i) => (
          <span key={x} className={`mb-1 rounded-lg px-3 py-2 text-sm ${i === 0 ? "bg-brand" : "text-blue-100"}`}>{x}</span>))}
        <form action="/auth/salir" method="post" className="mt-auto"><button className="text-sm text-blue-200">← Cerrar sesión</button></form>
      </aside>
      <main className="flex-1 p-8">
        <p className="text-xs font-semibold tracking-wider text-brand">ESPACIO DEL TALLER</p>
        <h1 className="mt-1 text-3xl font-extrabold">Hola, {taller?.nombre ?? "taller"}</h1>
        <p className="mt-1 text-slate-500">Sesión iniciada como {user.email} · Plan {taller?.plan ?? "gratis"}.</p>
        <div className="mt-6 max-w-lg rounded-2xl border border-linea bg-white p-5 text-sm">
          Sprint 1 listo: cuenta, sesión y base de datos. Siguiente: pedido y enlace para el grupo (H1, H15, H2).
        </div>
      </main>
    </div>);
}
