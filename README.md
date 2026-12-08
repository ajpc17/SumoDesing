# SumoDesign

Plataforma de pedidos grupales para negocios de sublimación y personalización (Ciudad Guayana).
La coordinadora crea un pedido y comparte un solo enlace; cada integrante elige su talla y registra su anticipo sin crear cuenta; el dueño del taller confirma los pagos y produce con todo ordenado.

Proyecto de la unidad curricular **Desarrollo Web** · Ingeniería en Informática · UNEG, sección 1.
**Estudiantes:** Arnaldo Perdomo y Santiago Sanchez · **Docente:** Karla López

## Stack

| Capa | Tecnología |
|---|---|
| Frontend y API | Next.js 14 (App Router) + React 18 + TypeScript + Tailwind CSS |
| Base de datos | PostgreSQL en Supabase, con seguridad por filas (RLS) |
| Autenticación | Supabase Auth (correo y Google) |
| Archivos | Supabase Storage (`comprobantes` privado, `disenos` público) |
| Hosting | Vercel |

## Roles

- **Dueño del taller:** crea su cuenta, confirma o rechaza pagos, cambia estados, lleva inventario y catálogo, ve su ganancia estimada y gestiona su plan.
- **Coordinadora:** entra con un enlace propio por pedido (`/c/<token>`), sin cuenta. Hace seguimiento, recuerda por WhatsApp, aprueba el diseño o pide corrección y repite pedidos.
- **Integrante:** entra por el enlace del pedido (`/p/<código>`), sin cuenta. Elige talla, registra su anticipo y consulta su estado.

## Qué incluye (por sprint)

| Sprint | Contenido | Historias |
|---|---|---|
| 1 | Registro e inicio de sesión (correo y Google), alta automática del taller con plan Gratis, ruta `/panel` protegida | H14 |
| 2 | Crear pedido, enlace único `/p/<código>`, inscripción del grupo sin cuenta | H1, H15, H2 |
| 3 | Anticipo con comprobante, confirmar o rechazar pagos con motivo, datos de pago del taller | H3, H4 |
| 4 | Inventario y lista de compra, "En producción" con descuento de stock, hoja de producción imprimible | H7, H9 |
| 5 | Acceso de la coordinadora por enlace propio, aprobación de diseño y repetir pedido | H6, H11, H13 |
| 6 | Catálogo con precio y costo, ganancia estimada en Resumen y detalle, modal de límite del plan Gratis | H5, H10, H16 |
| 7 | Motivo de rechazo y recordatorio por WhatsApp, "Soy yo" para el integrante, imagen del diseño, tasa del día (BCV), planes con pago por Binance y plan protegido | H8, H13, H16, H17, H5 |

Planes: **Gratis** US$ 0 (2 pedidos activos), **Básico** US$ 10 (10 pedidos activos), **Pro** US$ 20 (sin límite).

## Puesta en marcha local

