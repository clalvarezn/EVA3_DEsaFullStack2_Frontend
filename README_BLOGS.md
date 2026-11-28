# Integración de Blogs - LevelUp Gaming

La sección pública consulta `GET /api/blogs` y `GET /api/blogs/{id}`. El panel ADMIN incluye gestión de artículos en `Administración > Administrar blogs`.

Cada artículo tiene título, resumen, URL de imagen, contenido y estado publicado/borrador. La cuadrícula pública crea tarjetas automáticamente y el detalle muestra la imagen centrada antes del título.

El frontend utiliza el proxy Vite existente `/api` hacia `http://localhost:8080`.
