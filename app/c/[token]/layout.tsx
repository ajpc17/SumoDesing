import Logo from "@/components/Logo";
export const metadata = { title: "Seguimiento del pedido · SumoDesign" };
export default function CoordLayout({ children }: { children: React.ReactNode }) {
  return (<div className="mx-auto min-h-screen max-w-[480px] bg-fondo">
    <header className="flex items-center justify-between border-b border-linea bg-white px-5 py-4"><Logo alto={30} /><span className="text-sm text-slate-500">Sin registro</span></header>
    <div className="px-5 pb-12 pt-6">{children}</div></div>);
}
