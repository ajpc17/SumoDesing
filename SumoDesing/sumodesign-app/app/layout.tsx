import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "SumoDesign", description: "Pedidos grupales de sublimación, en orden." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="es"><body>{children}</body></html>);
}
