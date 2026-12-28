# GestDoc — Front

Interfaz web del gestor de documentos y arriendos: propiedades, locales, arrendatarios, arriendos, pagos mensuales, documentos (almacenados en Cloudflare R2), sociedades y usuarios.

Consume la API [`api-gestdoc`](https://github.com/hariasimov21/api-gestdoc) (NestJS). La documentación interna del sistema se mantiene fuera del repositorio.

## Stack

- Next.js 15 (App Router, Turbopack), React 18, TypeScript
- Tailwind CSS y shadcn/ui
- react-hook-form + zod, TanStack Table

## Requisitos

- Node.js 22
- La API corriendo (local o en Cloud Run)

## Configuración

Crear `.env` en la raíz:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000   # URL base de la API
```

Aunque tiene el prefijo `NEXT_PUBLIC_`, la variable solo se usa en el servidor: las páginas y Server Actions llaman a la API con el token guardado en una cookie httpOnly, así que el navegador nunca ve el token.

## Comandos

```bash
npm install
npm run dev         # http://localhost:9002
npm run typecheck   # tsc --noEmit
npm run build       # build de producción
npm start           # sirve el build

node --test --experimental-strip-types test/*.mjs   # pruebas unitarias
```

## Estructura

```
src/app/<ruta>/page.tsx     Server Component: lee la sesión, pide los datos a la API
src/app/<ruta>/actions.ts   Server Actions: crear, editar, eliminar
src/components/<módulo>/    Componentes cliente: tabla, filtros, formularios
src/lib/                    Utilidades (paginación, carga de catálogos, etc.)
src/middleware.ts           Redirige a /ingresar si no hay sesión o el JWT venció
```

Los listados se paginan en la API, de 10 en 10, y el estado (página, búsqueda y filtros) queda en la URL.

## Despliegue

- El front se despliega en Vercel (QA: `gestdocs-qa.com`) con la variable `NEXT_PUBLIC_API_URL` apuntando a la API del ambiente.
- Si un cambio toca la API y el front, desplegar primero la API.
