"use client";
import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { COLOR, METODOS, estadoPago, usd } from "@/lib/pagos";
const MSG: Record<string, string> = {
  referencia_repetida: "Esa referencia ya fue registrada en este pedido.", referencia_invalida: "Ingresa la referencia del pago (mínimo 4 caracteres).",
  comprobante_requerido: "Adjunta el comprobante del pago.", monto_excedido: "El monto supera lo que te falta por pagar.", pedido_cerrado: "Este pedido ya no recibe pagos.",
};
export default function MiRegistro({ id, onSalir }: { id: string; onSalir: () => void }) {
  const sb = supabaseBrowser();
  const [d, setD] = useState<any>(null), [e, setE] = useState<Record<string, string>>({}), [carga, setCarga] = useState(false);
  const [metodo, setMetodo] = useState(""), [monto, setMonto] = useState(""), [msg, setMsg] = useState("");
  const cargar = useCallback(async () => {
    const { data } = await sb.rpc("mi_estado", { p_integrante: id });
    if (!data) return onSalir();
    setD(data); setMonto(prev => prev || String((Number(data.pedido.precio) / 2).toFixed(2)));
  }, [id]); // eslint-disable-line
  useEffect(() => { cargar(); }, [cargar]);
  if (!d) return <p className="mt-6 text-center text-sm text-slate-500">Cargando tu registro…</p>;
  const pagos = d.pagos as any[], estado = estadoPago(pagos), precio = Number(d.pedido.precio);
  const pagado = pagos.filter(p => p.estado !== "rechazado").reduce((s, p) => s + Number(p.monto), 0), falta = Math.max(0, precio - pagado);
  const metodos: { tipo: string; texto?: string }[] = d.metodos.length ? d.metodos : Object.keys(METODOS).map(tipo => ({ tipo }));
  const actual = metodo || metodos[0].tipo, info = metodos.find(m => m.tipo === actual);
  const abierto = ["cotizado", "anticipo_recibido"].includes(d.pedido.estado);

  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), er: Record<string, string> = {}, ref = String(f.get("ref") ?? "").trim(), file = f.get("file") as File;
    const m = Number(monto), efectivo = actual === "efectivo";
    if (!(m > 0)) er.monto = "Ingresa un monto mayor que 0.";
    else if (m > falta + 0.001) er.monto = `Máximo ${usd(falta)}.`;
    if (!efectivo && ref.length < 4) er.ref = "Ingresa la referencia del pago.";
    if (!efectivo && !(file && file.size)) er.file = "Adjunta el comprobante.";
    else if (file?.size > 5 * 1024 * 1024) er.file = "El archivo supera 5 MB.";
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
    setMsg("Pago enviado. El taller lo revisará y lo confirmará."); setE({}); (ev.target as HTMLFormElement).reset(); setMonto(""); cargar();
  }
  return (<div className="mt-6 space-y-4">
    <div className="rounded-2xl border border-linea bg-white p-5">
      <p className="text-xs font-semibold tracking-wider text-slate-400">MI REGISTRO</p>
      <div className="mt-1 flex items-center justify-between"><p className="text-lg font-extrabold">{d.integrante.nombre} · Talla {d.integrante.talla}</p>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${COLOR[estado]}`}>{estado}</span></div>
      <p className="mt-1 text-sm text-slate-500">Precio {usd(precio)} · Pagado {usd(pagado)} · Falta {usd(falta)}</p>
      {pagos.map((p, i) => (<div key={i} className="mt-3 border-t border-linea pt-3 text-sm">
        <div className="flex justify-between"><span>{usd(p.monto)} · {METODOS[p.metodo]}</span><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${COLOR[{ por_confirmar: "Por confirmar", pagado: "Pagado", rechazado: "Rechazado" }[p.estado as string]!]}`}>{{ por_confirmar: "Por confirmar", pagado: "Pagado", rechazado: "Rechazado" }[p.estado as string]}</span></div>
        {p.estado === "rechazado" && <p className="mt-1 text-xs text-red-600">Motivo: {p.motivo || "sin motivo"}. Puedes registrar otro anticipo.</p>}</div>))}
    </div>
    {msg && <p className="rounded-xl border border-green-500 bg-green-50 p-3 text-sm text-green-700">{msg}</p>}
    {abierto && falta > 0 && (
      <form onSubmit={enviar} noValidate className="rounded-2xl border border-linea bg-white p-5">
        <p className="font-extrabold">Registrar anticipo</p>
        {e.top && <p className="mt-3 rounded-xl border border-red-500 p-3 text-sm text-red-600">{e.top}</p>}
        <label className="mb-1 mt-4 block text-sm font-semibold">Método de pago</label>
        <select className="campo" value={actual} onChange={x => setMetodo(x.target.value)}>{metodos.map(m => <option key={m.tipo} value={m.tipo}>{METODOS[m.tipo]}</option>)}</select>
        {info?.texto && <p className="mt-2 whitespace-pre-line rounded-xl bg-blue-50 p-3 text-sm text-navy">{info.texto}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.monto ? "text-red-600" : ""}`}>Monto (US$) · sugerido 50%</label>
        <input value={monto} onChange={x => setMonto(x.target.value)} inputMode="decimal" className={`campo ${e.monto ? "!border-red-500" : ""}`} />
        {e.monto && <p className="mt-1 text-xs text-red-600">{e.monto}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.ref ? "text-red-600" : ""}`}>Referencia {actual === "efectivo" && "(opcional)"}</label>
        <input name="ref" className={`campo ${e.ref ? "!border-red-500" : ""}`} placeholder="Número de referencia" />
        {e.ref && <p className="mt-1 text-xs text-red-600">{e.ref}</p>}
        <label className={`mb-1 mt-4 block text-sm font-semibold ${e.file ? "text-red-600" : ""}`}>Comprobante {actual === "efectivo" && "(opcional)"}</label>
        <input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="campo" />
        {e.file && <p className="mt-1 text-xs text-red-600">{e.file}</p>}
        <button className="btn mt-5" disabled={carga}>{carga ? "Enviando…" : "Enviar anticipo"}</button>
      </form>)}
    <button onClick={onSalir} className="block w-full text-center text-xs text-slate-400">No soy yo / inscribir a otra persona</button>
  </div>);
}
