# SumoDesign · MVP (Sprints 1 y 2)

Stack del Documento integral: Next.js 14 + Tailwind + Supabase (Postgres, Auth, Storage). Despliegue en Vercel.

## Puesta en marcha
1. Crea un proyecto en supabase.com y ejecuta en el SQL Editor, en este orden, los archivos de `supabase/migrations`: 0001_fundaciones, 0002_pedidos_enlace, 0003_pagos, 0004_produccion_inventario, 0005_endurecer_flujo, 0006_tasa_cuenta, 0007_coordinadora, 0008_historial_stock y 0009_catalogo (cada uno una sola vez).
2. En Authentication → Providers activa **Email** y **Google** (credenciales OAuth de Google Cloud).
   En URL Configuration agrega `http://localhost:3000/auth/callback` y la URL de producción.
3. `cp .env.example .env.local` y rellena la URL y la anon key del proyecto.
4. `npm install` y `npm run dev` → http://localhost:3000

## Qué incluye
- Registro e inicio de sesión (correo y Google) con las mismas pantallas del prototipo.
- Alta automática del taller (plan Gratis) mediante un trigger en la base de datos.
- Sesión por cookies, ruta `/panel` protegida y cierre de sesión.
- Esquema completo del MVP con seguridad por filas (cada taller solo ve lo suyo).

- Sprint 2: crear pedido (H1), enlace único `/p/<código>` (H15) e inscripción del grupo sin cuenta (H2). El grupo solo accede por dos funciones de la base (`pedido_publico`, `inscribir_integrante`), nunca a las tablas. Plan Gratis: máx. 2 pedidos activos.

- Sprint 3: el integrante registra su anticipo con comprobante (bucket privado `comprobantes`); el taller confirma o rechaza (con motivo) en Pagos o en el detalle del pedido, configura sus datos de pago y avanza el estado del pedido.

- Sprint 4: inventario con ajustes y lista de compra; “Pasar a En producción” exige anticipo recibido y diseño aprobado, avisa si falta stock y descuenta el inventario; hoja de producción imprimible.

- Sprint 5: la coordinadora entra con un enlace propio por pedido (`/c/<código>`, sin cuenta): seguimiento de pagos, recordar por WhatsApp, aprobar diseño o pedir corrección y repetir pedido. El taller copia ese enlace desde el detalle del pedido.

- Sprint 6: Catálogo (precio, costo y ganancia por producto), ganancia estimada en Resumen y en el detalle del pedido, y modal de límite del plan Gratis.

## Despliegue en Vercel
1. Sube la carpeta a GitHub (sin `.env.local` ni `node_modules`).
2. En vercel.com → Add New → Project → importa el repositorio.
3. En Environment Variables agrega `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `NEXT_PUBLIC_SITE_URL` (la URL que te dé Vercel, por ejemplo `https://tu-app.vercel.app`).
4. Deploy. Luego en Supabase → Authentication → URL Configuration, pon esa URL en Site URL y agrega `https://tu-app.vercel.app/auth/callback` en Redirect URLs.
5. Antes de usarlo con clientes reales, vuelve a activar “Confirm email” y conecta el envío de correos.

## Siguiente
Sprint 6: Catálogo (costos y ganancia), Registro/Login al estilo del Figma, Mi registro del integrante y despliegue.

## Sprint 7
- La coordinadora ve el motivo del rechazo y un panel "Recordar por WhatsApp" con el mensaje listo (copiar o enviar).
- Un integrante ya inscrito puede continuar con su registro ("Soy yo") para volver a registrar un anticipo.
- El taller sube la imagen del diseño; la coordinadora solo puede aprobar o pedir corrección cuando existe.
- Tasa del día automática (BCV vía DolarApi) o manual con botón Guardar.
- Planes con precios y límites (Gratis 2, Básico 10, Pro sin límite). Pago por Binance (Binance ID) con confirmación manual: ejecuta `select aprobar_plan('<id de la solicitud>');` en el SQL Editor. Define `NEXT_PUBLIC_BINANCE_ID` (tu Binance ID, el número que aparece en Binance > Pay) en `.env.local`.
- El dueño ya no puede cambiar su propio plan desde el navegador (ejecuta `supabase/migrations/0010_sprint7.sql`).
