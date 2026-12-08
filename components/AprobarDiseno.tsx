"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
export default function AprobarDiseno({ id, aprobado }: { id: string; aprobado: string | null }) {
  const sb = supabaseBrowser(), router = useRouter(), [c, setC] = useState(false);
  if (aprobado) return <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">Diseño aprobado · {new Date(aprobado).toLocaleDateString("es-VE")}</span>;
  return (<span className="flex items-center gap-2"><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Diseño sin aprobar</span>
    <button disabled={c} onClick={async () => { setC(true); await sb.from("pedidos").update({ diseno_aprobado_at: new Date().toISOString(), diseno_aprobado_por: "taller" } as never).eq("id", id); router.refresh(); }}
      className="text-xs font-semibold text-brand">Marcar como aprobado</button></span>);
}
