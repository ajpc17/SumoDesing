export const METODOS: Record<string, string> = { pago_movil: "Pago móvil", transferencia: "Transferencia", zelle: "Zelle", binance: "Binance", efectivo: "Efectivo" };
export const usd = (n: number | string) => `US$ ${Number(n).toFixed(2)}`;
/** Estado de pago de un integrante a partir de sus pagos. */
export function estadoPago(pagos: { estado: string; monto: number | string }[]) {
  if (pagos.some(p => p.estado === "por_confirmar")) return "Por confirmar";
  if (pagos.some(p => p.estado === "pagado")) return "Pagado";
  if (pagos.some(p => p.estado === "rechazado")) return "Rechazado";
  return "Por pagar";
}
export const COLOR: Record<string, string> = { "Por confirmar": "bg-amber-50 text-amber-700", Pagado: "bg-green-50 text-green-700", Rechazado: "bg-red-50 text-red-600", "Por pagar": "bg-slate-100 text-slate-600" };
