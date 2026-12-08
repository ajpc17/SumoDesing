export default function Encabezado({ eyebrow = "Espacio del taller", titulo, sub, children }: { eyebrow?: string; titulo: string; sub?: React.ReactNode; children?: React.ReactNode }) {
  return (<div className="flex flex-wrap items-start justify-between gap-4">
    <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">{eyebrow}</p>
      <h1 className="mt-2 text-[30px] leading-tight">{titulo}</h1>{sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}</div>{children}</div>);
}
