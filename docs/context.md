# Context API y preferencias globales — Void

Documentación del estado global gestionado con React Context API en `src/context/PreferencesContext.tsx`, su consumo desde distintos componentes y la separación frente a los datos de negocio.

---

## 1. Qué gestiona el contexto

| Preferencia | Tipo | Valor por defecto | Clave en `LocalStorage` | Efecto |
| :--- | :--- | :--- | :--- | :--- |
| **`theme`** | `'light' \| 'dark'` | `'light'` | `void:theme` | Alterna la clase `.dark` en `<html>` y `color-scheme` para activar la variante oscura de Tailwind CSS. |
| **`currency`** | `'EUR' \| 'USD'` | `'EUR'` | `void:currency` | Cambia el símbolo y formato regional de visualización en KPIs, desglose, próximos cobros y tarjetas (sin conversión de divisa en tiempo real). |

> **Regla de arquitectura:** `LocalStorage` almacena **únicamente** preferencias visuales del cliente. El listado de suscripciones no se guarda aquí; su fuente de verdad será la API REST en Node.js + Express.

---

## 2. Piezas de la implementación

| Archivo | Responsabilidad |
| :--- | :--- |
| **`src/index.css`** | Declara `@custom-variant dark (&:where(.dark, .dark *));` para que el modo oscuro responda a la clase `.dark` y no solo a la preferencia del sistema operativo. |
| **`src/context/PreferencesContext.tsx`** | Crea `PreferencesContext` con `createContext`, expone `PreferencesProvider`, lee/escribe `LocalStorage` con `try/catch` y memoriza el `value` con `useMemo` para evitar renderizados innecesarios. |
| **`src/hooks/usePreferences.ts`** | Custom hook que encapsula `useContext(PreferencesContext)` y lanza un error explícito si se invoca fuera de `<PreferencesProvider>`. |
| **`src/components/PreferencesControls.tsx`** | Selector de moneda y botón de tema inyectados en el `rightSlot` de `Navbar`. |
| **`src/main.tsx`** | Envuelve `<App />` con `<PreferencesProvider>` para que toda la aplicación comparta las mismas preferencias. |

---

## 3. Cómo se consume desde distintos componentes

1. **En `PreferencesControls`** (renderizado dentro de `Navbar` mediante `rightSlot`): lee `theme`, `currency`, `toggleTheme` y `setCurrency` directamente del contexto, sin recibir props desde `App`.
2. **En `App`**: lee `currency` mediante `usePreferences()` para formatear importes en las tarjetas KPI, el desglose por categoría, los próximos cobros y pasarlo a `SubscriptionList`.

```tsx
const { theme, currency, toggleTheme, setCurrency } = usePreferences();
```

---

## 4. Cuándo es útil usar Context API (y cuándo no)

**Conviene usar Context API cuando:**
- Un dato o ajuste afecta a muchos niveles del árbol de componentes y pasarlo por props generaría *prop drilling* innecesario (tema visual, idioma, moneda, sesión de usuario).
- El estado cambia con poca frecuencia (como cambiar de tema o de moneda).

**No conviene abusar de Context API cuando:**
- El estado pertenece solo a un componente o a una vista concreta (búsqueda, filtros locales, modal abierto, valores de un formulario); en esos casos basta con `useState` o un custom hook local.
- Hay colecciones que cambian constantemente o dependen del servidor; para Void, el CRUD de suscripciones se encapsula en `useSubscriptions` conectado a la API REST.

---

## 5. Siguientes integraciones planificadas

- **Paso 9 (`React Router`):** todas las páginas (`/`, `/suscripciones`, `/suscripciones/:id`, `/resumen` y `404`) heredarán automáticamente `PreferencesProvider` al estar bajo `Layout` y `Navbar`.