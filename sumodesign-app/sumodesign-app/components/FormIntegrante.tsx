"use client";
import { useEffect, useState } from "react";
import MiRegistro from "@/components/MiRegistro";
import { supabaseBrowser } from "@/lib/supabase/client";
const TALLAS = ["XS", "S", "M", "L", "XL", "XXL"];
const MSG: Record<string, string> = { pedido_cerrado: "Este pedido ya cerró.", nombre_repetido: "Ya hay alguien inscrito con ese nombre.", enlace_invalido: "El enlace no es válido." };
const msgDe = (m: string) => { const k = Object.keys(MSG).find(x => m.includes(x)); return k ? MSG[k] : "No pudimos inscribirte. Intenta de nuevo."; };
export default function FormIntegrante({ slug, pedido }: { slug: string; pedido: string }) {
  const sb = supabaseBrowser();
  const [e, setE] = useState<Record<string, string>>({}), [talla, setTalla] = useState(""), [carga, setCarga] = useState(false), [intId, setIntId] = useState(""), [dup, setDup] = useState("");
  useEffect(() => { try { setIntId(localStorage.getItem("sumo_int_" + slug) ?? ""); } catch {} }, [slug]);
  const salir = () => { try { localStorage.removeItem("sumo_int_" + slug); } catch {} setIntId(""); setTalla(""); };
  async function enviar(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), v = (k: string) => String(f.get(k) ?? "").trim(), er: Record<string, string> = {};
    if (v("nombre").length < 2) er.nombre = "Ingresa tu nombre y apellido.";
    if (!talla) er.talla = "Elige tu talla.";
    setE(er); if (Object.keys(er).length) return;
    setCarga(true);
    const { data: nuevoId, error } = await sb.rpc("inscribir_integrante", { p_slug: slug, p_nombre: v("nombre"), p_talla: talla, p_espalda: v("espalda"), p_detalle: v("detalle") });
    setCarga(false);
    if (error) { if (error.message.includes("nombre_repetido")) { setDup(v("nombre")); return setE({}); } setDup(""); return setE({ top: msgDe(error.message) }); }
    try { localStorage.setItem("sumo_int_" + slug, String(nuevoId)); } catch {}
    setIntId(String(nuevoId));
  }
  async function soyYo() {
    const { data, error } = await sb.rpc("recuperar_integrante", { p_slug: slug, p_nombre: dup });
    if (error || !data) return setE({ top: "No encontramos ese registro. Revisa que el nombre esté escrito igual." });
    try { localStorage.setItem("sumo_int_" + slug, String(data)); } catch {}
    setDup(""); setIntId(String(data));
  }
  if (intId) return <MiRegistro id={intId} onSalir={salir} />;
  return (
    <form onSubmit={enviar} noValidate className="mt-6 rounded-2xl border border-linea bg-white p-5">
      {e.top && <p className="mb-4 rounded-xl border border-red-500 p-3 text-sm text-red-600">{e.top}</p>}
      {dup && (<div className="mb-4 rounded-xl border border-amber-400 bg-[#FEF3E2] p-4 text-sm text-[#B45309]"><b>“{dup}” ya está inscrito en este pedido.</b>
        <p className="mt-1">Si eres tú, continúa con tu registro para ver tu estado o volver a registrar un anticipo.</p>
        <button type="button" onClick={soyYo} className="mt-3 w-full rounded-xl bg-brand py-3 font-bold text-white">Soy yo, continuar con mi registro</button></div>)}
      <label className={`mb-1 block text-sm font-semibold ${e.nombre ? "text-red-600" : ""}`}>Nombre y apellido</label>
      <input name="nombre" className={`campo ${e.nombre ? "!border-red-500" : ""}`} placeholder="Tu nombre y apellido" />
      {e.nombre && <p className="mt-1 text-xs text-red-600">{e.nombre}</p>}
      <label className={`mb-1 mt-4 block text-sm font-semibold ${e.talla ? "text-red-600" : ""}`}>Talla</label>
      <div className="grid grid-cols-6 gap-2">{TALLAS.map(t => (
        <button type="button" key={t} onClick={() => setTalla(t)} className={`rounded-xl border py-2.5 text-sm font-semibold ${talla === t ? "border-brand bg-brand text-white" : "border-linea bg-white"}`}>{t}</button>))}</div>
      {e.talla && <p className="mt-1 text-xs text-red-600">{e.talla}</p>}
      <label className="mb-1 mt-4 block text-sm font-semibold">Nombre en la espalda (opcional)</label>
      <input name="espalda" maxLength={40} className="campo" placeholder="Ej.: JUANA" />
      <label className="mb-1 mt-4 block text-sm font-semibold">Detalles (opcional)</label>
      <textarea name="detalle" maxLength={200} rows={2} className="campo" placeholder="Algo que el taller deba saber" />
      <button className="btn mt-5" disabled={carga}>{carga ? "Enviando…" : "Inscribirme"}</button>
    </form>);
}
