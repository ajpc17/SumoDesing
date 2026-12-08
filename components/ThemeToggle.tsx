"use client";
import { useEffect, useState } from "react";
export default function ThemeToggle() {
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    const h = document.documentElement; setOscuro(h.classList.contains("dark"));
    // Al imprimir (hoja de producción) siempre se usa el tema claro.
    let estaba = false; const antes = () => { estaba = h.classList.contains("dark"); h.classList.remove("dark"); }, despues = () => { if (estaba) h.classList.add("dark"); };
    window.addEventListener("beforeprint", antes); window.addEventListener("afterprint", despues);
    return () => { window.removeEventListener("beforeprint", antes); window.removeEventListener("afterprint", despues); };
  }, []);
  function cambiar() {
    const v = !oscuro; setOscuro(v); document.documentElement.classList.toggle("dark", v);
    try { localStorage.setItem("tema", v ? "oscuro" : "claro"); } catch {}
  }
  return (<button onClick={cambiar} className="mx-1 mt-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-[#8FA5D0] hover:text-white">
    <span aria-hidden>{oscuro ? "☀️" : "🌙"}</span>{oscuro ? "Tema claro" : "Tema oscuro"}</button>);
}
