# SumoDesign

Plataforma web de **pedidos grupales para talleres de sublimación y personalización** en Ciudad Guayana, Venezuela. Permite a un taller (o a una coordinadora de grupo) reunir los pedidos de muchos integrantes en un solo enlace, controlar pagos, aprobar diseños y llevar la producción y el inventario sin depender de chats y hojas de cálculo sueltas.

Proyecto de la materia Desarrollo Web, UNEG.

---

## El problema

Los pedidos grupales (uniformes, franelas de promoción, equipos, familias) suelen gestionarse por WhatsApp: tallas dispersas, pagos sin conciliar, diseños aprobados "de palabra" y nadie sabe en qué estado está cada pedido. SumoDesign centraliza todo ese flujo.

## Roles

| Rol | Qué hace |
|---|---|
| **Dueño del taller** | Gestiona pedidos, catálogo, pagos, producción e inventario desde el panel (`/panel`). |
| **Coordinadora del grupo** | Recibe un enlace único por pedido (`/c/[token]`), invita a integrantes, sigue el estado y aprueba el diseño. |
| **Integrante** | Se registra en el pedido con sus datos (talla, cantidad, etc.) y consulta su registro. |
| **Administrador** | Gestiona planes y cuentas (`/panel/admin`). |

## Funcionalidades

- **Pedidos grupales con enlace único** para la coordinadora, sin necesidad de que cada integrante tenga cuenta del taller.
- **Registro de integrantes** con tabla de tallas y cantidades por pedido.
- **Diseño y aprobación**: el taller sube el diseño, la coordinadora lo aprueba desde su enlace.
- **Pagos**: métodos de pago configurables por taller, bancos, registro y control de pagos, con motivo de rechazo.
- **Tasa BCV**: conversión de montos a bolívares con la tasa del día.
- **Seguimiento de estados** del pedido de principio a fin.
- **Producción**: vista de producción por pedido.
- **Inventario** con historial de movimientos de stock.
- **Catálogo** de productos, con página pública por taller (`/p/[slug]`) y ganancia estimada.
- **Planes** con límites de uso (modal cuando se alcanza el límite).
- **Repetir pedido** a partir de uno anterior.
- **Autenticación** con Supabase, panel protegido por middleware.
- **Páginas legales**: términos y privacidad.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | Next.js 14 (App Router) |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS + PostCSS |
| Backend / BD / Auth / Storage | Supabase (PostgreSQL) |
| Despliegue | Render / Vercel (según configuración) |

## Estructura del proyecto

```
sumodesign-app/
├── app/
│   ├── auth/              # callback y cierre de sesión
│   ├── c/[token]/         # vista de la coordinadora (enlace único)
│   ├── p/[slug]/          # catálogo público del taller
│   ├── panel/             # panel del dueño
│   │   ├── admin/         # administración de planes y cuentas
│   │   ├── catalogo/
│   │   ├── cuenta/
│   │   ├── inventario/
│   │   ├── pagos/
│   │   └── pedidos/       # listado, nuevo, detalle y producción
│   ├── login/ · registro/
│   └── privacidad/ · terminos/
├── components/            # componentes de interfaz reutilizables
├── lib/                   # lógica compartida (bcv, bancos, estados, fechas, pagos, planes, storage)
│   └── supabase/          # clientes de Supabase (browser y server)
├── supabase/migrations/   # esquema de base de datos, numerado
├── public/                # logos e íconos
├── middleware.ts          # protección de rutas
└── iniciar-sumodesign.bat # arranque rápido en Windows
```

## Instalación

### Requisitos

- Node.js 18 o superior
- Un proyecto en [Supabase](https://supabase.com)

### Pasos

```bash
git clone https://github.com/ajpc17/SumoDesing.git
cd SumoDesing
npm install
cp .env.example .env.local
```

Completa `.env.local` con los datos de tu proyecto de Supabase (URL y claves; revisa `.env.example` para ver los nombres exactos de las variables).

### Base de datos

Ejecuta las migraciones de `supabase/migrations/` **en orden** (de `0001` a `0012`) desde el SQL Editor de Supabase o con la CLI:

```bash
supabase db push
```

### Ejecutar en desarrollo

```bash
npm run dev
```

La app queda en `http://localhost:3000`. En Windows también puedes usar `iniciar-sumodesign.bat`.

### Build de producción

```bash
npm run build
npm start
```

## Variables de entorno

Ver `.env.example`. Nunca subas `.env.local` al repositorio; ya está excluido en `.gitignore`.

## Roadmap por sprints

| Sprint | Alcance |
|---|---|
| 1 | Fundaciones: esquema base, autenticación, panel |
| 2 | Pedidos con enlace para la coordinadora |
| 3 | Pagos |
| 4 | Producción e inventario |
| 5 | Endurecimiento del flujo, tasa y cuenta, coordinadora, historial de stock |
| 6 | Catálogo, ganancia estimada, límite del plan |
| 7 | Mejoras del sprint 7 |
| 8 | Registro de integrante y administración de planes (MVP actual) |

*Ajusta esta tabla si el alcance real de algún sprint difiere.*

## Documentación del proyecto

El proyecto incluye, fuera del código, Lean Canvas, modelo de ingresos, backlog de historias de usuario, prototipo en Figma, arquitectura C4 y roadmap del MVP.

## Autores

- Arnaldo Perdomo
- Santiago Sanchez

Universidad Nacional Experimental de Guayana (UNEG), Desarrollo Web, Sección 1. Docente: Karla López.

## Licencia

Proyecto académico. Todos los derechos reservados salvo que se indique lo contrario.
