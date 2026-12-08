"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (<main className="flex min-h-screen flex-col items-center justify-center px-4 text-center"><h1 className="text-3xl">Algo salió mal</h1>
    <p className="mt-2 text-sm text-slate-500">No pudimos cargar esta pantalla. Intenta de nuevo.</p><button onClick={reset} className="mt-5 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white">Reintentar</button></main>);
}
