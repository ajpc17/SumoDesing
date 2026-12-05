import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { navy: "#0A1F44", brand: "#1F6BFF", fondo: "#F4F6FB", linea: "#E3E8F2" } } },
  plugins: [],
} satisfies Config;
