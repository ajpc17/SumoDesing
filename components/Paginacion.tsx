"use client";
import Link from "next/link";
// Paginación reutilizable: con `base` navega por enlaces (?p=N); con `onPage` cambia la página en pantalla.
export default function Paginacion({ total, pagina, tam, base, onPage }: { total: number; pagina: number; tam: number; base?: string; onPage?: (n: number) => void }) {
  const paginas = Math.max(1, Math.ceil(total / tam)), desde = total ? (pagina - 1) * tam + 1 : 0, hasta = Math.min(total, pagina * tam);
  const href = (n: number) => `${base}${base?.includes("?") ? "&" : "?"}p=${n}`;
  const cls = (off: boolean) => `rounded-xl border border-linea bg-white px-4 py-2 text-sm font-semibold ${off ? "pointer-events-none opacity-40" : ""}`;
  const btn = (txt: string, n: number, off: boolean) => onPage
    ? <button type="button" disabled={off} onClick={() => onPage(n)} className={cls(off)}>{txt}</button>
    : <Link href={href(n)} aria-disabled={off} tabIndex={off ? -1 : 0} className={cls(off)}>{txt}</Link>;
  return (<div className="mt-3 flex flex-wrap items-center justify-between gap-3">
    <p className="text-xs text-slate-500">Mostrando {desde} a {hasta} de {total}</p>
    {paginas > 1 && <div className="flex items-center gap-2">{btn("Anterior", pagina - 1, pagina <= 1)}<span className="text-xs text-slate-500">Página {pagina} de {paginas}</span>{btn("Siguiente", pagina + 1, pagina >= paginas)}</div>}
  </div>);
}
