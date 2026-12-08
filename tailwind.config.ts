import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { fontFamily: { sans: ["var(--font-inter)", "Segoe UI", "system-ui", "sans-serif"], display: ["var(--font-manrope)", "Inter", "sans-serif"] }, colors: { navy: "#0A1F44", brand: "#1F6BFF", fondo: "#F5F7FB", linea: "#E2E8F3" } } },
  plugins: [],
} satisfies Config;
