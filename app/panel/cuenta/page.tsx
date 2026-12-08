import Link from "next/link";
import ConfigMetodos from "@/components/ConfigMetodos";
import Encabezado from "@/components/Encabezado";
import PlanUI from "@/components/PlanUI";
import PerfilForm from "@/components/PerfilForm";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Cuenta({ searchParams }: { searchParams: { v?: string } }) {
  const sb = supabaseServer(), v = searchParams.v === "pago" || searchParams.v === "plan" ? searchParams.v : "perfil";
  const { data: { user } } = await sb.auth.getUser();
  const { data: t } = await sb.from("talleres").select("id, nombre, plan, plan_vence").eq("owner_id", user!.id).maybeSingle();
  const { count: activos } = await sb.from("pedidos").select("id", { count: "exact", head: true }).neq("estado", "cobrado").is("cancelado_at", null);
  const { data: sols } = await sb.from("solicitudes_plan").select("plan, monto, estado, created_at").order("created_at", { ascending: false });
  const { data: metodos } = await sb.from("metodos_pago").select("tipo, activo, datos");
  const tab = (on: boolean) => `-mb-px py-2.5 text-sm ${on ? "border-b-2 border-brand font-bold text-brand" : "text-slate-500"}`;
  return (<>
    <Encabezado eyebrow="" titulo="Mi cuenta" sub="Administra la información de tu taller y cómo recibes tus pagos." />
    <div className="mt-5 flex gap-7 border-b border-linea"><Link href="/panel/cuenta" className={tab(v === "perfil")}>Perfil</Link><Link href="/panel/cuenta?v=pago" className={tab(v === "pago")}>Datos de pago</Link><Link href="/panel/cuenta?v=plan" className={tab(v === "plan")}>Plan</Link></div>
    {v === "perfil" && t && <PerfilForm id={t.id} nombre={t.nombre} email={user!.email ?? ""} />}
    {v === "pago" && t && <ConfigMetodos tallerId={t.id} actuales={(metodos ?? []) as any} />}
    {v === "plan" && t && <PlanUI plan={t.plan} activos={activos ?? 0} vence={t.plan_vence ?? null} solicitudes={(sols ?? []) as any} binanceId={process.env.NEXT_PUBLIC_BINANCE_ID ?? process.env.NEXT_PUBLIC_BINANCE_PAY_ID ?? ""} />}
  </>);
}
