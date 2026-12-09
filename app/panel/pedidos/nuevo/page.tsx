"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
const PRODUCTOS: Record<string, number> = { "Franela personalizada": 12, "Taza 11oz": 8, "Gorra trucker": 10 };
type E = Record<string, string>;
export default function NuevoPedido() {
  const router = useRouter(), sb = supabaseBrowser();
  const [e, setE] = useState<E>({}), [carga, setCarga] = useState(false), [prod, setProd] = useState("Franela personalizada");
  const [precio, setPrecio] = useState("12"), [costo, setCosto] = useState(0), [cat, setCat] = useState<{ nombre: string; precio: number; costo: number }[]>([]), [limite, setLimite] = useState(false), [datos, setDatos] = useState<null | Record<string, string>>(null), [lim, setLim] = useState({ n: 2, max: 2, plan: "Gratis" });
  useEffect(() => { (async () => {
    const { data: ps } = await sb.from("productos").select("nombre, precio, costo").eq("estado", "publicado").order("created_at");
    if (ps?.length) { const l = ps.map((x: any) => ({ nombre: x.nombre, precio: Number(x.precio), costo: Number(x.costo) })); setCat(l); setProd(l[0].nombre); setPrecio(String(l[0].precio)); setCosto(l[0].costo); }
    const { data: t } = await sb.from("talleres").select("plan").maybeSingle(); const { data: cupo } = await sb.rpc("mi_cupo"), count = Number(cupo ?? 0);
    const max = t?.plan === "gratis" ? 2 : t?.plan === "basico" ? 10 : 0; setLim({ n: count ?? 0, max, plan: t?.plan === "basico" ? "Básico" : "Gratis" }); if (max && (count ?? 0) >= max) setLimite(true);
  })(); }, []); // eslint-disable-line
  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim(), er: E = {};
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    if (v("nombre").length < 3) er.nombre = "Ponle un nombre al pedido (mínimo 3 letras).";
    if (!(Number(precio) > 0)) er.precio = "Ingresa un precio mayor que 0.";
    if (!v("fecha")) er.fecha = "Elige la fecha de corte.";
    else if (new Date(v("fecha") + "T00:00:00") < hoy) er.fecha = "La fecha de corte no puede ser pasada.";
    if (v("email") && !/^\S+@\S+\.\S+$/.test(v("email"))) er.email = "Ingresa un correo válido.";
    setE(er); if (Object.keys(er).length) return;
    const d = { nombre: v("nombre"), diseno: v("diseno"), fecha: v("fecha"), coord: v("coord"), email: v("email") };
    if (lim.max) return setDatos(d);
    crear(d);
  }
  async function crear(v: Record<string, string>) {
    setCarga(true);
    const { data, error } = await sb.from("pedidos").insert({
      nombre: v.nombre, producto: prod, diseno: v.diseno || null, precio_unitario: Number(precio), costo_unitario: costo, fecha_corte: v.fecha,
      coordinadora_nombre: v.coord || null, coordinadora_email: v.email || null,
    } as never).select("id").single();
    setCarga(false); setDatos(null);
    if (error) { if (/limite_plan/.test(error.message)) return setLimite(true); return setE({ top: "No se pudo crear el pedido: " + error.message }); }
    router.push(`/panel/pedidos/${data.id}?nuevo=1`);
  }
  const lab = (k: string, t: string) => <label className={`mb-1 block text-sm font-semibold ${e[k] ? "text-red-600" : ""}`}>{t}</label>;
  const err = (k: string) => e[k] && <p className="mt-1 text-xs text-red-600">{e[k]}</p>;
  return (<>
    <Link href="/panel/pedidos" className="text-sm text-brand">← Pedidos grupales</Link>
    <h1 className="mt-2 text-3xl font-extrabold">Nuevo pedido</h1>
    <p className="mt-1 text-slate-500">Al crearlo se genera un enlace único para que el grupo se inscriba.</p>
    {datos && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDatos(null)}><div className="w-full max-w-md rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
      <h2 className="text-xl">¿Crear este pedido?</h2>
      <p className="mt-2 text-sm text-slate-600">Al crear <b>{datos.nombre}</b> ocuparás <b>1 lugar de tu plan {lim.plan}</b>: pasarás de {lim.n} a {lim.n + 1} de {lim.max} pedidos.</p>
      <p className="mt-2 rounded-xl bg-[#FEF3E2] p-3 text-sm text-[#B45309]">Una vez creado, el lugar no se devuelve si lo cancelas. Se libera cuando el pedido se cobra, o 30 días después de su creación si fue cancelado. Si solo te equivocas en un dato, puedes editarlo.</p>
      <div className="mt-5 flex justify-end gap-2"><button onClick={() => setDatos(null)} className="rounded-xl border border-linea bg-white px-4 py-2.5 text-sm font-semibold">Volver</button>
        <button disabled={carga} onClick={() => crear(datos)} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60">{carga ? "Creando…" : "Sí, crear pedido"}</button></div></div></div>)}
    <form onSubmit={enviar} noValidate className="mt-6 max-w-xl rounded-2xl border border-linea bg-white p-6">
      {e.top && <p className="mb-4 rounded-xl border border-red-500 p-3 text-sm text-red-600">{e.top}</p>}
      <div>{lab("nombre", "Nombre del pedido")}<input name="nombre" className={`campo ${e.nombre ? "!border-red-500" : ""}`} placeholder="Ej.: Encuentro de jóvenes 2026" />{err("nombre")}</div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>{lab("prod", "Producto")}
          <select className="campo" value={prod} onChange={x => { setProd(x.target.value); const c = cat.find(k => k.nombre === x.target.value); setPrecio(String(c ? c.precio : PRODUCTOS[x.target.value])); setCosto(c ? c.costo : 0); }}>
            {(cat.length ? cat.map(c => c.nombre) : Object.keys(PRODUCTOS)).map(p => <option key={p}>{p}</option>)}</select></div>
        <div>{lab("precio", "Precio por unidad (US$)")}<input value={precio} onChange={x => setPrecio(x.target.value)} inputMode="decimal" className={`campo ${e.precio ? "!border-red-500" : ""}`} />{err("precio")}</div>
      </div>
      <div className="mt-4">{lab("diseno", "Diseño (opcional)")}<input name="diseno" className="campo" placeholder="Nombre o descripción del diseño" /></div>
      <div className="mt-4">{lab("fecha", "Fecha de corte")}<input name="fecha" type="date" className={`campo ${e.fecha ? "!border-red-500" : ""}`} />{err("fecha")}
        <p className="mt-1 text-xs text-slate-500">Después de esta fecha el grupo ya no podrá inscribirse.</p></div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>{lab("coord", "Coordinadora (opcional)")}<input name="coord" className="campo" placeholder="Nombre" /></div>
        <div>{lab("email", "Correo de la coordinadora")}<input name="email" type="email" className={`campo ${e.email ? "!border-red-500" : ""}`} placeholder="correo@ejemplo.com" />{err("email")}</div>
      </div>
      <button className="btn mt-6" disabled={carga}>{carga ? "Creando…" : "Crear pedido y generar enlace"}</button>
    </form>
    {limite && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"><div className="w-full max-w-lg rounded-2xl bg-white p-7">
      <span className="rounded-lg bg-[#FEF3E2] px-3 py-1 text-[11px] font-bold tracking-wider text-[#B45309]">LÍMITE DEL PLAN</span>
      <h2 className="mt-3 text-[26px] leading-tight">Llegaste al límite de tu plan {lim.plan}</h2><p className="mt-3 font-bold">Tienes {Math.max(lim.n, lim.max)} de {lim.max} pedidos activos</p>
      <p className="mt-2 text-sm text-slate-500">Cambia de plan para crear más pedidos o cierra uno de los pedidos activos.</p>
      <div className="mt-6 grid grid-cols-2 gap-3"><button onClick={() => router.push("/panel/pedidos")} className="rounded-xl border-2 border-brand py-3 font-bold text-brand">Cerrar</button><button onClick={() => router.push("/panel/cuenta?v=plan")} className="rounded-xl bg-brand py-3 font-bold text-white">Ver planes</button></div></div></div>)}
  </>);
}
