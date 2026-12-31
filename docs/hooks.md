# Hooks, dashboard y filtros — Void

Documentación de los hooks nativos de React empleados en esta fase y de los tres custom hooks creados en `src/hooks/`.

---

## 1. Hooks nativos utilizados

| Hook | Dónde se usa | Propósito |
| :--- | :--- | :--- |
| **`useState`** | `useSubscriptions`, `useSubscriptionFilters`, `App` | Almacenar listado, estados de red (`isLoading`, `error`), criterios de filtrado y suscripción pendiente de eliminar. |
| **`useEffect`** | `useSubscriptions` | Ejecutar la carga inicial asíncrona con función de limpieza (`cancelled` + `clearTimeout`) para evitar actualizaciones sobre componentes desmontados. |
| **`useMemo`** | `useSubscriptionFilters`, `useSubscriptionMetrics` | Memorizar el filtrado combinado, el indicador `hasActiveFilters` y los cálculos del dashboard (mensual, anual, desglose por categoría y próximos cobros) para recalcular solo cuando cambian sus dependencias. |
| **`useCallback`** | `useSubscriptions`, `useSubscriptionFilters`, `App` | Mantener referencias estables en callbacks (`reload`, `updateStatus`, `deleteSubscription`, `restoreSamples`, `resetFilters`, `handleConfirmDelete`, `handleCancelDelete`). |

---

## 2. Custom hooks (`src/hooks/`)

### `useSubscriptions` (`src/hooks/useSubscriptions.ts`)
Encapsula el estado principal de las suscripciones y sus operaciones:
- **Retorna:** `subscriptions`, `isLoading`, `error`, `reload`, `updateStatus`, `deleteSubscription`, `restoreSamples`.
- **Ciclo de carga:** inicia con `isLoading: true` y carga el listado mediante un efecto controlado por `reloadKey`.
- **Transición a API REST:** los datos iniciales en memoria son temporales para validar UI y métricas. En el Paso 12 se sustituirá el `setTimeout` por llamadas reales a `src/api/client.ts` (Express), manteniendo `LocalStorage` exclusivamente para preferencias del usuario.

### `useSubscriptionFilters` (`src/hooks/useSubscriptionFilters.ts`)
Aísla la lógica de búsqueda y filtrado para reutilizarla en distintas vistas (dashboard y página `/suscripciones`):
- **Entrada:** `subscriptions: Subscription[]`.
- **Retorna:** `search`, `setSearch`, `statusFilter`, `setStatusFilter`, `categoryFilter`, `setCategoryFilter`, `filteredSubscriptions`, `hasActiveFilters`, `resetFilters`.
- **Criterios combinados:** texto (insensible a mayúsculas en `name` y `notes`), estado (`todas | activa | pausada | cancelada`) y categoría (`todas` o cualquiera de `SubscriptionCategory`).

### `useSubscriptionMetrics` (`src/hooks/useSubscriptionMetrics.ts`)
Centraliza los cálculos derivados sobre las suscripciones activas:
- **Entrada:** `subscriptions: Subscription[]` y `upcomingLimit = 3`.
- **Retorna:**
  - Contadores: `totalCount`, `activeCount`, `pausedCount`, `cancelledCount`.
  - Totales: `monthlyTotal` (normalizado: anuales divididas entre 12) y `annualProjection` (`monthlyTotal * 12`).
  - `categoryBreakdown`: array ordenado de mayor a menor gasto mensual con `count`, `monthlyTotal`, `annualTotal` y `percentage`.
  - `upcomingCharges`: las `upcomingLimit` suscripciones activas más próximas ordenadas por `nextBillingDate`, junto con `daysUntil` calculado con `Math.round` para evitar desfases por cambio horario.

---

## 3. Composición en `App.tsx`

```tsx
const { subscriptions, isLoading, error, reload, updateStatus, deleteSubscription, restoreSamples } =
  useSubscriptions();

const {
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  categoryFilter,
  setCategoryFilter,
  filteredSubscriptions,
  hasActiveFilters,
  resetFilters,
} = useSubscriptionFilters(subscriptions);

const metrics = useSubscriptionMetrics(subscriptions);
```

De este modo la vista (`App.tsx`) se centra únicamente en renderizar estados y componentes presentacionales, mientras la lógica de datos, filtrado y cálculo queda desacoplada y tipada.

---

## 4. Siguientes integraciones planificadas

- **Paso 8 (`Context API`):** leer `currency` desde `PreferencesContext` para formatear KPIs, desglose, próximos cobros y tarjetas.
- **Paso 9 (`React Router`):** repartir dashboard, listado con filtros y resumen por categorías entre las rutas `/`, `/suscripciones` y `/resumen` reutilizando estos mismos hooks.
- **Paso 12 (`Cliente de API`):** conectar `useSubscriptions` al backend Express real.