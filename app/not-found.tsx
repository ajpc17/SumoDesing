import Link from "next/link";
export default function NoEncontrada() {
  return (<main className="flex min-h-screen flex-col items-center justify-center px-4 text-center"><h1 className="text-3xl">Página no encontrada</h1>
    <p className="mt-2 text-sm text-slate-500">El enlace no existe o ya no está disponible.</p><Link href="/" className="mt-5 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">Ir al inicio</Link></main>);
}
