"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
const MSG: Record<string, string> = { stock_negativo: "El stock no puede quedar negativo.", ajuste_invalido: "Ingresa una cantidad distinta de 0." };
export function AjusteStock({ id }: { id: string }) {
  const sb = supabaseBrowser(), router = useRouter(), [n, setN] = useState("1"), [err, setErr] = useState("");
  async function aj(signo: 1 | -1) {
    const d = parseInt(n, 10) * signo; setErr("");
    if (!parseInt(n, 10) || parseInt(n, 10) < 1) return setErr("Cantidad inválida");
    const { error } = await sb.rpc("ajustar_stock", { p_id: id, p_delta: d, p_motivo: d > 0 ? "Entrada de stock" : "Salida de stock" });
    if (error) { const k = Object.keys(MSG).find(m => error.message.includes(m)); return setErr(k ? MSG[k] : "No se pudo ajustar."); }
    router.refresh();
  }
  return (<div><div className="flex items-center gap-1">
    <button onClick={() => aj(-1)} className="h-8 w-8 rounded-lg border border-linea font-bold">−</button>
    <input value={n} onChange={x => setN(x.target.value)} inputMode="numeric" className="h-8 w-12 rounded-lg border border-linea text-center text-sm" />
    <button onClick={() => aj(1)} className="h-8 w-8 rounded-lg border border-linea font-bold">+</button></div>
    {err && <p className="mt-1 text-xs text-red-600">{err}</p>}</div>);
}
export function NuevoArticulo({ vacio }: { vacio: boolean }) {
  const sb = supabaseBrowser(), router = useRouter(), [e, setE] = useState("");
  async function crear(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault(); const f = new FormData(ev.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("articulo").length < 2) return setE("Escribe el nombre del artículo.");
    if (!(parseInt(v("stock"), 10) >= 0) || !(parseInt(v("minimo"), 10) >= 0)) return setE("Stock y mínimo deben ser números de 0 o más.");
    const { error } = await sb.from("inventario").insert({ articulo: v("articulo"), variante: v("variante") || null, stock: parseInt(v("stock"), 10), minimo: parseInt(v("minimo"), 10) } as never);
    if (error) return setE(error.code === "23505" ? "Ese artículo y variante ya existen." : "No se pudo guardar.");
    setE(""); (ev.target as HTMLFormElement).reset(); router.refresh();
  }
  async function base() {
    const rows = [...["S", "M", "L", "XL"].map(t => ({ articulo: "Franela", variante: t, stock: 10, minimo: 4 })), { articulo: "Taza 11oz", variante: null, stock: 20, minimo: 6 }, { articulo: "Gorra trucker", variante: null, stock: 15, minimo: 5 }];
    await sb.from("inventario").insert(rows as never); router.refresh();
  }
  return (<div className="mt-4 rounded-2xl border border-linea bg-white p-5">
    <p className="font-extrabold">Agregar artículo</p>
    <p className="text-sm text-slate-500">Las franelas se descuentan por talla: usa el artículo “Franela” con la talla como variante (S, M, L…). Taza y Gorra, sin variante, con el nombre del producto.</p>
    <form onSubmit={crear} noValidate className="mt-3 grid gap-3 sm:grid-cols-5">
      <input name="articulo" className="campo" placeholder="Artículo" /><input name="variante" className="campo" placeholder="Variante (talla)" />
      <input name="stock" inputMode="numeric" className="campo" placeholder="Stock" /><input name="minimo" inputMode="numeric" className="campo" placeholder="Mínimo" />
      <button className="rounded-xl bg-brand px-4 text-sm font-semibold text-white">Agregar</button></form>
    {e && <p className="mt-2 text-xs text-red-600">{e}</p>}
    {vacio && <button onClick={base} className="mt-3 text-sm font-semibold text-brand">O carga los artículos base (Franela S–XL, Taza, Gorra)</button>}
  </div>);
}
export function CopiarLista({ texto }: { texto: string }) {
  const [ok, setOk] = useState(false);
  return <button onClick={async () => { await navigator.clipboard.writeText(texto); setOk(true); setTimeout(() => setOk(false), 2000); }} className="mt-4 w-full rounded-xl bg-brand py-3 text-sm font-bold text-white">{ok ? "¡Copiada!" : "Copiar lista"}</button>;
}
