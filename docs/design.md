# Diseño y arquitectura — Void

Documento de referencia que define la arquitectura de componentes, la gestión del estado, la separación de persistencia y el contrato REST entre el frontend (`React + TypeScript`) y el backend (`Node.js + Express`).

---

## 1. Modelo de datos principal (`Subscription`)

Las suscripciones comparten la misma estructura en frontend y backend:

| Campo | Tipo | Descripción |
| :--- | :--- | :--- |
| `id` | `string` | Identificador único generado en el servidor. |
| `name` | `string` | Nombre del servicio (obligatorio). |
| `category` | `SubscriptionCategory` | `'streaming' \| 'productividad' \| 'nube' \| 'gimnasio' \| 'software' \| 'otros'`. |
| `price` | `number` | Importe numérico mayor que `0` correspondiente al ciclo. |
| `cycle` | `BillingCycle` | `'mensual' \| 'anual'`. |
| `nextBillingDate` | `string` | Fecha del próximo cobro en formato `YYYY-MM-DD`. |
| `status` | `SubscriptionStatus` | `'activa' \| 'pausada' \| 'cancelada'`. |
| `notes` | `string` (opcional) | Observaciones breves o plan contratado. |
| `createdAt` | `string` | Marca temporal de creación (ISO 8601). |
| `updatedAt` | `string` | Marca temporal de última modificación (ISO 8601). |

**Regla de cálculo:**
- **Gasto mensual normalizado:** si `cycle === 'mensual'`, suma `price`; si `cycle === 'anual'`, suma `price / 12`.
- **Impacto real en el presupuesto:** únicamente las suscripciones con estado `activa` se incluyen en el gasto mensual, la proyección anual y el desglose por categoría.

---

## 2. Árbol de componentes y reutilización

### Páginas (Rutas con React Router)

```text
App
└── PreferencesProvider (Context API)
    └── Layout (Navbar + contenedor principal)
        ├── /                     -> DashboardPage
        ├── /suscripciones        -> SubscriptionsPage
        ├── /suscripciones/:id    -> SubscriptionDetailPage
        ├── /resumen              -> SummaryPage
        └── *                     -> NotFoundPage
```

### Componentes reutilizables (`src/components/`)

| Componente | Uso principal | Reutilización |
| :--- | :--- | :--- |
| **`Layout`** | Estructura común de página (cabecera + contenido centrado). | Envuelve todas las rutas. |
| **`Navbar`** | Navegación activa, selector de moneda y cambio de tema. | Presente en toda la aplicación. |
| **`SummaryStatCard`** | Tarjeta KPI con título, valor formateado y subtítulo opcional. | Dashboard y página de Resumen. |
| **`StatusBadge`** | Etiqueta visual diferenciada para `activa`, `pausada` y `cancelada`. | Lista, tarjetas y vista de detalle. |
| **`SubscriptionCard`** | Vista compacta de una suscripción con precio normalizado y acciones rápidas. | Dashboard (próximos cobros) y listado. |
| **`SubscriptionList`** | Renderizado de la colección con soporte para `EmptyState`. | Página de suscripciones. |
| **`SubscriptionFilters`** | Búsqueda por texto y filtros por estado y categoría. | Página de suscripciones. |
| **`SubscriptionForm`** | Formulario controlado con validaciones. | Crear y editar suscripciones. |
| **`ConfirmModal`** | Diálogo de confirmación para acciones destructivas (eliminar). | Listado y vista de detalle. |
| **`LoadingState`** / **`ErrorState`** / **`EmptyState`** | Estados de carga, error de red con botón de reintento y lista vacía. | Todas las vistas que consumen la API. |

---

## 3. Gestión de estado y separación de persistencia

Se separa estrictamente la fuente de verdad de los **datos de negocio** frente a las **preferencias locales del cliente**:

| Tipo de dato | Dónde vive | Mecanismo en frontend | Motivo |
| :--- | :--- | :--- | :--- |
| **Suscripciones (CRUD)** | **Backend (`Express`, en memoria)** | Custom hook `useSubscriptions` (`loading`, `data`, `error`) + cliente tipado `src/api/client.ts` | La API es la única fuente de verdad; permite validar reglas en servidor y reflejar estados reales de red. |
| **Tema visual y moneda** | **`LocalStorage` del navegador** | `PreferencesContext` (`createContext` + `Provider`) | Son ajustes personales del navegador que no dependen del servidor y deben aplicarse globalmente sin *prop drilling*. |
| **Filtros, búsqueda, modales e inputs** | Memoria local del componente | `useState`, `useMemo` y `useCallback` | Estado temporal de interfaz que no requiere persistencia. |

> **Regla importante:** `LocalStorage` **no** almacena el listado de suscripciones ni actúa como respaldo silencioso si la API falla; en caso de error de red, la interfaz muestra `ErrorState` con opción de reintentar.

---

## 4. Contrato REST de la API (`/api/v1`)

- **Prefijo base:** `/api/v1`
- **Formato:** `Content-Type: application/json`

### Endpoints

