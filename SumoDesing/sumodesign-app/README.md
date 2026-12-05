# SumoDesign · MVP (Sprint 1: fundaciones y cuentas, H14)

Stack del Documento integral: Next.js 14 + Tailwind + Supabase (Postgres, Auth, Storage). Despliegue en Vercel.

## Puesta en marcha
1. Crea un proyecto en supabase.com y ejecuta `supabase/migrations/0001_fundaciones.sql` en el SQL Editor.
2. En Authentication → Providers activa **Email** y **Google** (credenciales OAuth de Google Cloud).
   En URL Configuration agrega `http://localhost:3000/auth/callback` y la URL de producción.
3. `cp .env.example .env.local` y rellena la URL y la anon key del proyecto.
4. `npm install` y `npm run dev` → http://localhost:3000

## Qué incluye
- Registro e inicio de sesión (correo y Google) con las mismas pantallas del prototipo.
- Alta automática del taller (plan Gratis) mediante un trigger en la base de datos.
- Sesión por cookies, ruta `/panel` protegida y cierre de sesión.
- Esquema completo del MVP con seguridad por filas (cada taller solo ve lo suyo).

## Siguiente
Sprint 2: crear pedido, enlace único del grupo e inscripción (H1, H15, H2).
