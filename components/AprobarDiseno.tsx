export default function AprobarDiseno({ id, aprobado }: { id: string; aprobado: string | null }) {
  void id;
  if (aprobado) return <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Diseño aprobado · {new Date(aprobado).toLocaleDateString("es-VE")}</span>;
  return (<span className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Diseño sin aprobar</span><span className="text-xs text-slate-500">Lo aprueba la coordinadora desde su enlace.</span></span>);
}
