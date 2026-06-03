# CHANGELOG - develop

---

## 27-05-2026

### bug/front-01-fecha-termino-temp
- Validación de fechas en temporadas.
- Archivos:
  - `app/temporadas/page.tsx`

### bug/front-02-ver-eventos-temp
- Redirección y filtrado de eventos por temporada.
- Archivos:
  - `app/temporadas/page.tsx`
  - `app/eventos/page.tsx`

---

## 28-05-2026

### task/front-03-images-eventos
- Subida de Logo y Banner mediante Media Library.
- Visualización dinámica de banners.
- Soporte de archivos en creación de eventos.
- Archivos:
  - `app/eventos/page.tsx`
  - `services/eventos.service.ts`
  - `types/index.ts`
  - `lib/api.ts`

### task/front-04-select-tipo-evento
- Reemplazo de radio buttons por selector.
- Opción Personal deshabilitada para futuras versiones.
- Archivos:
  - `app/eventos/page.tsx`

---

## 29-05-2026

### task/front-05-asignacion-equipos-eventos
- Selector visual de equipos participantes.
- Integración de logos desde Strapi.
- Paginación de equipos en modal.
- Archivos:
  - `app/eventos/page.tsx`

### task/front-07-logo-equipo
- Subida de logos para equipos.
- Integración con Media Library.
- Visualización dinámica y fallback visual.
- Archivos:
  - `app/equipos/page.tsx`
  - `services/equipos.service.ts`

---

## 01-06-2026

### task/front-08-estados-eventos-automaticos
- Cálculo automático de estado según fechas.
- Eliminación de selección manual de estado.
- Visualización de estado en cards de eventos.
- Archivos:
  - `app/eventos/page.tsx`

### task/front-09-editar-eliminar-equipos
- Edición de equipos mediante modal reutilizable.
- Actualización de nombre y logo.
- Eliminación con confirmación previa.
- Archivos:
  - `app/equipos/page.tsx`
  - `services/equipos.service.ts`

---