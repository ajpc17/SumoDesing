"use client";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { METODOS, estadoPago, usd } from "@/lib/pagos";
const MSG: Record<string, string> = {
  referencia_repetida: "Esa referencia ya fue registrada en este pedido.", referencia_invalida: "Ingresa la referencia del pago (mínimo 4 caracteres).",
  comprobante_requerido: "Adjunta el comprobante del pago.", monto_excedido: "El monto supera lo que te falta por pagar.", pedido_cerrado: "Este pedido ya no recibe pagos.",
};
const PILL: Record<string, string> = { "Por confirmar": "bg-[#FEF3E2] text-[#B45309]", Pagado: "bg-[#E7F7EE] text-[#15803D]", Rechazado: "bg-red-50 text-red-600", "Por pagar": "bg-[#EBEEF4] text-[#5B6475]" };
const ETP: Record<string, string> = { por_confirmar: "Por confirmar", pagado: "Pagado", rechazado: "Rechazado" };
const NOTA: Record<string, string> = {
  "Por confirmar": "Tu anticipo quedará «Por confirmar» hasta que el taller lo revise.", Pagado: "El taller confirmó tu anticipo. ¡Gracias!",
  Rechazado: "El taller rechazó tu anticipo. Revisa el motivo y registra uno nuevo.", "Por pagar": "Registra tu anticipo para que el taller lo confirme.",
};
export default function MiRegistro({ id, onSalir }: { id: string; onSalir: () => void }) {
  const sb = supabaseBrowser();
  const [d, setD] = useState<any>(null), [e, setE] = useState<Record<string, string>>({}), [carga, setCarga] = useState(false);
  const [metodo, setMetodo] = useState(""), [monto, setMonto] = useState(""), [mostrar, setMostrar] = useState(false);
  const cargar = useCallback(async () => {
    const { data } = await sb.rpc("mi_estado", { p_integrante: id });
    if (!data) return onSalir();
    setD(data); setMonto(prev => { if (prev) return prev; const pr = Number(data.pedido.precio), ya = (data.pagos as any[]).filter(x => x.estado !== "rechazado").reduce((t, x) => t + Number(x.monto), 0); return (ya > 0 ? Math.max(0, pr - ya) : pr / 2).toFixed(2); });
  }, [id]); // eslint-disable-line
  useEffect(() => { cargar(); }, [cargar]);
  if (!d) return <p className="mt-6 text-center text-sm text-slate-500">Cargando tu registro…</p>;
  const pagos = d.pagos as any[], estado = estadoPago(pagos), precio = Number(d.pedido.precio), ult = pagos[0], it = d.integrante;
  const pagado = pagos.filter(p => p.estado !== "rechazado").reduce((s, p) => s + Number(p.monto), 0), falta = Math.max(0, precio - pagado);
  const metodos: { tipo: string; texto?: string }[] = d.metodos.length ? d.metodos : Object.keys(METODOS).map(tipo => ({ tipo }));
  const actual = metodo || metodos[0].tipo, info = metodos.find(m => m.tipo === actual);
  const abierto = ["cotizado", "anticipo_recibido", "en_produccion", "entregado"].includes(d.pedido.estado) && !d.pedido.cancelado, verForm = abierto && falta > 0 && (!pagos.length || estado === "Rechazado" || mostrar);

  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget, f = new FormData(form), er: Record<string, string> = {}, ref = String(f.get("ref") ?? "").trim(), file = f.get("file") as File;
    const m = Number(monto), efectivo = actual === "efectivo";
    if (!(m > 0)) er.monto = "Ingresa un monto mayor que 0."; else if (m > falta + 0.001) er.monto = `Máximo ${usd(falta)}.`;
    if (!efectivo && ref.length < 4) er.ref = "Ingresa la referencia del pago.";
    if (!efectivo && !(file && file.size)) er.file = "Adjunta el comprobante."; else if (file?.size > 5 * 1024 * 1024) er.file = "El archivo supera 5 MB.";
    setE(er); if (Object.keys(er).length) return;
    setCarga(true);
    let path: string | null = null;
    if (file && file.size) {
      path = `${d.pedido.id}/${crypto.randomUUID()}.${(file.name.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "")}`;
      const up = await sb.storage.from("comprobantes").upload(path, file, { contentType: file.type });
      if (up.error) { setCarga(false); return setE({ file: "No se pudo subir el comprobante (usa JPG, PNG o PDF)." }); }
    }
    const { error } = await sb.rpc("registrar_pago", { p_integrante: id, p_monto: m, p_metodo: actual, p_referencia: ref, p_comprobante: path });
    setCarga(false);
    if (error) { const k = Object.keys(MSG).find(x => error.message.includes(x)); return setE({ top: k ? MSG[k] : "No pudimos registrar el pago. Intenta de nuevo." }); }
    setE({}); form.reset(); setMonto(""); setMostrar(false); await cargar(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const fila = (t: string, v: string, tenue?: boolean) => (<div className="py-2.5"><p className="text-[14px] text-slate-500">{t}</p><p className={`mt-0.5 text-[17px] ${tenue ? "text-slate-400" : "text-navy"}`}>{v}</p></div>);
  return (<div className="mt-8">
    <h2 className="text-[30px] leading-tight">{pagos.length ? "¡Tu registro fue enviado!" : "¡Quedaste inscrito!"}</h2>
    <p className="mt-2 text-[16px] text-slate-500">{pagos.length ? "Recibimos tu talla y los datos de tu anticipo." : "Ahora registra tu anticipo para apartar tu prenda."}</p>
    <div className="mt-5 rounded-3xl border border-linea bg-white px-6 py-4">
      {fila("Nombre y apellido", it.nombre)}{fila("Talla", it.talla)}{fila("Nombre en la espalda", it.nombre_espalda ? String(it.nombre_espalda).toUpperCase() : "Sin nombre en espalda", !it.nombre_espalda)}
      {fila("Descripción", it.detalle || "—", !it.detalle)}
      {ult && <>{fila("Anticipo", usd(ult.monto))}{fila("Método de pago", METODOS[ult.metodo])}{fila("Número de referencia", ult.referencia || "—", !ult.referencia)}</>}
    </div>
    <span className={`mt-5 inline-block rounded-full px-5 py-2.5 text-[16px] font-semibold ${PILL[estado]}`}>{estado === "Pagado" && falta > 0.005 ? "Pago parcial" : estado}</span>
    {estado === "Rechazado" && ult?.motivo !== undefined && <p className="mt-4 rounded-2xl bg-red-50 p-4 text-[15px] text-red-700"><b>Motivo del rechazo:</b> {pagos.find(p => p.estado === "rechazado")?.motivo || "El taller no indicó un motivo."}</p>}
    <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[#E8F0FF] p-4 text-[16px] text-navy"><span className="mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full border-2 border-brand text-xs font-bold text-brand">i</span>{estado === "Pagado" && falta > 0.005 ? `El taller confirmó ${usd(pagado)}. Te faltan ${usd(falta)} para completar tu pedido.` : NOTA[estado]}</div>
    {pagos.length > 1 && (<div className="mt-4 rounded-2xl border border-linea bg-white p-4"><p className="text-sm font-bold text-slate-500">Historial de pagos</p>
      {pagos.map((p, i) => (<div key={i} className="mt-3 flex items-center justify-between border-t border-linea pt-3 text-sm"><span>{usd(p.monto)} · {METODOS[p.metodo]}{p.referencia ? ` · ${p.referencia}` : ""}</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${PILL[ETP[p.estado]]}`}>{ETP[p.estado]}</span></div>))}</div>)}
    {estado === "Pagado" && falta > 0 && abierto && !verForm && <p className="mt-3 text-sm text-slate-500">Te faltan {usd(falta)} para completar el pago.</p>}
    {!verForm && abierto && falta > 0 && pagos.length > 0 && <button onClick={() => setMostrar(true)} className="mt-4 block w-full rounded-2xl border-2 border-brand bg-white py-3.5 text-[16px] font-bold text-brand">{estado === "Pagado" ? "Pagar lo que falta" : "Registrar otro anticipo"}</button>}
    {verForm && (
      <form onSubmit={enviar} noValidate className="mt-5 rounded-3xl border border-linea bg-white p-6">
        <h3 className="text-[20px]">Registrar anticipo</h3>
        {e.top && <p className="mt-3 rounded-xl border border-red-500 p-3 text-sm text-red-600">{e.top}</p>}
        <label className="mb-1 mt-4 block text-sm font-semibold">Método de pago</label>
        <select className="campo" value={actual} onChange={x => setMetodo(x.target.value)}>{metodos.map(m => <option key={m.tipo} value={m.tipo}>{METODOS[m.tipo]}</option>)}</select>
        {info?.texto && <p className="mt-2 whitespace-pre-line rounded-xl bg-blue-50 p-3 text-sm text-navy">{info.texto}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.monto ? "text-red-600" : ""}`}>Monto (US$) · sugerido 50%</label>
        <input value={monto} onChange={x => setMonto(x.target.value)} inputMode="decimal" className={`campo ${e.monto ? "!border-red-500" : ""}`} />{e.monto && <p className="mt-1 text-xs text-red-600">{e.monto}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.ref ? "text-red-600" : ""}`}>Referencia {actual === "efectivo" && "(opcional)"}</label>
        <input name="ref" className={`campo ${e.ref ? "!border-red-500" : ""}`} placeholder="Número de referencia" />{e.ref && <p className="mt-1 text-xs text-red-600">{e.ref}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.file ? "text-red-600" : ""}`}>Comprobante {actual === "efectivo" && "(opcional)"}</label>
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="campo" />{e.file && <p className="mt-1 text-xs text-red-600">{e.file}</p>}
        <button className="btn mt-5" disabled={carga}>{carga ? "Enviando…" : "Enviar anticipo"}</button>
      </form>)}
    <p className="mt-8 text-[14px] leading-relaxed text-slate-500">SumoDesign solo registra pagos realizados fuera de la plataforma. No procesa ni custodia dinero.</p>
    <p className="mt-3 text-[14px] text-slate-500">Tus datos solo son visibles para tu grupo y el taller.</p>
    <button onClick={onSalir} className="mt-4 block w-full text-center text-xs text-slate-400">No soy yo / inscribir a otra persona</button>
  </div>);
}
