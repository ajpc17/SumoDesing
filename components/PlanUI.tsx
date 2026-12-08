"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PLANES } from "@/lib/planes";
type Sol = { plan: string; monto: number; estado: string; created_at: string };
export default function PlanUI({ plan, activos, vence, solicitudes, binanceId }: { plan: string; activos: number; vence: string | null; solicitudes: Sol[]; binanceId: string }) {
  const [anual, setAnual] = useState(false), sb = supabaseBrowser(), router = useRouter();
  const actual = PLANES.find(p => p.k === plan) ?? PLANES[0], max = actual.max, [elegir, setElegir] = useState<string | null>(null), [ref, setRef] = useState(""), [e, setE] = useState(""), [c, setC] = useState(false), [ok, setOk] = useState(false), [cop, setCop] = useState(false);
  const pend = solicitudes.find(s => s.estado === "pendiente"), pl = PLANES.find(p => p.k === elegir);
  async function enviar() {
    if (!pl) return; if (ref.trim().length < 6) return setE("Escribe el ID de la orden de Binance (mínimo 6 caracteres).");
    setC(true); const { error } = await sb.from("solicitudes_plan").insert({ plan: pl.k, monto: anual ? pl.anual : pl.precio, periodo: anual ? "anual" : "mensual", referencia: ref.trim() } as never); setC(false);
    if (error) return setE("No se pudo enviar. Intenta de nuevo."); setOk(true); router.refresh();
  }
  return (<>
    <div className="mt-6 rounded-2xl bg-navy p-6 text-white"><p className="text-[11px] font-bold tracking-wider text-[#9FB3DA]">TU SUSCRIPCIÓN</p>
      <h2 className="mt-2 text-[24px] text-white">Plan actual: {actual.n} · US$ {actual.precio}/mes</h2>
      <div className="mt-4 flex justify-between text-sm text-[#C9D6F2]"><span>{max === Infinity ? `${activos} pedidos activos · sin límite` : `${activos} de ${max} pedidos activos`}</span>{max !== Infinity && <span>{Math.max(0, max - activos)} pedidos disponibles</span>}</div>
      {max !== Infinity && <div className="mt-2 h-2 rounded-full bg-[#12306A]"><div className="h-2 rounded-full bg-[#6FB1FF]" style={{ width: `${Math.min(100, activos / max * 100)}%` }} /></div>}
      {vence && actual.k !== "gratis" && <p className="mt-3 text-xs text-[#9FB3DA]">Vence el {new Date(vence + "T00:00:00").toLocaleDateString("es-VE", { day: "numeric", month: "long", year: "numeric" })}</p>}</div>
    {pend && <p className="mt-4 rounded-xl border border-amber-400 bg-[#FEF3E2] p-3 text-sm text-[#B45309]">Tu pago del plan {PLANES.find(p => p.k === pend.plan)?.n} está en revisión. Cuando lo verifiquemos se activa tu plan.</p>}
    <div className="mt-6 flex items-end justify-between"><h3 className="text-[18px]">Un plan para cada etapa de tu taller</h3><div className="flex items-center gap-1 rounded-full bg-[#EEF2F9] p-1 text-xs font-bold">{[false, true].map(a => <button key={String(a)} onClick={() => setAnual(a)} className={`rounded-full px-3 py-1.5 ${anual === a ? "bg-white text-brand shadow-sm" : "text-slate-500"}`}>{a ? "Anual · 2 meses gratis" : "Mensual"}</button>)}</div></div>
    <div className="mt-3 grid gap-4 md:grid-cols-3">{PLANES.map(p => (<div key={p.k} className={`rounded-2xl border bg-white p-5 ${p.k === actual.k ? "border-2 border-brand" : "border-linea"}`}>
      <div className="flex items-center justify-between"><h3 className="text-[18px]">{p.n}</h3>{p.k === actual.k && <span className="rounded-full bg-[#E8F0FF] px-2.5 py-0.5 text-[11px] font-bold text-brand">Actual</span>}</div>
      <p className="mt-3 font-display text-[30px] font-extrabold">US$ {anual ? p.anual : p.precio}<span className="ml-1 text-sm font-semibold text-slate-500">/{anual ? "año" : "mes"}</span></p>
      <p className="mt-2 text-sm text-slate-500">{p.d}</p><ul className="mt-4 space-y-2 text-sm">{p.f.map(f => <li key={f} className="flex gap-2"><span className="text-brand">•</span>{f}</li>)}</ul>
      {p.k !== actual.k && p.precio > 0 && <button onClick={() => { setElegir(p.k); setE(""); setOk(false); }} className="mt-5 w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-white">Elegir {p.n}</button>}</div>))}</div>
    <p className="mt-4 text-sm text-slate-500">Tu plan actual es {actual.n}. Puedes cambiarlo cuando lo necesites.</p>
    {pl && (<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setElegir(null)}><div className="max-h-[92vh] w-full max-w-md overflow-auto rounded-2xl bg-white p-6" onClick={x => x.stopPropagation()}>
      {ok ? (<><h2 className="text-xl">Pago enviado</h2><p className="mt-2 text-sm text-slate-600">Recibimos tu referencia. Verificaremos el pago en Binance y activaremos el plan {pl.n}.</p><button onClick={() => setElegir(null)} className="btn mt-5">Listo</button></>) : (<>
        <h2 className="text-xl">Pagar plan {pl.n} con Binance</h2><p className="mt-1 text-sm text-slate-500">US$ {anual ? pl.anual : pl.precio} por {anual ? "12 meses" : "30 días"}. El pago es solo por Binance.</p>
        <ol className="mt-4 space-y-3 text-sm"><li><b>1.</b> Abre la app de Binance → <b>Pay</b> → <b>Enviar</b>.</li>
          <li><b>2.</b> Envía <b>{anual ? pl.anual : pl.precio} USDT</b> al Binance ID (número de la cuenta del taller):
            <div className="mt-2 flex items-center gap-2 rounded-xl bg-[#F1F4FA] p-3"><b className="flex-1 break-all">{binanceId || "Falta configurar NEXT_PUBLIC_BINANCE_ID"}</b>
              {binanceId && <button onClick={async () => { await navigator.clipboard.writeText(binanceId); setCop(true); setTimeout(() => setCop(false), 2000); }} className="rounded-lg border border-linea bg-white px-3 py-1.5 text-xs font-bold">{cop ? "¡Copiado!" : "Copiar"}</button>}</div></li>
          <li><b>3.</b> Cuando se envíe, abre el recibo, copia el <b>ID de la orden</b> y pégalo aquí:</li></ol>
        <input value={ref} onChange={x => setRef(x.target.value)} placeholder="ID de la orden de Binance" className={`campo mt-3 ${e ? "!border-red-500" : ""}`} />{e && <p className="mt-1 text-xs text-red-600">{e}</p>}
        <div className="mt-5 flex justify-end gap-2"><button onClick={() => setElegir(null)} className="rounded-xl border border-linea px-5 py-2.5 text-sm font-semibold">Cancelar</button><button disabled={c || !binanceId} onClick={enviar} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">{c ? "Enviando…" : "Ya pagué"}</button></div></>)}
    </div></div>)}
  </>);
}
