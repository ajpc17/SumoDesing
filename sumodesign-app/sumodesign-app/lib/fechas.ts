export const dias = (f: string) => { const h = new Date(); h.setHours(0, 0, 0, 0); return Math.round((new Date(f + "T00:00:00").getTime() - h.getTime()) / 864e5); };
export const corta = (f: string) => new Date(f + "T00:00:00").toLocaleDateString("es-VE", { day: "numeric", month: "short" }).replace(".", "");
export const enDias = (f: string) => { const d = dias(f); return d < 0 ? "Vencido" : d === 0 ? "Hoy" : d === 1 ? "Mañana" : `En ${d} días`; };
