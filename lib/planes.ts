export const PLANES = [
  { k: "gratis", n: "Gratis", precio: 0, anual: 0, max: 2, d: "Para probar SumoDesign con tus primeros pedidos.", f: ["2 pedidos activos a la vez", "Todas las funciones incluidas"] },
  { k: "basico", n: "Básico", precio: 10, anual: 100, max: 10, d: "Para un taller con varios grupos a la vez.", f: ["10 pedidos activos a la vez", "Todas las funciones incluidas"] },
  { k: "pro", n: "Pro", precio: 20, anual: 200, max: Infinity, d: "Para un taller con mucho movimiento.", f: ["Pedidos activos ilimitados", "Todas las funciones incluidas"] },
] as const;
