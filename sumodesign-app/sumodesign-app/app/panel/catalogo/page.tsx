import CatalogoUI from "@/components/CatalogoUI";
import Encabezado from "@/components/Encabezado";
import Kpi from "@/components/Kpi";
import { usd } from "@/lib/pagos";
import { supabaseServer } from "@/lib/supabase/server";
export default async function Catalogo() {
  const sb = supabaseServer();
  const { data } = await sb.from("productos").select("*").order("created_at");
  const { data: inv } = await sb.from("inventario").select("articulo, stock").eq("articulo", "Franela");
  const P = ((data ?? []) as any[]).map(p => ({ ...p, precio: Number(p.precio), costo: Number(p.costo) })), pub = P.filter(p => p.estado === "publicado").length;
  const fr = P.find(p => p.categoria === "Franelas" && p.estado === "publicado"), prendas = ((inv ?? []) as any[]).reduce((s, i) => s + i.stock, 0);
  return (<>
    <Encabezado titulo="Catálogo de productos" sub="Organiza tus productos, define precios y prepara nuevos pedidos." />
    <div className="my-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi t="Productos del catálogo" v={P.length} icono="list" sub={`${pub} publicados · ${P.length - pub} borrador`} /><Kpi t="Precio de franela" v={fr ? usd(fr.precio) : "—"} icono="dollar" sub={fr?.nombre ?? "Sin franela publicada"} />
      <Kpi t="Tallas disponibles" v="XS – XXL" icono="shirt" sub="6 tallas para franelas" /><Kpi t="Prendas disponibles" v={prendas} icono="box" color="green" sub="Franelas en inventario" />
    </div>
    <CatalogoUI productos={P} />
  </>);
}
