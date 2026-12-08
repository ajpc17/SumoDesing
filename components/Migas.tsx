"use client";
import { usePathname } from "next/navigation";
export default function Migas() {
  const p = usePathname();
  const [a, b] = p === "/panel" ? ["Resumen", "Vista general"] : p.endsWith("/nuevo") ? ["Pedidos grupales", "Nuevo pedido"] : p.endsWith("/produccion") ? ["Pedidos grupales", "Hoja de producción"]
    : p.startsWith("/panel/pedidos/") ? ["Pedidos grupales", "Detalle del pedido"] : p.startsWith("/panel/pedidos") ? ["Pedidos grupales", "Lista de pedidos"]
    : p.startsWith("/panel/pagos") ? ["Pagos", "Control de pagos"] : p.startsWith("/panel/admin") ? ["Administración", "Pagos de planes"] : p.startsWith("/panel/catalogo") ? ["Catálogo", "Productos y precios"] : p.startsWith("/panel/cuenta") ? ["Configuración", "Mi cuenta"] : p.startsWith("/panel/inventario") ? ["Inventario", "Stock del taller"] : ["Panel", ""];
  return <span>{a} <span className="mx-1">›</span> <b className="text-navy">{b}</b></span>;
}
