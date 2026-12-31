# Componentes reutilizables y UI — Void

Documentación de los componentes base implementados en `src/components/`, sus props tipadas en TypeScript, composición, estilos con Tailwind CSS y criterios de accesibilidad.

---

## 1. Catálogo de componentes

| Componente | Archivo | Responsabilidad |
| :--- | :--- | :--- |
| **`Layout`** | `src/components/Layout.tsx` | Estructura base común: cabecera fija (`Navbar`) y contenedor principal centrado (`max-w-5xl`). |
| **`Navbar`** | `src/components/Navbar.tsx` | Marca **Void**, navegación principal y espacio extensible (`rightSlot`) para controles globales. |
| **`SummaryStatCard`** | `src/components/SummaryStatCard.tsx` | Tarjeta KPI para métricas principales (título, valor, subtítulo e icono opcional). |
| **`StatusBadge`** | `src/components/StatusBadge.tsx` | Etiqueta visual diferenciada para los estados `activa`, `pausada` y `cancelada`. |
| **`SubscriptionCard`** | `src/components/SubscriptionCard.tsx` | Vista individual de una suscripción con precio por ciclo, equivalente mensual (si es anual), próximo cobro y acciones opcionales. |
| **`SubscriptionList`** | `src/components/SubscriptionList.tsx` | Rejilla *responsive* de `SubscriptionCard` que muestra automáticamente `EmptyState` cuando no hay elementos. |
| **`ConfirmModal`** | `src/components/ConfirmModal.tsx` | Diálogo modal de confirmación para acciones destructivas o críticas. |
| **`LoadingState`** / **`ErrorState`** / **`EmptyState`** | `src/components/FeedbackState.tsx` | Estados reutilizables de carga, error de red (con botón de reintento opcional) y colección vacía. |

---

## 2. Props principales y reutilización

- **`StatusBadge`**: recibe `status: SubscriptionStatus`. Usa un mapa `Record<SubscriptionStatus, ...>` para centralizar etiqueta y estilos.
- **`SummaryStatCard`**: recibe `title`, `value`, `subtitle?` e `icon?: ReactNode`. Se reutilizará en el Dashboard y en la vista de Resumen.
- **`SubscriptionCard`**: recibe `subscription: Subscription`, `currency?: Currency` y callbacks opcionales (`onView`, `onEdit`, `onDelete`, `onChangeStatus`). Solo renderiza la barra de botones cuando al menos una acción está definida, permitiendo usarla tanto en modo lectura como de gestión.
- **`SubscriptionList`**: recibe `subscriptions`, `currency?`, los mismos callbacks de acción y props opcionales para personalizar `EmptyState` (`emptyTitle`, `emptyDescription`, `emptyAction`).
- **`ConfirmModal`**: controlado desde el padre mediante `isOpen`, `title`, `description`, `onConfirm`, `onCancel` e `isDestructive?`.
- **`Layout` y `Navbar`**: aceptan `activePath?`, `onNavigate?` y `rightSlot?: ReactNode`.

---

## 3. Composición y diseño

- **Composición frente a herencia:** `Layout` envuelve cualquier página mediante `children`, `Navbar` admite controles externos con `rightSlot`, `SummaryStatCard` acepta iconos con `ReactNode` y `SubscriptionList` delega cada tarjeta en `SubscriptionCard` y el vacío en `EmptyState`.
- **Utilidades compartidas:** `src/utils/format.ts` centraliza `getMonthlyPrice`, `formatCurrency`, `formatShortDate`, `CATEGORY_LABELS` y `CYCLE_LABELS`.
- **Estilos:** Tailwind CSS con estética minimalista en escala neutra (`zinc`), bordes finos y acentos semánticos solo en estados (`emerald`, `amber`, `red`). Los estilos del modo oscuro se integrarán en el Paso 8 junto con `PreferencesContext`.

---

## 4. Accesibilidad

- `ConfirmModal` incorpora `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, cierre con la tecla **`Escape`** y cierre al pulsar en el fondo.
- `Navbar` etiqueta la navegación con `aria-label="Navegación principal"` y marca la ruta activa con `aria-current="page"`.
- `LoadingState` usa `role="status"` y `aria-live="polite"`.
- `ErrorState` usa `role="alert"` para errores que requieren atención inmediata.
- Los elementos puramente decorativos (punto del logo, indicador de `StatusBadge`, icono de KPI) incluyen `aria-hidden="true"`.

---

## 5. Ejemplo rápido de uso

```tsx
<SubscriptionList
  subscriptions={subscriptions}
  currency="EUR"
  onChangeStatus={(id, nextStatus) => handleChangeStatus(id, nextStatus)}
  onDelete={(subscription) => setToDelete(subscription)}
/>
```

---

## 6. Siguientes integraciones planificadas

- **Paso 8 (`Context API`):** inyectar el selector de moneda y tema claro/oscuro en `rightSlot` de `Navbar` y añadir estilos `dark:`.
- **Paso 9 (`React Router`):** sustituir los botones de `Navbar` por `NavLink` conectado a `/`, `/suscripciones` y `/resumen`.