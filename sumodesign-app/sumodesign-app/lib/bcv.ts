/** Tasa oficial del BCV (USD→VES) desde DolarApi; se guarda en caché 30 min. Devuelve null si el servicio no responde. */
export async function tasaBcv(): Promise<{ valor: number; fecha: string } | null> {
  try {
    const r = await fetch("https://ve.dolarapi.com/v1/dolares/oficial", { next: { revalidate: 1800 } });
    if (!r.ok) return null;
    const d = await r.json(), v = Number(d?.promedio);
    return v > 0 ? { valor: v, fecha: String(d?.fechaActualizacion ?? "") } : null;
  } catch { return null; }
}
