/* Logo oficial. variante "claro" para fondos blancos, "oscuro" para fondos azul marino. */
export default function Logo({ variante = "claro", alto = 36 }: { variante?: "claro" | "oscuro"; alto?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={variante === "oscuro" ? "/logo-blanco.png" : "/logo.png"} alt="SumoDesign" style={{ height: alto, width: "auto" }} />
  );
}
