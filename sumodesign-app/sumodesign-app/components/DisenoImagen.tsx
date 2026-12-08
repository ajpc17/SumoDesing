"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { urlDiseno } from "@/lib/storage";
export default function DisenoImagen({ pedidoId, imagen, bloqueado }: { pedidoId: string; imagen: string | null; bloqueado: boolean }) {
  const sb = supabaseBrowser(), router = useRouter(), [e, setE] = useState(""), [c, setC] = useState(false);
  async function subir(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0]; if (!f) return; setE("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return setE("Usa una imagen JPG, PNG o WebP.");
    if (f.size > 5 * 1024 * 1024) return setE("La imagen supera 5 MB.");
    setC(true);
    const path = `${pedidoId}/${crypto.randomUUID()}.${f.type === "image/png" ? "png" : f.type === "image/webp" ? "webp" : "jpg"}`;
    const up = await sb.storage.from("disenos").upload(path, f, { contentType: f.type });
    if (up.error) { setC(false); return setE("No se pudo subir la imagen. Intenta de nuevo."); }
    const { error } = await sb.from("pedidos").update({ diseno_imagen: path, diseno_aprobado_at: null, diseno_aprobado_por: null, diseno_correccion: null } as never).eq("id", pedidoId);
    setC(false); if (error) return setE("La imagen se subió, pero no se pudo asociar al pedido.");
    router.refresh();
  }
  return (<div>
    {imagen ? /* eslint-disable-next-line @next/next/no-img-element */ <a href={urlDiseno(imagen)} target="_blank" rel="noreferrer"><img src={urlDiseno(imagen)} alt="Diseño del pedido" className="max-h-56 w-full rounded-xl border border-linea bg-white object-contain" /></a>
      : <p className="rounded-xl bg-[#FEF3E2] p-3 text-sm text-[#B45309]">Aún no hay imagen. La coordinadora la necesita para aprobar el diseño.</p>}
    {!bloqueado && <label className="mt-3 block cursor-pointer rounded-xl border border-linea py-2.5 text-center text-sm font-bold">{c ? "Subiendo…" : imagen ? "Cambiar imagen" : "Subir imagen del diseño"}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={subir} disabled={c} className="hidden" /></label>}
    {e && <p className="mt-2 text-xs text-red-600">{e}</p>}
    {!bloqueado && imagen && <p className="mt-2 text-xs text-slate-500">Si cambias la imagen, la coordinadora debe aprobarla de nuevo.</p>}
  </div>);
}
