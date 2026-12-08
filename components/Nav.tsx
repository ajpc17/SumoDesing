"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icono from "./Icono";
const items = [["/panel", "Resumen", "home"], ["/panel/pedidos", "Pedidos grupales", "list"], ["/panel/pagos", "Pagos", "card"], ["/panel/inventario", "Inventario", "box"], ["/panel/catalogo", "Catálogo", "tag"]];
export default function Nav({ pagos = 0, admin = false }: { pagos?: number; admin?: boolean }) {
  const p = usePathname();
  const lista = admin ? [...items, ["/panel/admin", "Administración", "check"]] : items;
  return <nav className="flex flex-col">{lista.map(([href, t, ic]) => {
    const on = href === "/panel" ? p === href : href !== "#" && p.startsWith(href);
    const base = "mb-1 flex items-center gap-3 rounded-[10px] px-3 py-[11px] text-[14.5px]";
    return href === "#"
      ? <span key={t} className={`${base} cursor-default text-[#C9D6F2]/50`}><Icono n={ic} />{t}<em className="ml-auto rounded-lg bg-[#1B3566] px-2 py-0.5 text-xs not-italic">pronto</em></span>
      : <Link key={t} href={href} className={`${base} ${on ? "bg-brand font-semibold text-white" : "text-[#C9D6F2] hover:bg-[#12306A]"}`}><Icono n={ic} />{t}
          {href === "/panel/pagos" && pagos > 0 && <em className="ml-auto rounded-lg bg-[#1B3566] px-2 py-0.5 text-xs not-italic text-white">{pagos}</em>}</Link>;
  })}</nav>;
}
export function NavConfig() {
  const on = usePathname().startsWith("/panel/cuenta");
  return <Link href="/panel/cuenta" className={`mx-0 flex items-center gap-3 rounded-[10px] px-3 py-[11px] text-[14.5px] ${on ? "bg-brand font-semibold text-white" : "text-[#C9D6F2] hover:bg-[#12306A]"}`}><Icono n="gear" />Configuración</Link>;
}
