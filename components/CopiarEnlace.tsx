"use client";
import { useEffect, useState } from "react";
export default function CopiarEnlace({ codigo, ruta = "p", titulo = "Enlace para el grupo", mensaje }: { codigo: string; ruta?: "p" | "c"; titulo?: string; mensaje: string }) {
  const [url, setUrl] = useState(""), [ok, setOk] = useState(false);
  useEffect(() => setUrl(`${location.origin}/${ruta}/${codigo}`), [codigo, ruta]);
  const wa = `https://wa.me/?text=${encodeURIComponent(`${mensaje} ${url}`)}`;
  return (
    <div className="rounded-2xl border border-linea bg-white p-5">
      <p className="text-sm font-semibold">{titulo}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <input readOnly value={url} className="campo min-w-0 flex-1" onFocus={x => x.currentTarget.select()} />
        <button onClick={async () => { await navigator.clipboard.writeText(url); setOk(true); setTimeout(() => setOk(false), 2000); }} className="rounded-xl border border-linea px-4 text-sm font-semibold">{ok ? "¡Copiado!" : "Copiar"}</button>
        <a href={wa} target="_blank" rel="noreferrer" className="rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white">WhatsApp</a>
      </div>
    </div>);
}
