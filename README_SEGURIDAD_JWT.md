# LevelUp Gaming - Seguridad JWT en frontend

## Roles y permisos
- **ADMIN:** consulta, crea, modifica y elimina productos; puede crear usuarios ADMIN o VENDEDOR mediante `POST /api/auth/usuarios`.
- **VENDEDOR:** inicia sesión y consulta catálogo/inventario. No puede crear, modificar ni eliminar productos ni crear usuarios.
- **Público:** puede consultar los endpoints públicos de productos definidos en Spring Security.

## Inicio de sesión
El formulario `/admin` consume `POST /api/auth/login`. El backend devuelve `token`, `correo` y `rol`.

## Gestión de sesión
La sesión se conserva en `sessionStorage`: permanece al recargar la página y se elimina al cerrar sesión o cerrar la pestaña. El frontend comprueba la expiración (`exp`) del JWT antes de reutilizarlo. No se guarda la contraseña.

> Para una seguridad superior en producción, se recomienda migrar a cookies `HttpOnly`, `Secure` y `SameSite`, lo que requiere soporte del backend. `sessionStorage` reduce la persistencia frente a `localStorage`, pero no protege contra XSS.

## Restricciones
- `/admin/dashboard` requiere una sesión válida con rol ADMIN o VENDEDOR.
- Los controles de creación, edición y eliminación solo se muestran a ADMIN.
- Las peticiones incluyen `Authorization: Bearer <token>` cuando existe sesión.
- Si el backend responde 401, se elimina la sesión y se solicita iniciar sesión nuevamente.
- Un 403 informa que el perfil no tiene permisos; el backend sigue siendo la autoridad final y debe validar cada operación.

## Renovación de tokens
El backend actual entrega JWT con duración de 8 horas, pero todavía no ofrece un endpoint de renovación ni refresh tokens. El frontend detecta la expiración y solicita iniciar sesión otra vez. La renovación automática queda pendiente de implementar también en el backend.

## Desarrollo local
En `vite.config.js`, Vite reenvía `/api` a `http://localhost:8080`. Inicia Spring Boot y luego ejecuta `npm run dev`.


## Renovación automática JWT (actualización)
- El access token se renueva antes de vencer mediante `POST /api/auth/refresh`.
- La sesión conserva el límite absoluto `sessionExpiresAt` de 8 horas.
- El refresh token rotativo se almacena en `sessionStorage` junto con el estado de autenticación.
- Las solicitudes de productos y blogs comparten `src/api/client.js`, que adjunta el Bearer token, renueva y reintenta una petición una sola vez ante HTTP 401.
- Al cerrar sesión se invoca `POST /api/auth/logout` para revocar el refresh token.
- Si la renovación falla o se alcanza el límite de sesión, se limpia la sesión y se redirige a `/admin`.

Nota: `sessionStorage` persiste al recargar la página en la misma pestaña, pero no protege frente a XSS como lo haría una cookie HttpOnly. Para producción, una mejora posterior sería mover el refresh token a una cookie HttpOnly/Secure/SameSite con soporte CORS/CSRF correspondiente en el backend.
