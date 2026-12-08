import "./globals.css";
import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-manrope" });
export const metadata: Metadata = { title: "SumoDesign", description: "Pedidos grupales de sublimación, en orden." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="es" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('tema')==='oscuro')document.documentElement.classList.add('dark')}catch(e){}" }} /></head><body className={`${inter.variable} ${manrope.variable} font-sans`}>{children}</body></html>);
}
