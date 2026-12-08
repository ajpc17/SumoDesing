import ControlPagos from "@/components/ControlPagos";
import Encabezado from "@/components/Encabezado";
import { tasaBcv } from "@/lib/bcv";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Pagos() {
  const sb = supabaseServer();
  const { data: t } = await sb.from("talleres").select("id, tasa_bs, tasa_auto").maybeSingle();
  const bcv = await tasaBcv(), auto = t?.tasa_auto ?? true;
  const { data } = await sb.from("pagos").select("*, integrantes(nombre), pedidos(nombre)").order("created_at", { ascending: false });
  const { data: peds } = await sb.from("pedidos").select("precio_unitario, integrantes(count)").neq("estado", "cobrado").is("cancelado_at", null);
  const importe = ((peds ?? []) as any[]).reduce((s, p) => s + Number(p.precio_unitario) * (p.integrantes?.[0]?.count ?? 0), 0);
  const pagos = ((data ?? []) as any[]).map(p => ({ id: p.id, pedido_id: p.pedido_id, monto: p.monto, metodo: p.metodo, referencia: p.referencia, estado: p.estado, motivo_rechazo: p.motivo_rechazo, comprobante_path: p.comprobante_path, integrante: p.integrantes?.nombre ?? "—", pedido: p.pedidos?.nombre ?? "—" }));
  const paths = pagos.map(p => p.comprobante_path).filter(Boolean) as string[];
  const { data: firmadas } = paths.length ? await sb.storage.from("comprobantes").createSignedUrls(paths, 3600) : { data: [] as any[] };
  const urls: Record<string, string> = {}; pagos.forEach(p => { const u = firmadas?.find((x: any) => x.path === p.comprobante_path)?.signedUrl; if (u) urls[p.id] = u; });
  return (<>
    <Encabezado titulo="Control de pagos" sub="Revisa comprobantes y lleva el control de los cobros del taller." />
    <ControlPagos pagos={pagos} urls={urls} tasa={Number(t?.tasa_bs ?? 0)} tallerId={t?.id ?? ""} importe={importe} tasaAuto={bcv?.valor ?? null} fechaAuto={bcv?.fecha ?? ""} auto={auto} />
  </>);
}
