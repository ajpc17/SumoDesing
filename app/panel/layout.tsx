import Link from "next/link";
import { redirect } from "next/navigation";
import Icono from "@/components/Icono";
import Logo from "@/components/Logo";
import Migas from "@/components/Migas";
import ThemeToggle from "@/components/ThemeToggle";
import Nav, { NavConfig } from "@/components/Nav";
import { supabaseServer } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export const metadata = { title: "Panel del taller · SumoDesign" };
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const sb = supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/login");
  const { data: taller } = await sb.from("talleres").select("nombre, plan, plan_vence").eq("owner_id", user.id).maybeSingle();
  const { count } = await sb.from("pedidos").select("id", { count: "exact", head: true }).neq("estado", "cobrado").is("cancelado_at", null);
  const { count: pend } = await sb.from("pagos").select("id", { count: "exact", head: true }).eq("estado", "por_confirmar");
  const { data: admin } = await sb.rpc("es_admin");
  const vencido = !!taller?.plan_vence && taller.plan !== "gratis" && taller.plan_vence < new Date().toISOString().slice(0, 10), plan = vencido ? "gratis" : taller?.plan ?? "gratis", max = plan === "gratis" ? 2 : plan === "basico" ? 10 : 0, n = count ?? 0;
  return (
    <div className="tema-panel flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 flex-none flex-col bg-navy px-3 py-[22px] text-white md:flex print:!hidden">
        <div className="px-2 pb-4"><Logo variante="oscuro" alto={30} /></div>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <p className="mb-2 px-3 text-[11px] tracking-wider text-[#8FA5D0]">ESPACIO DEL TALLER</p>
          <Nav pagos={pend ?? 0} admin={!!admin} />
          <div className="mx-1 mt-4 hidden rounded-[14px] border border-[#274A8F] bg-[#12306A] p-3.5 text-[13px] text-[#C9D6F2] [@media(min-height:900px)]:block">
            <b className="mb-1 block font-display text-[15px] font-extrabold leading-snug text-white">Menos chats.<br />Más pedidos en orden.</b>Todo tu taller, en un lugar.
          </div>
        </div>
        <div className="flex-none pt-3">
          <Link href="/panel/pedidos/nuevo" className="mx-1 block rounded-xl bg-brand py-2.5 text-center text-sm font-bold">+ Nuevo pedido</Link>
          {max > 0 && (<div className="mx-1 mt-3 text-xs text-[#C9D6F2]"><div className="mb-1.5 flex justify-between"><b className="text-white">Plan {plan === "basico" ? "Básico" : "Gratis"}</b><span>{n} de {max} pedidos</span></div>
            <div className="h-1.5 rounded-full bg-[#12306A]"><div className="h-1.5 rounded-full bg-[#6FB1FF]" style={{ width: `${Math.min(100, n / max * 100)}%` }} /></div></div>)}
        </div>
        <div className="mt-3 flex-none border-t border-[#274A8F] pt-2"><NavConfig /><ThemeToggle /></div>
        <div className="mt-2 flex-none px-3 text-[13px]">
          <form action="/auth/salir" method="post"><button className="mb-2 flex items-center gap-2 text-[#8FA5D0] hover:text-white"><Icono n="logout" c="h-4 w-4" />Cerrar sesión</button></form>
          <b className="block">{taller?.nombre ?? "Mi taller"}</b><span className="text-[#8FA5D0]">Taller de sublimación</span>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4 border-b border-linea bg-white px-6 py-[18px] text-sm text-slate-500 md:px-8 print:hidden">
          <Migas /><span className="text-right text-xs leading-tight"><b className="block text-[13px] text-navy">{taller?.nombre ?? "Mi taller"}</b>Dueño del taller</span>
        </div>
        <main className="max-w-[1280px] p-6 pb-14 md:px-8 md:py-7 print:p-0">{children}</main>
      </div>
    </div>);
}
