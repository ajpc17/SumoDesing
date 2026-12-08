export const PLANES = [
  { k: "gratis", n: "Gratis", precio: 0, max: 2, d: "Para empezar a organizar tus pedidos.", f: ["2 pedidos activos"] },
  { k: "basico", n: "Básico", precio: 10, max: 10, d: "Más capacidad para tu día a día.", f: ["10 pedidos activos", "Recordatorios de pago", "Aprobación de diseño"] },
  { k: "pro", n: "Pro", precio: 20, max: Infinity, d: "Para un taller que sigue creciendo.", f: ["Pedidos activos ilimitados", "Inventario", "Panel del taller"] },
] as const;
