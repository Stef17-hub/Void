# Integración Frontend ↔ API REST — Void

Documentación de la conexión entre el cliente React (Vite/TypeScript) y el servidor Express 5 mediante `fetch`.

---

## 1. Configuración de entorno

| Archivo | Variable | Valor por defecto en local |
| :--- | :--- | :--- |
| **`.env.example`** (raíz) | `VITE_API_URL` | `http://localhost:3001/api` |
| **`server/.env.example`** | `PORT` / `CORS_ORIGIN` | `3001` / `http://localhost:5173` |

Si no se crea un archivo `.env` local en la raíz, `src/api/subscriptions.ts` utiliza `http://localhost:3001/api` automáticamente. En producción se configurará `VITE_API_URL` apuntando a la URL pública de la API.

---

## 2. Arquitectura del cliente HTTP

| Archivo | Responsabilidad |
| :--- | :--- |
| **`src/api/subscriptions.ts`** | Encapsula `fetch`, cabeceras JSON, cancelación con `AbortSignal`, codificación de `:id` y la clase `ApiError` (incluyendo `status` y `fieldErrors`). |
| **`src/hooks/useSubscriptions.ts`** | Reemplaza los datos en memoria por llamadas reales a la API (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `POST /reset`). Usa `AbortController` en la carga inicial y solo actualiza el estado tras la confirmación del servidor. |
| **`src/pages/SubscriptionsPage.tsx`** | Gestiona `isSubmitting` y `serverError` en el modal de alta/edición, `isRestoring` al restaurar ejemplos y un aviso descartable (`actionError`) para fallos de estado o borrado. |
| **`src/pages/SubscriptionDetailPage.tsx`** | Gestiona `isSubmitting`/`formError` al editar, `isUpdatingStatus` al pausar/activar, `isDeleting` al borrar (redirigiendo a `/suscripciones` solo si `DELETE` responde `204`) y el aviso `actionError`. |

---

## 3. Flujo de errores y estados de red

- **Servidor apagado o error de red:** `fetch` lanza y se transforma en `ApiError` con `status: 0` y un mensaje claro para el usuario.
- **Carga inicial fallida:** se muestra `ErrorState` con el botón **Reintentar**, que incrementa `reloadKey` y relanza la petición.
- **Errores de validación (`400`):** el formulario permanece abierto y muestra el `message` del backend junto con el detalle de `fieldErrors` devuelto por Express.
- **StrictMode en desarrollo:** `AbortController` cancela el primer `GET` al desmontar en React StrictMode, evitando condiciones de carrera o falsos errores.

---

## 4. Separación de persistencia

- **Suscripciones (dominio):** se persisten únicamente en el backend (`server/data/subscriptions.json`).
- **Preferencias de UI:** `LocalStorage` conserva únicamente `void:theme` y `void:currency`.