# Integración del frontend con el backend

El catálogo, los productos destacados de Inicio y la ficha de producto consultan la API REST de Spring Boot.

## Requisitos
- Backend Spring Boot ejecutándose en `http://localhost:8080`.
- MongoDB Atlas conectado desde el backend mediante la variable de entorno `MONGODB_URI`.
- Node.js instalado.

## Iniciar el backend
Desde la carpeta `backend`, configura `MONGODB_URI` en la terminal (no compartas su valor) y ejecuta:

```powershell
$env:MONGODB_URI = "TU_URI_DE_ATLAS_CON_LA_BASE_levelup_productos"
.\mvnw.cmd spring-boot:run
```

La URI debe incluir `/levelup_productos` después del dominio. No guardes credenciales reales en el repositorio.

## Iniciar el frontend
Desde la raíz del frontend:

```powershell
npm install
npm run dev
```

Vite reenvía las solicitudes `/api` a `http://localhost:8080`; no es necesario configurar la URI de MongoDB en React.

## Endpoints utilizados
- `GET /api/productos`
- `GET /api/productos/{id}`

El frontend también conserva el carrito local. El carrito sigue almacenándose en `localStorage`; esta integración solo cambia el origen del catálogo.

## Importante: poblar el catálogo
La base `levelup_productos` puede estar vacía tras las pruebas CRUD. El frontend ya no utiliza los 12 productos estáticos como fuente del catálogo: mostrará los productos que existan en MongoDB. Antes de la demostración, carga los productos comerciales reales desde Swagger o mediante una importación controlada, definiendo sus valores correctos de categoría, marca y stock.
