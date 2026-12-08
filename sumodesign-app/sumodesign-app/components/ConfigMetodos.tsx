"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { BANCOS } from "@/lib/bancos";
type V = Record<string, { activo: boolean; d: Record<string, string> }>;
const CAMPOS: Record<string, { k: string; t: string; ph?: string; banco?: boolean }[]> = {
  pago_movil: [{ k: "banco", t: "Banco", banco: true }, { k: "doc", t: "Cédula o RIF", ph: "Ingresa el documento" }, { k: "tel", t: "Teléfono", ph: "Ej.: 0412 000 0000" }],
  transferencia: [{ k: "banco", t: "Banco", banco: true }, { k: "titular", t: "Titular de la cuenta", ph: "Nombre del titular" }, { k: "cuenta", t: "Número de cuenta", ph: "Ingresa los 20 dígitos de la cuenta" }],
  binance: [{ k: "id", t: "Correo o ID de Binance", ph: "Agrega tu correo o ID" }],
  zelle: [{ k: "correo", t: "Correo de Zelle", ph: "correo@ejemplo.com" }, { k: "benef", t: "Nombre del beneficiario", ph: "Nombre del beneficiario" }],
  efectivo: [],
};
const TIT: Record<string, string> = { pago_movil: "Pago móvil", transferencia: "Transferencia", binance: "Binance", zelle: "Zelle", efectivo: "Efectivo" };
const ETQ: Record<string, string> = { banco: "Banco", doc: "Cédula/RIF", tel: "Teléfono", titular: "Titular", cuenta: "Cuenta", id: "Binance", correo: "Correo Zelle", benef: "Beneficiario" };
export default function ConfigMetodos({ tallerId, actuales }: { tallerId: string; actuales: { tipo: string; activo: boolean; datos: any }[] }) {
  const sb = supabaseBrowser();
  const [v, setV] = useState<V>(Object.fromEntries(Object.keys(TIT).map(k => { const a = actuales.find(x => x.tipo === k); return [k, { activo: !!a?.activo, d: a?.datos?.campos ?? {} }]; })));
  const [e, setE] = useState<Record<string, string>>({}), [msg, setMsg] = useState("");
  const set = (m: string, k: string, x: string) => setV({ ...v, [m]: { ...v[m], d: { ...v[m].d, [k]: x } } });
  async function guardar() {
    const er: Record<string, string> = {};
    for (const [m, x] of Object.entries(v)) if (x.activo) {
      const f = CAMPOS[m].filter(c => !(x.d[c.k] ?? "").trim());
      if (f.length) er[m] = `Completa: ${f.map(c => c.t).join(", ")}.`;
      else if (m === "transferencia" && !/^\d{20}$/.test((x.d.cuenta ?? "").replace(/\s/g, ""))) er[m] = "El número de cuenta debe tener 20 dígitos.";
    }
    setE(er); if (Object.keys(er).length) return;
    const rows = Object.entries(v).map(([tipo, x]) => ({ taller_id: tallerId, tipo, activo: x.activo,
      datos: { campos: x.d, texto: CAMPOS[tipo].map(c => x.d[c.k] ? `${ETQ[c.k]}: ${x.d[c.k]}` : "").filter(Boolean).join("\n") } }));
    const { error } = await sb.from("metodos_pago").upsert(rows as never, { onConflict: "taller_id,tipo" });
    setMsg(error ? "No se pudo guardar." : "Cambios guardados."); setTimeout(() => setMsg(""), 2500);
  }
  const Tarjeta = ({ m, ancho }: { m: string; ancho?: boolean }) => (
    <div className={`rounded-2xl border border-linea bg-white p-5 ${ancho ? "lg:col-span-2" : ""}`}>
      <div className="flex items-center justify-between"><h3 className="text-[18px]">{TIT[m]}</h3>
        <label className="flex cursor-pointer items-center gap-2 text-[13px]"><span className={v[m].activo ? "text-brand" : "text-slate-500"}>{v[m].activo ? "Activo" : "Inactivo"}</span>
          <input type="checkbox" className="peer sr-only" checked={v[m].activo} onChange={x => setV({ ...v, [m]: { ...v[m], activo: x.target.checked } })} />
          <span className="relative h-[26px] w-[46px] rounded-full bg-[#DDE3EF] transition peer-checked:bg-brand after:absolute after:left-[3px] after:top-[3px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" /></label></div>
      {m === "efectivo" ? <p className="mt-3 text-sm text-slate-500">Coordina la entrega del efectivo directamente con cada integrante.</p> : (
        <div className={`mt-4 grid gap-4 ${m === "binance" ? "" : "sm:grid-cols-2"}`}>{CAMPOS[m].map(c => (<div key={c.k} className={c.k === "tel" || c.k === "cuenta" ? "sm:col-span-2" : ""}>
          <label className="mb-1 block text-[13px] text-slate-500">{c.t}</label>
          {c.banco ? <select disabled={!v[m].activo} value={v[m].d.banco ?? ""} onChange={x => set(m, "banco", x.target.value)} className="campo disabled:bg-[#EDF0F6]"><option value="">Selecciona un banco</option>{BANCOS.map(b => <option key={b}>{b}</option>)}</select>
            : <input disabled={!v[m].activo} value={v[m].d[c.k] ?? ""} onChange={x => set(m, c.k, x.target.value)} placeholder={c.ph} className="campo disabled:bg-[#EDF0F6]" />}</div>))}</div>)}
      {e[m] && <p className="mt-3 text-xs text-red-600">{e[m]}</p>}
    </div>);
  return (<>
    <h2 className="mt-6 text-[22px]">Datos de pago</h2><p className="text-sm text-slate-500">Activa los métodos que aceptas y completa los datos de tu taller.</p>
    <div className="mt-4 grid gap-4 lg:grid-cols-2"><Tarjeta m="pago_movil" /><Tarjeta m="transferencia" /><Tarjeta m="binance" /><Tarjeta m="zelle" /><Tarjeta m="efectivo" ancho /></div>
    <div className="mt-5 flex items-center justify-between gap-4"><span className="text-sm text-slate-500">Estos datos los verá el integrante al pagar</span>
      <span className="flex items-center gap-3">{msg && <span className="text-sm text-slate-500">{msg}</span>}<button onClick={guardar} className="rounded-xl bg-brand px-8 py-3 text-sm font-bold text-white">Guardar cambios</button></span></div>
  </>);
}
