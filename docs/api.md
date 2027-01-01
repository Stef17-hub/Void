# API REST — Void

Documentación del backend construido con **Node.js + Express 5**, persistencia local en JSON y validaciones en servidor.

---

## 1. Configuración y arranque

- **URL base en local:** `http://localhost:3001/api`
- **Ubicación:** carpeta `server/` (paquete ESM independiente con `"type": "module"`).
- **Comandos desde `server/`:**
  - Desarrollo con recarga automática: `npm run dev`
  - Producción: `npm start`

### Variables de entorno (`server/.env.example`)

| Variable | Por defecto | Descripción |
| :--- | :--- | :--- |
| **`PORT`** | `3001` | Puerto HTTP en el que escucha Express. |
| **`CORS_ORIGIN`** | `http://localhost:5173` | Origen u orígenes permitidos (separados por comas). |

*(Node.js puede cargar un archivo `.env` local con `node --env-file=.env src/index.js`; en producción se definen en el panel del proveedor.)*

---

## 2. Endpoints

| Método | Ruta | Código éxito | Descripción |
| :--- | :--- | :--- | :--- |
| **`GET`** | `/api/health` | `200` | Comprueba que el servidor responde (`status`, `service`, `timestamp`). |
| **`GET`** | `/api/subscriptions` | `200` | Devuelve el listado completo de suscripciones. |
| **`GET`** | `/api/subscriptions/:id` | `200` / `404` | Devuelve una suscripción por su `id`. |
| **`POST`** | `/api/subscriptions` | `201` / `400` | Crea una nueva suscripción validando el cuerpo JSON. |
| **`PUT`** | `/api/subscriptions/:id` | `200` / `400` / `404` | Reemplaza los campos editables de una suscripción existente. |
| **`PATCH`** | `/api/subscriptions/:id/status` | `200` / `400` / `404` | Actualiza únicamente el estado (`activa`, `pausada`, `cancelada`). |
| **`DELETE`** | `/api/subscriptions/:id` | `204` / `404` | Elimina una suscripción por su `id`. |
| **`POST`** | `/api/subscriptions/reset` | `200` | Restaura las 6 suscripciones iniciales de ejemplo. |

---

## 3. Formato de datos y errores

### Objeto `Subscription`

```json
{
  "id": "sub-1",
  "name": "Netflix",
  "category": "streaming",
  "price": 12.99,
  "cycle": "mensual",
  "nextBillingDate": "2027-01-15",
  "status": "activa",
  "notes": "Plan estándar",
  "createdAt": "2026-12-31T16:00:00.000Z",
  "updatedAt": "2026-12-31T16:00:00.000Z"
}
```

### Códigos de error comunes

| Código | Causa | Respuesta |
| :--- | :--- | :--- |
| **`400`** | Validación fallida o JSON mal formado | `{ "message": "...", "errors": { "campo": "motivo" } }` |
| **`403`** | Origen bloqueado por CORS | `{ "message": "Origen no permitido por CORS." }` |
| **`404`** | Ruta o `id` inexistente | `{ "message": "..." }` |
| **`500`** | Error inesperado del servidor | `{ "message": "Error interno del servidor." }` |

---

## 4. Persistencia y validación

- **Almacenamiento actual:** `server/data/subscriptions.json` (excluido de Git mediante `.gitignore`). Si el archivo no existe, `store.js` lo genera automáticamente con los 6 registros semilla en la primera lectura.
- **Validación en servidor:** `server/src/utils/validation.js` replica las mismas reglas de `src/utils/validation.ts` (`name`, `category`, `price` con hasta 2 decimales y soporte coma/punto, `cycle`, fecha real `YYYY-MM-DD`, `status` y `notes` hasta 200 caracteres).
- **Separación de responsabilidades:** el navegador sigue guardando en `LocalStorage` únicamente las preferencias de tema y moneda (`void:theme`, `void:currency`).