Requisitos: Node.js 18 o superior y una cuenta en [supabase.com](https://supabase.com).

1. Clona el repositorio e instala dependencias:
   ```bash
   git clone https://github.com/TU-USUARIO/sumodesign.git
   cd sumodesign
   npm install
   ```
2. Crea un proyecto en Supabase y ejecuta en el **SQL Editor**, en este orden y una sola vez cada uno, los archivos de `supabase/migrations`:

   | # | Archivo | Qué hace |
   |---|---|---|
   | 1 | `0001_fundaciones.sql` | Tablas base, RLS y alta automática del taller |
   | 2 | `0002_pedidos_enlace.sql` | Pedidos y enlace público |
   | 3 | `0003_pagos.sql` | Pagos y bucket `comprobantes` |
   | 4 | `0004_produccion_inventario.sql` | Producción e inventario |
   | 5 | `0005_endurecer_flujo.sql` | Reglas del flujo de pedido |
   | 6 | `0006_tasa_cuenta.sql` | Tasa y datos de la cuenta |
   | 7 | `0007_coordinadora.sql` | Acceso de la coordinadora |
   | 8 | `0008_historial_stock.sql` | Historial de inventario |
   | 9 | `0009_catalogo.sql` | Catálogo y costo por pedido |
   | 10 | `0010_sprint7.sql` | Imagen del diseño, tasa BCV, límites de plan y plan protegido |

3. En **Authentication → Providers** activa **Email** y **Google** (credenciales OAuth de Google Cloud). En **URL Configuration** agrega `http://localhost:3000/auth/callback`.
4. Copia las variables de entorno y complétalas:
   ```bash
   cp .env.example .env.local
   ```

   | Variable | Qué es |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL de tu proyecto Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave `anon` del proyecto |
   | `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` en local; la URL de Vercel en producción |
   | `NEXT_PUBLIC_BINANCE_ID` | Tu Binance ID (Binance > Pay) para recibir el pago de los planes |

5. Arranca la app: `npm run dev` y abre http://localhost:3000.

Scripts: `npm run dev`, `npm run build`, `npm start`, `npm run lint`.

## Publicar en Git (GitHub)

Nunca se sube `.env.local` ni `node_modules` (ya están en `.gitignore`). Solo `.env.example`, que no contiene claves.

1. Crea un repositorio vacío en GitHub (sin README ni .gitignore) llamado `sumodesign`.
2. En la carpeta del proyecto:
   ```bash
   git init
   git add .
   git status          # revisa que NO aparezca .env.local
   git commit -m "SumoDesign: MVP hasta el sprint 7"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/sumodesign.git
   git push -u origin main
   ```
3. Para los siguientes cambios:
   ```bash
   git add .
   git commit -m "Describe el cambio"
   git push
   ```
4. Si subiste una clave por error, no basta con borrar el archivo: regenera la clave en Supabase y limpia el historial.

## Despliegue en Vercel

1. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repositorio de GitHub.
2. En **Environment Variables** agrega `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (la URL que te dé Vercel, por ejemplo `https://tu-app.vercel.app`) y `NEXT_PUBLIC_BINANCE_ID`.
3. Pulsa **Deploy**.
4. En Supabase → **Authentication → URL Configuration**, pon esa URL en **Site URL** y agrega `https://tu-app.vercel.app/auth/callback` en **Redirect URLs**. También agrégala en las URIs de redirección autorizadas de Google Cloud.
5. Cada `git push` a `main` vuelve a desplegar automáticamente.

Antes de usar la app con talleres reales:
- Activa de nuevo **Confirm email** en Supabase y conecta el envío de correos.
- El plan gratuito de Vercel (Hobby) es solo para uso no comercial: pasa a Vercel Pro.

## Cambio de plan (cobro manual)

El dueño elige un plan y paga por Binance al Binance ID configurado. Al verificar el pago, ejecuta en el SQL Editor de Supabase:

```sql
select aprobar_plan('<id de la solicitud>');
```

El dueño no puede cambiar su propio plan desde el navegador: solo puede editar nombre, ciudad y tasa (migración `0010_sprint7.sql`).

## Tasa del día

La tasa USD→VES se toma automáticamente del BCV mediante DolarApi (caché de 30 minutos). Si el servicio no responde, el dueño puede ingresarla a mano y pulsar **Guardar**.

## Estructura

```
app/            Rutas: login, registro, /panel (dueño), /p (integrante), /c (coordinadora)
components/     Componentes de interfaz
lib/            Planes, tasa BCV, bancos, estados, fechas, almacenamiento
supabase/       Migraciones SQL (ejecutar en orden)
middleware.ts   Protección de /panel y manejo de sesión
```

## Documentación del proyecto

- Requisitos Ágiles Fase I (historias H1 a H17 y backlog en Trello).
- Prototipo en Figma, Fase II (42 pantallas).
- Documento integral de entregables (Lean Canvas, modelo de ingresos, stack, C4 y roadmap).
- Actas de Sprint Planning por sprint.

## Límites conocidos

- No procesa ni custodia dinero: los pagos se hacen fuera de la plataforma y solo se registran (H12 queda fuera de alcance).
- El cobro de planes y su confirmación son manuales.
- Los precios y la tasa dependen de servicios externos que pueden cambiar.
