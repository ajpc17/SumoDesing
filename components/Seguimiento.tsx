"use client";
import { useEffect, useState } from "react";
import { usd } from "@/lib/pagos";
type I = { nombre: string; talla: string; estado: string; motivo: string | null; pagado?: number; saldo?: number };
const ET: Record<string, string> = { por_confirmar: "Por confirmar", pagado: "Pagado", parcial: "Parcial", rechazado: "Rechazado", por_pagar: "Por pagar" };
const PILL: Record<string, string> = { por_confirmar: "bg-[#FEF3E2] text-[#B45309]", pagado: "bg-[#E7F7EE] text-[#15803D]", parcial: "bg-[#FEF3E2] text-[#B45309]", rechazado: "bg-red-50 text-red-600", por_pagar: "bg-[#FEF3E2] text-[#B45309]" };
export default function Seguimiento({ ints, slug, pedido, producto, fecha }: { ints: I[]; slug: string; pedido: string; producto: string; fecha: string }) {
  const [tab, setTab] = useState<"todos" | "pend">("todos"), [origen, setOrigen] = useState(""), [sel, setSel] = useState<I | null>(null), [msg, setMsg] = useState(""), [ok, setOk] = useState(false);
  useEffect(() => setOrigen(location.origin), []);
  const lista = tab === "todos" ? ints : ints.filter(i => i.estado !== "pagado"), todoPagado = ints.length > 0 && ints.every(i => i.estado === "pagado");
  const enlace = `${origen}/p/${slug}`;
  function abrir(i: I) {
    const prenda = producto.toLowerCase();
    setMsg(i.estado === "rechazado"
      ? `Hola, ${i.nombre}. Tu anticipo de la ${prenda} del pedido "${pedido}" (talla ${i.talla}) fue rechazado${i.motivo ? `: ${i.motivo}` : "."}${i.motivo && !i.motivo.endsWith(".") ? "." : ""}\nPor favor regístralo de nuevo en este enlace (escribe tu mismo nombre y pulsa "Soy yo"): ${enlace}\nFecha de corte: ${fecha}.`
      : i.estado === "parcial"
      ? `Hola, ${i.nombre}. Te faltan ${usd(i.saldo ?? 0)} para completar el pago de tu ${prenda} del pedido "${pedido}" (talla ${i.talla}).\nFecha de corte: ${fecha}.\nPuedes registrar lo que falta aquí: ${enlace}`
      : `Hola, ${i.nombre}. Te recuerdo que está pendiente el pago de tu ${prenda} del pedido "${pedido}" (talla ${i.talla}).\nFecha de corte: ${fecha}.\nRegistra tu anticipo aquí: ${enlace}`);
    setSel(i); setOk(false);
  }
  const btn = (on: boolean) => `rounded-xl border-2 border-brand py-3.5 text-[15px] font-bold ${on ? "bg-brand text-white" : "bg-white text-brand"}`;
  return (<>
    <div className="mt-5 grid grid-cols-2 gap-3"><button onClick={() => setTab("todos")} className={btn(tab === "todos")}>Todos</button><button onClick={() => setTab("pend")} className={btn(tab === "pend")}>Pendientes</button></div>
    {todoPagado && <p className="mt-4 rounded-xl border border-green-500 bg-green-50 p-3 text-sm font-semibold text-green-700">Todo pagado por completo. ¡El grupo está al día!</p>}
    <p className="mb-3 mt-5 text-[15px] font-semibold text-slate-500">Integrantes · {lista.length} en esta vista</p>
    <div className="space-y-3">{lista.map((i, k) => (<div key={k} className="rounded-2xl border border-linea bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <div><b className="text-[17px]">{i.nombre}</b><div className="mt-1.5 flex items-center gap-2 text-sm text-slate-500">Talla {i.talla}<span className={`rounded-full px-3 py-1 text-[13px] font-bold ${PILL[i.estado]}`}>{i.estado === "parcial" ? `Parcial · debe ${usd(i.saldo ?? 0)}` : ET[i.estado]}</span></div></div>
        {i.estado !== "pagado" && <button onClick={() => abrir(i)} className="rounded-xl border-2 border-brand px-5 py-3 text-[15px] font-bold text-brand">Recordar</button>}</div>
      {i.estado === "rechazado" && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"><b>Motivo del rechazo:</b> {i.motivo || "El taller no indicó un motivo."}</p>}</div>))}
      {!lista.length && <p className="rounded-2xl border border-linea bg-white p-6 text-center text-slate-400">{ints.length ? "Nadie pendiente." : "Aún no hay integrantes inscritos. Comparte el enlace del grupo."}</p>}</div>
    {sel && (<div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45" onClick={() => setSel(null)}><div className="w-full max-w-[480px] rounded-t-[28px] bg-white p-6 pb-8" onClick={x => x.stopPropagation()}>
      <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[#E2E8F3]" />
      <p className="text-xs font-bold uppercase tracking-wider text-brand">Recordatorio de pago</p><h2 className="mt-2 text-[30px] leading-tight">Recordar por WhatsApp</h2><p className="mt-1 text-slate-500">Para {sel.nombre} · Talla {sel.talla}</p>
      <textarea value={msg} onChange={x => setMsg(x.target.value)} rows={8} className="campo mt-4 !text-[15px] leading-relaxed" />
      <p className="mt-1 text-xs text-slate-500">Puedes editar el mensaje antes de enviarlo.</p>
      <button onClick={async () => { await navigator.clipboard.writeText(msg); setOk(true); }} className="mt-4 block w-full rounded-xl border-2 border-brand bg-white py-3.5 font-bold text-brand">{ok ? "¡Mensaje copiado!" : "Copiar mensaje"}</button>
      <a href={`https://wa.me/?text=${encodeURIComponent(msg)}`} target="_blank" rel="noreferrer" className="mt-3 block rounded-xl bg-[#16A34A] py-3.5 text-center font-bold text-white">Enviar por WhatsApp</a>
      <button onClick={() => setSel(null)} className="mt-3 block w-full py-2 text-center text-sm font-semibold text-slate-500">Cerrar</button></div></div>)}
  </>);
}
