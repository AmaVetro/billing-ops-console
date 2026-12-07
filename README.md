# Billing Ops Console

Panel interno de operaciones de cobros y suscripciones. Ingiere eventos de **Stripe Test Mode**, proyecta estado en **PostgreSQL (Neon)**, gestiona una cola de pagos fallidos, automatiza dunning y (más adelante) exporta reportes a object storage.

No es una pasarela de pagos ni una app para el cliente final: complementa Stripe organizando el trabajo operativo (ops / finanzas).

**Demo desplegada:** [https://billing-ops-console.vercel.app/](https://billing-ops-console.vercel.app/)

Estado actual: **Sprint 2**. El código incorpora login con credenciales, roles `ADMIN` y `OPERATOR` y rutas protegidas. El login y el control de acceso de ambos roles se verificaron en la demo de Vercel.

---

## Stack (pineado)

| Capa | Tecnología |
|---|---|
| Runtime | Node.js **22.x** (`.nvmrc` → `22`) |
| App | **Next.js 15** (App Router) + **React 19** + **TypeScript** |
| UI | **Tailwind CSS 3.4** + **shadcn/ui** |
| Auth | **Auth.js v5** con credenciales |
| ORM / DB | **Prisma 6** + **PostgreSQL 16** en **Neon** |
| Deploy | **Vercel** (Hobby) |
| Package manager | **pnpm** |
| Calidad | ESLint 9, Prettier 3, **Vitest**, GitHub Actions |

Próximos (sprints siguientes, según especificación): Stripe webhooks, Resend, Gemini, Cloudflare R2.

**Decisiones fijas:** sin Docker local (Postgres = Neon); sin microservicios / NATS / Kafka (Stripe es el bus de eventos).

---

## Arquitectura de carpetas (borrador)

Enfoque oficial: **Layered + puertos ligeros** (no hexagonal completa).

```text
src/
  app/                 # Next.js App Router (UI + route handlers) — adapters de entrada
  components/          # UI (shadcn, etc.)
  domain/              # reglas/estados (sin Prisma/Stripe/Next)
  application/         # use cases
  infrastructure/
    db/                # Prisma / DAL
    stripe/            # adapter Stripe
    email/             # adapter Resend (+ mock en tests)
    ai/                # adapter Gemini
    storage/           # adapter R2 (ReportStorage) — plus
  lib/                 # auth wiring, env, utils (sin reglas de negocio)
```

Puertos solo donde hay (o habrá) segundo adapter / mock: Stripe, email, AI, storage. Prisma sin repositorios genéricos por tabla.

---

## Requisitos locales

- Node.js **22.x** (mínimo 22.12+)
- pnpm 11 (la versión mayor que usa CI)
- Cuenta Neon con `DATABASE_URL` (connection pooling)
- Git

No se usa Docker Desktop en este proyecto.

---

## Cómo correr en local

1. Clonar el repo y entrar a la carpeta del proyecto.

2. Instalar dependencias:

```bash
pnpm install
```

3. Copiar `.env.example` a `.env` si todavía no existe:

```bash
cp .env.example .env
```

Configura `DATABASE_URL` con la conexión de Neon y `AUTH_SECRET` con un valor aleatorio de al menos 32 caracteres. Ejemplo para generar el secreto localmente:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64'))"
```

4. Generar Prisma Client y aplicar las migraciones en la base elegida para el entorno:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate deploy
```

5. Si necesitas crear los usuarios demo, sigue la sección [Usuarios demo](#usuarios-demo).

6. Levantar la app:

```bash
pnpm dev
```

Abrir [http://localhost:3000/login](http://localhost:3000/login).

### Usuarios demo

Para preparar una base de desarrollo o demo, define `SEED_ADMIN_PASSWORD` y `SEED_OPERATOR_PASSWORD` en `.env` con contraseñas propias y ejecuta:

```bash
pnpm exec prisma db seed
```

| Usuario | Rol | Contraseña tomada de |
|---|---|---|
| `admin@demo` | `ADMIN` | `SEED_ADMIN_PASSWORD` |
| `operator@demo` | `OPERATOR` | `SEED_OPERATOR_PASSWORD` |

El seed crea o actualiza ambos usuarios por correo. Si vuelves a ejecutarlo, los roles y las contraseñas quedan según este script y los valores actuales de `.env`. Si la base ya tiene los usuarios demo y sus credenciales funcionan, puedes usar esas cuentas.

Ambos roles pueden entrar a `/dashboard`. `ADMIN` puede abrir `/settings/dunning`. Si `OPERATOR` intenta abrir esa ruta directamente, vuelve al dashboard. Sin sesión, las rutas del panel redirigen a `/login`.

### Scripts útiles

| Script | Qué hace |
|---|---|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` / `pnpm start` | Build y servidor de producción |
| `pnpm lint` | ESLint |
| `pnpm test` | Pruebas unitarias de Vitest |
| `pnpm format` | Prettier |

---

## Variables de entorno

Ver `.env.example` para los nombres y sus valores de ejemplo.

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión PostgreSQL de Neon. Se usa en la app y en los comandos Prisma. |
| `AUTH_SECRET` | Secreto de sesión requerido al ejecutar la app. |
| `SEED_ADMIN_PASSWORD`, `SEED_OPERATOR_PASSWORD` | Solo para ejecutar el seed en el entorno elegido. |

Los valores reales van en `.env` local. En Vercel, configura `DATABASE_URL` y `AUTH_SECRET` como secretos del entorno donde se sirve la demo.

---

## CI

GitHub Actions (`.github/workflows/ci.yml`): en push/PR a `main` corre `pnpm lint` + `pnpm test` (Node 22 + pnpm 11).

---

## Roadmap breve

1. Auth (ADMIN / OPERATOR) + shell del panel  
2. Webhooks Stripe + idempotencia + proyección  
3. Cola de pagos fallidos + auditoría  
4. Dunning + Resend + Cron  
5. IA asistida (Gemini) + export CSV a R2  

Documentación de producto/plan: carpeta `Documentación de workflow` del plan Agosto en Adelante V3 (especificación = fuente de verdad).
