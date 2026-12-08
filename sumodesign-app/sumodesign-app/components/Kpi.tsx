import Icono from "./Icono";
const COL = { blue: "text-brand", amber: "text-[#B45309]", green: "text-[#15803D]", red: "text-red-600", navy: "" };
export default function Kpi({ t, v, icono, oscuro, color = "navy", sub }: { t: string; v: React.ReactNode; icono: string; oscuro?: boolean; color?: keyof typeof COL; sub?: string }) {
  return (<div className={`flex items-start justify-between rounded-2xl border p-[18px] ${oscuro ? "border-navy bg-navy text-white" : "border-linea bg-white"}`}>
    <div className="min-w-0"><p className={`text-[13px] ${oscuro ? "text-[#9FB3DA]" : "text-slate-500"}`}>{t}</p>
      <p className={`mt-1.5 font-display text-[28px] font-extrabold leading-tight ${oscuro ? "" : COL[color]}`}>{v}</p>
      {sub && <p className={`mt-1 text-[13px] ${oscuro ? "text-[#9FB3DA]" : "text-slate-500"}`}>{sub}</p>}</div>
    <span className={`grid h-9 w-9 flex-none place-items-center rounded-full ${oscuro ? "bg-[#12306A] text-[#9FB3DA]" : "bg-[#E8F0FF] text-brand"}`}><Icono n={icono} /></span>
  </div>);
}
