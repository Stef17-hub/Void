# Rutas y navegación — Void

Documentación del sistema de enrutamiento implementado con **`react-router-dom` v7**, la estructura de páginas en `src/pages/` y la gestión de navegación en cliente.

---

## 1. Mapa de rutas

| Ruta | Página (`src/pages/`) | Propósito |
| :--- | :--- | :--- |
| **`/`** | `DashboardPage.tsx` | Vista principal con KPIs, desglose resumido por categoría y próximos 3 cobros enlazados a su detalle. |
| **`/suscripciones`** | `SubscriptionsPage.tsx` | Catálogo completo con búsqueda, filtros combinados, cambio de estado, borrado y acceso al detalle. |
| **`/suscripciones/:id`** | `SubscriptionDetailPage.tsx` | Detalle dinámico de una suscripción concreta (normalización mensual/anual, notas, fechas y acciones). |
| **`/resumen`** | `SummaryPage.tsx` | Vista analítica con media por servicio, categoría principal, tabla completa y distribución por ciclo/estado. |
| **`*`** | `NotFoundPage.tsx` | Página `404` para rutas inexistentes con enlaces de recuperación. |

---

## 2. Piezas de `react-router-dom` utilizadas

- **`BrowserRouter`** (`src/main.tsx`): habilita el historial limpio del navegador sin `#` en las URLs.
- **`Routes` y `Route`** (`src/App.tsx`): declaran el árbol de vistas dentro de `Layout`, manteniendo `Navbar` y `PreferencesControls` montados en todo momento.
- **`NavLink`** (`src/components/Navbar.tsx`): resalta automáticamente la ruta activa. Incluye `end` en `/` para que no quede marcado al navegar a subrutas, y permite que **Suscripciones** siga activo en `/suscripciones/:id`.
- **`Link`** (`DashboardPage`, `SubscriptionDetailPage`, `SummaryPage`, `NotFoundPage`): navegación declarativa interna sin recargar el documento.
- **`useParams`** (`SubscriptionDetailPage`): lee el identificador dinámico `:id` de la URL.
- **`useNavigate`** (`SubscriptionsPage` y `SubscriptionDetailPage`): navegación programática al pulsar **Ver detalle** y redirección (`replace: true`) a `/suscripciones` tras eliminar el recurso abierto.

---

## 3. Estado compartido entre rutas

`useSubscriptions()` se eleva a `App.tsx` y se distribuye por props a las páginas que lo necesitan. Así:
- Cambiar entre **Dashboard**, **Suscripciones**, **Detalle** y **Resumen** es instantáneo y refleja al momento cualquier pausa, reactivación o borrado.
- El listado **no** se persiste en `LocalStorage`, manteniendo la separación prevista para conectar la API REST en los Pasos 11–12.
- `PreferencesProvider` permanece por encima de `<App />`, de modo que el tema claro/oscuro y la moneda se conservan en todas las rutas.

---

## 4. Casos borde cubiertos

- **Ruta inexistente (`/loquesea`):** muestra `NotFoundPage` con enlaces a `/` y `/suscripciones`.
- **ID inexistente (`/suscripciones/no-existe`):** `SubscriptionDetailPage` muestra un estado específico de suscripción no encontrada con el `id` consultado y un enlace de vuelta.
- **Borrado desde la vista de detalle:** redirige automáticamente a `/suscripciones` reemplazando la entrada del historial para evitar volver a un `id` ya eliminado.

---

## 5. Nota para producción (Vercel)

Al usar `BrowserRouter`, en el **Paso 14 (Despliegue en Vercel)** configuraremos la regla de *rewrite* SPA en `vercel.json` para que recargar directamente rutas como `/suscripciones` o `/resumen` sirva `index.html` en lugar de un `404` del servidor.