| Método | Ruta | Propósito | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Comprobar disponibilidad del servidor. | `200` |
| `GET` | `/api/v1/subscriptions` | Listar suscripciones. Admite query params opcionales: `?status=`, `?category=`, `?search=`. | `200`, `500` |
| `GET` | `/api/v1/subscriptions/:id` | Obtener el detalle de una suscripción por `id`. | `200`, `404`, `500` |
| `POST` | `/api/v1/subscriptions` | Crear una nueva suscripción. | `201`, `400`, `500` |
| `PUT` | `/api/v1/subscriptions/:id` | Reemplazar todos los campos editables de una suscripción existente. | `200`, `400`, `404`, `500` |
| `PATCH` | `/api/v1/subscriptions/:id` | Actualizar parcialmente campos concretos (p. ej., cambiar solo `status`). | `200`, `400`, `404`, `500` |
| `DELETE` | `/api/v1/subscriptions/:id` | Eliminar una suscripción existente. | `200`, `404`, `500` |

### Formato estándar de respuestas

**Respuesta correcta (colección — `GET /api/v1/subscriptions`):**
```json
{
  "data": [
    {
      "id": "sub-1",
      "name": "Netflix",
      "category": "streaming",
      "price": 12.99,
      "cycle": "mensual",
      "nextBillingDate": "2027-01-15",
      "status": "activa",
      "notes": "Plan estándar",
      "createdAt": "2026-12-28T10:00:00.000Z",
      "updatedAt": "2026-12-28T10:00:00.000Z"
    }
  ],
  "total": 1
}
```

**Respuesta correcta (recurso único — `GET /:id`, `POST`, `PUT`, `PATCH`):**
```json
{
  "data": {
    "id": "sub-1",
    "name": "Netflix",
    "category": "streaming",
    "price": 12.99,
    "cycle": "mensual",
    "nextBillingDate": "2027-01-15",
    "status": "activa",
    "notes": "Plan estándar",
    "createdAt": "2026-12-28T10:00:00.000Z",
    "updatedAt": "2026-12-28T10:00:00.000Z"
  }
}
```

**Respuesta de borrado (`DELETE /api/v1/subscriptions/:id`):**
```json
{
  "data": {
    "id": "sub-1",
    "deleted": true
  }
}
```

**Respuesta de error (`400`, `404`, `500`):**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Los datos enviados no son válidos.",
    "details": ["El campo 'price' debe ser un número mayor que 0."]
  }
}
```

### Validaciones mínimas en el servidor (`400 Bad Request`)
- `name`: texto no vacío tras aplicar `.trim()`.
- `category`: valor incluido en el conjunto permitido.
- `price`: número finito y estrictamente mayor que `0`.
- `cycle`: `'mensual'` o `'anual'`.
- `nextBillingDate`: cadena con fecha válida en formato `YYYY-MM-DD`.
- `status`: `'activa'`, `'pausada'` o `'cancelada'`.

---

## 5. Flujo de datos (`Frontend ↔ API ↔ Backend`)

```text
+----------------------------------+         +----------------------------------+
|     Frontend (React + Vite)      |         |     Backend (Node + Express)     |
|                                  |         |                                  |
|  Pages / Components              |         |  server/src/routes/              |
|         │                        |         |  (define rutas /api/v1/*)        |
|         ▼                        |         |         │                        |
|  Hooks (useSubscriptions)        |         |         ▼                        |
|  loading | data | error          |  HTTP   |  server/src/controllers/         |
|         │                        |  JSON   |  (req/res, validación y códigos) |
|         ▼                        |◄───────►|         │                        |
|  src/api/client.ts (fetch)       |         |         ▼                        |
|  VITE_API_URL + /api/v1          |         |  server/src/services/            |
|                                  |         |  (lógica CRUD y reglas negocio)  |
|  ────────────────────────────────|         |         │                        |
|  PreferencesContext              |         |         ▼                        |
|  (tema claro/oscuro, EUR/USD)    |         |  Almacén en memoria              |
|         │                        |         |  (datos iniciales de ejemplo)    |
|         ▼                        |         +----------------------------------+
|  LocalStorage del navegador      |
+----------------------------------+
```

### Separación por capas en el backend (`server/src/`)
- **`routes/`:** mapea cada método HTTP y URL con su controlador.
- **`controllers/`:** lee parámetros/cuerpo de la petición, valida la entrada y devuelve la respuesta JSON con el código HTTP adecuado.
- **`services/`:** encapsula la lógica de negocio y el acceso a los datos en memoria (facilitará migrar a base de datos en una futura v2).
- **`config/`:** lectura de variables de entorno (puerto, orígenes permitidos por CORS).

---

## 6. Decisiones técnicas clave

1. **Prefijo versionado (`/api/v1`):** permite evolucionar la API en el futuro sin romper el cliente actual.
2. **Mismo contrato en ambos lados:** las interfaces TypeScript en `src/types/subscription.ts` reflejarán exactamente las respuestas documentadas aquí.
3. **CORS y variable `VITE_API_URL`:** el frontend apuntará a la API mediante variable de entorno para funcionar igual en local (`http://localhost:3001`) y en producción (Vercel).
4. **`PATCH` para cambios de estado rápidos:** evita reenviar todo el formulario cuando el usuario solo alterna entre `activa`, `pausada` y `cancelada`.
5. **Reutilización y composición antes de optimizar:** se construirán primero los componentes base tipados y se centralizará el estado de red en hooks específicos.