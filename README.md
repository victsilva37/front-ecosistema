# Ecosistema Temporada — Frontend v1.0.0

Frontend administrativo (Next.js 14 App Router + TypeScript + Tailwind CSS) para el sistema **Ecosistema Temporada v1.0.0**. Diseñado para integrarse con un backend **Strapi** vía API REST con autenticación **JWT**.

## Stack
- Next.js 14 (App Router)
- TypeScript 5
- Tailwind CSS 3
- Axios (cliente HTTP con interceptor JWT)
- Lucide React (iconos)

## Requisitos
- Node.js >= 18.18
- npm >= 9

## Instalación
```bash
npm install
cp .env.example .env.local   # ya viene creado
npm run dev
```
La app corre en `http://localhost:3000`.

## Variables de entorno
| Variable | Descripción | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base de la API REST de Strapi | `http://localhost:1337/api` |

## Estructura

```
src/
  app/                 # App Router (login, dashboard, temporadas, eventos, equipos)
  components/          # UI compartida (Sidebar, Card, Button, Modal, etc.)
  context/             # AuthContext (JWT, user, logout)
  hooks/               # useAuth, useApi
  lib/                 # axios instance + helpers
  services/            # auth, temporadas, eventos, equipos (CRUD Strapi)
  types/               # Tipos del MER (Temporada, Evento, Equipo, ...)
```

## Módulos incluidos (MVP)
- **Login** (`/login`) — POST `/auth/local` (Strapi) → JWT en `localStorage`.
- **Dashboard** (`/dashboard`) — resumen de temporada vigente + eventos.
- **Temporadas** (`/temporadas`) — listado, crear, detalle.
- **Eventos** (`/eventos`) — listado tipo grid, crear, detalle, editar/eliminar.
- **Equipos** (`/equipos`) — listado, crear, detalle, editar/eliminar.

## Integración con Strapi
El cliente axios (`src/lib/api.ts`) añade automáticamente el header `Authorization: Bearer <jwt>`. Los servicios consumen endpoints Strapi estándar:

- `POST /auth/local` — login
- `GET /users/me` — usuario actual
- `GET|POST|PUT|DELETE /temporadas`
- `GET|POST|PUT|DELETE /eventos?populate=*`
- `GET|POST|PUT|DELETE /equipos`

Ajusta los nombres de colección si en tu Strapi difieren.

## Diseño
Dark mode con base `#05070f`, azul eléctrico `#0a5eff` y celeste tecnológico `#22e6ff`. Tipografía Space Grotesk (display) + Inter (texto). Estética profesional, minimalista, con acentos glow y grid sutil.

## Roadmap (issues sugeridos)
- [ ] Filtros y búsqueda en listados
- [ ] Paginación server-side
- [ ] Upload de imágenes (logo equipo, banner evento) a Strapi Media Library
- [ ] Gestión de roles (Rol_Usuario)
- [ ] Estados/Tipos de evento como catálogos editables
- [ ] Refresh token / expiración JWT
- [ ] Tests (Vitest + Testing Library)
