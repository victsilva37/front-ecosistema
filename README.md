# CHANGELOG - develop

---

## 27-05-2026

### bug/front-01-fecha-termino-temp

- Validación de fechas en formulario de temporadas.

#### Archivos modificados

- `app/temporadas/page.tsx`

---

### bug/front-02-ver-eventos-temp

- Redirección desde temporadas hacia eventos.
- Filtro de eventos por temporada seleccionada.

#### Archivos modificados

- `app/temporadas/page.tsx`
- `app/eventos/page.tsx`

---

## 28-05-2026

### task/front-03-images-eventos

- Implementación de subida de imágenes para eventos.
- Integración de Logo y Banner usando Media Library de Strapi.
- Actualización de función `submit` para soportar archivos.
- Visualización de banner en cards de eventos.

#### Archivos modificados

- `app/eventos/page.tsx`
  - Nuevos inputs tipo `file`.
  - Modificación función `submit`.
  - Render dinámico de banner del evento.

- `services/eventos.service.ts`
  - Modificación método `create`.
  - Soporte `multipart/form-data`.

- `types/index.ts`
  - Actualización interfaz `Evento`.
  - Nuevos campos multimedia:
    - `img_logo_ev`
    - `img_banner_ev`

- `lib/api.ts`
  - Ajustes headers Axios para compatibilidad JSON + multipart.

---

### task/front-04-select-tipo-evento

- Reemplazo de radio buttons por componente `select`.
- Opción "Personal" deshabilitada para futuras versiones.
- Preparación de lógica dinámica según tipo de evento.

#### Archivos modificados

- `app/eventos/page.tsx`

---

## 29-05-2026

### task/front-05-asignacion-equipos-eventos

- Implementación visual de asignación de equipos en eventos competitivos.
- Render dinámico de equipos mediante cards seleccionables.
- Preparación de lógica condicional según tipo de evento.
- Implementación de paginación visual para evitar expansión excesiva del modal.
- Integración de logos de equipos desde Media Library.
- Fallback visual para equipos sin imagen asignada.

#### Archivos modificados

- `app/eventos/page.tsx`
  - Nuevo selector visual de equipos.
  - Lógica de selección/deselección de equipos.
  - Grid dinámico de equipos participantes.
  - Paginación visual de equipos.
  - Integración de logos mediante URL de Strapi.

### task/front-07-logo-equipo

- Implementación de subida de logos para equipos.
- Refactor del formulario de creación de equipos.
- Visualización dinámica del logo del equipo.
- Fallback visual usando icono `Shield` para equipos sin logo.

#### Archivos modificados

- `app/equipos/page.tsx`
  - Nuevo input tipo `file`.
  - Refactor de estado local (`form`).
  - Nueva lógica `submit` para subida de imágenes.
  - Render dinámico de logos desde Strapi.

- `services/equipos.service.ts`
  - Nuevo método `uploadImage`.
  - Integración endpoint `/upload`.

---
---