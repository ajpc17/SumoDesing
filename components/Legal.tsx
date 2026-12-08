import Link from "next/link";
import Logo from "./Logo";
export const CONTACTO = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export default function Legal({ titulo, actualizado, children }: { titulo: string; actualizado: string; children: React.ReactNode }) {
  return (<div className="min-h-screen bg-fondo">
    <header className="border-b border-linea bg-white px-5 py-4"><div className="mx-auto flex max-w-3xl items-center justify-between"><Link href="/"><Logo alto={30} /></Link>
      <nav className="flex gap-5 text-sm text-slate-500"><Link href="/privacidad">Privacidad</Link><Link href="/terminos">Términos</Link></nav></div></header>
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-[34px] leading-tight">{titulo}</h1><p className="mt-2 text-sm text-slate-500">Última actualización: {actualizado}</p>
      <div className="mt-8 space-y-6 rounded-2xl border border-linea bg-white p-6 text-[15px] leading-relaxed text-navy sm:p-8 [&_h2]:mb-2 [&_h2]:text-[20px] [&_li]:ml-5 [&_li]:list-disc [&_li]:py-0.5 [&_ul]:mt-2">{children}</div>
    </main></div>);
}
export const Contacto = () => CONTACTO ? <a href={`mailto:${CONTACTO}`} className="font-semibold text-brand">{CONTACTO}</a> : <b>el correo de contacto indicado en la aplicación</b>;
