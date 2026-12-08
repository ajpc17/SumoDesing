"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { usd } from "@/lib/pagos";
type P = { id: string; nombre: string; codigo: string | null; categoria: string; descripcion: string | null; precio: number; costo: number; estado: string };
const CATS = ["Franelas", "Tazas", "Gorras", "Otros"], VAR: Record<string, string> = { Franelas: "6 tallas", Tazas: "11 oz", Gorras: "Única", Otros: "—" };
const BASE = [["Franela básica", "FB", "Franelas", "Sublimación a color", 15, 9], ["Franela deportiva", "FD", "Franelas", "Tela de secado rápido", 18, 11], ["Franela premium", "FP", "Franelas", "Acabado reforzado", 22, 13.5],
  ["Taza 11oz", "T11", "Tazas", "Sublimación a color", 8, 4.5], ["Taza mágica", "TM", "Tazas", "Sublimación a color", 12, 7], ["Gorra trucker", "GT", "Gorras", "Personalizada", 10, 5.5]];
export default function CatalogoUI({ productos }: { productos: P[] }) {
  const sb = supabaseBrowser(), router = useRouter();
  const [q, setQ] = useState(""), [cat, setCat] = useState(""), [est, setEst] = useState(""), [ed, setEd] = useState<Partial<P> | null>(null), [e, setE] = useState(""), [sel, setSel] = useState(productos[0]?.id);
  const lista = productos.filter(p => (!cat || p.categoria === cat) && (!est || p.estado === est) && (!q || `${p.nombre} ${p.codigo ?? ""}`.toLowerCase().includes(q.toLowerCase())));
  const s = productos.find(p => p.id === sel) ?? productos[0];
  async function cargarBase() { await sb.from("productos").insert(BASE.map(([nombre, codigo, categoria, descripcion, precio, costo]) => ({ nombre, codigo, categoria, descripcion, precio, costo, estado: nombre === "Franela premium" ? "borrador" : "publicado" })) as never); router.refresh(); }
  async function guardar() {
    const n = String(ed?.nombre ?? "").trim(), pr = Number(ed?.precio), co = Number(ed?.costo ?? 0);
    if (n.length < 2) return setE("Escribe el nombre del producto."); if (!(pr > 0)) return setE("El precio debe ser mayor que 0."); if (!(co >= 0)) return setE("El costo no puede ser negativo.");
    const fila = { nombre: n, codigo: ed?.codigo || null, categoria: ed?.categoria ?? "Franelas", descripcion: ed?.descripcion || null, precio: pr, costo: co, estado: ed?.estado ?? "publicado" };
    const { error } = ed?.id ? await sb.from("productos").update(fila as never).eq("id", ed.id) : await sb.from("productos").insert(fila as never);
    if (error) return setE("No se pudo guardar."); setEd(null); setE(""); router.refresh();
  }
  const pill = (x: string) => x === "publicado" ? "bg-[#E7F7EE] text-[#15803D]" : "bg-[#EBEEF4] text-[#5B6475]";
  return (<>
    <div className="rounded-2xl border border-linea bg-white p-5">
      <div className="flex items-start justify-between gap-3"><div><h3 className="text-[18px]">Productos</h3><p className="text-sm text-slate-500">Precios por unidad · Moneda: USD</p></div>
        <button onClick={() => setEd({ categoria: "Franelas", estado: "publicado" })} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white">Nuevo producto</button></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_190px_190px]"><input value={q} onChange={x => setQ(x.target.value)} placeholder="Buscar por nombre o código" className="campo" />
        <select value={cat} onChange={x => setCat(x.target.value)} className="campo"><option value="">Todas las categorías</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <select value={est} onChange={x => setEst(x.target.value)} className="campo"><option value="">Todos los estados</option><option value="publicado">Publicado</option><option value="borrador">Borrador</option></select></div>
      <div className="overflow-x-auto"><table className="mt-4 w-full text-left text-sm"><thead><tr>{["Producto / Código", "Categoría", "Precio unitario", "Costo", "Ganancia", "Variantes", "Estado", "Acción"].map(h => <th key={h} className="px-3 py-2.5 font-semibold uppercase">{h}</th>)}</tr></thead>
        <tbody>{lista.map(p => (<tr key={p.id} onClick={() => setSel(p.id)} className="cursor-pointer border-t border-linea"><td className="px-3 py-3.5"><b>{p.nombre}</b><small className="block text-xs text-slate-500">{[p.codigo, p.descripcion].filter(Boolean).join(" · ")}</small></td>
          <td className="px-3 py-3.5">{p.categoria}</td><td className="px-3 py-3.5">{usd(p.precio)}</td><td className="px-3 py-3.5">{usd(p.costo)}</td><td className="px-3 py-3.5 font-bold text-[#15803D]">{usd(p.precio - p.costo)}</td>
          <td className="px-3 py-3.5">{VAR[p.categoria]}</td><td className="px-3 py-3.5"><span className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${pill(p.estado)}`}>{p.estado === "publicado" ? "Publicado" : "Borrador"}</span></td>
          <td className="px-3 py-3.5"><button onClick={ev => { ev.stopPropagation(); setEd(p); }} className="font-semibold text-brand">{p.estado === "borrador" ? "Completar" : "Editar"}</button></td></tr>))}
          {!lista.length && <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-400">{productos.length ? "Ningún producto coincide." : <>Aún no tienes productos. <button onClick={cargarBase} className="font-semibold text-brand">Carga los productos base</button> o crea uno nuevo.</>}</td></tr>}</tbody></table></div>
    </div>
    {s && <div className="mt-5 grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-linea bg-white p-5"><div className="flex items-start justify-between"><div><h3 className="text-[20px]">{s.nombre}</h3><p className="text-sm text-slate-500">Tu producto para pedidos grupales</p></div><span className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${pill(s.estado)}`}>{s.estado === "publicado" ? "Publicado" : "Borrador"}</span></div>
        <p className="mt-5 font-display text-[36px] font-extrabold">{usd(s.precio)}</p><p className="text-sm text-slate-500">por unidad{s.descripcion ? ` · ${s.descripcion}` : ""}</p>
        <p className="mt-4 text-sm text-[#15803D]">Costo de materiales: {usd(s.costo)}</p><p className="mt-2 font-bold text-[#15803D]">Ganancia por unidad: {usd(s.precio - s.costo)}</p></div>
      <div className="rounded-2xl border border-linea bg-white p-5"><h3 className="text-[20px]">Configuración comercial</h3><p className="text-sm text-slate-500">Información visible al crear un pedido</p>
        {[["Moneda de venta", "USD · Dólar estadounidense"], ["Disponibilidad", "Según inventario del taller"]].map(([a, b]) => (<div key={a} className="flex justify-between border-b border-linea py-3 text-sm last:border-0"><span className="text-slate-500">{a}</span><b>{b}</b></div>))}
        <p className="mt-4 text-xs text-slate-500">Los cambios de precio aplican a pedidos nuevos.</p></div></div>}
    <p className="mt-5 text-sm text-slate-500">Estos precios y costos alimentan el resumen y la ganancia estimada de cada pedido.</p>
    {ed && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setEd(null)}><div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
      <h2 className="text-xl">{ed.id ? "Editar producto" : "Nuevo producto"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="mb-1 block text-[13px] text-slate-500">Nombre</label><input value={ed.nombre ?? ""} onChange={x => setEd({ ...ed, nombre: x.target.value })} className="campo" /></div>
        <div><label className="mb-1 block text-[13px] text-slate-500">Código</label><input value={ed.codigo ?? ""} onChange={x => setEd({ ...ed, codigo: x.target.value })} className="campo" /></div>
        <div><label className="mb-1 block text-[13px] text-slate-500">Categoría</label><select value={ed.categoria} onChange={x => setEd({ ...ed, categoria: x.target.value })} className="campo">{CATS.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label className="mb-1 block text-[13px] text-slate-500">Precio unitario (US$)</label><input value={ed.precio ?? ""} onChange={x => setEd({ ...ed, precio: x.target.value as any })} inputMode="decimal" className="campo" /></div>
        <div><label className="mb-1 block text-[13px] text-slate-500">Costo (US$)</label><input value={ed.costo ?? ""} onChange={x => setEd({ ...ed, costo: x.target.value as any })} inputMode="decimal" className="campo" /></div>
        <div className="sm:col-span-2"><label className="mb-1 block text-[13px] text-slate-500">Descripción</label><input value={ed.descripcion ?? ""} onChange={x => setEd({ ...ed, descripcion: x.target.value })} className="campo" placeholder="Ej.: Sublimación a color" /></div>
        <div className="sm:col-span-2"><label className="mb-1 block text-[13px] text-slate-500">Estado</label><select value={ed.estado} onChange={x => setEd({ ...ed, estado: x.target.value })} className="campo"><option value="publicado">Publicado</option><option value="borrador">Borrador</option></select></div></div>
      {e && <p className="mt-3 text-xs text-red-600">{e}</p>}
      <div className="mt-5 flex justify-end gap-2"><button onClick={() => { setEd(null); setE(""); }} className="rounded-xl border border-linea px-5 py-2.5 text-sm font-semibold">Cancelar</button><button onClick={guardar} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white">Guardar</button></div></div></div>)}
  </>);
}
