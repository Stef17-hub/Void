# Pruebas y QA — Void

Registro de la verificación automatizada de la API REST y del checklist manual de interfaz, accesibilidad y casos borde previo al despliegue.

---

## 1. Pruebas automatizadas de la API

- **Script:** `server/scripts/test-api.js` (usa `fetch` nativo y `node:assert/strict`, sin dependencias externas).
- **Ejecución** (con el backend arrancado en `http://localhost:3001`):
  ```bash
  node server/scripts/test-api.js
  ```
- **Variable opcional:** `API_URL` permite apuntar las pruebas a otro entorno (por ejemplo, una instancia desplegada).

### Casos cubiertos (14 comprobaciones)

| Área | Comprobación | Resultado esperado |
| :--- | :--- | :--- |
| Salud | `GET /api/health` | `200`, `status: "ok"`, `service: "void-api"` |
| Listado | `GET /api/subscriptions` | `200` con array JSON |
| Rutas y recursos | `GET /api/subscriptions/id-que-no-existe` y ruta desconocida | `404` |
| Seguridad | Cabecera `Origin` no permitida | `403` por política CORS |
| Parser JSON | `POST` con JSON mal formado | `400` |
| Validación | `POST` con los 7 campos inválidos (incluye fecha `2027-02-30` y 3 decimales) | `400` con detalle en `errors` |
| Alta | `POST` válido con importe `"12,50"` y espacios en `notes` | `201`, `price: 12.5` y notas recortadas |
| Lectura | `GET /api/subscriptions/:id` | `200` con el recurso recién creado |
| Estado | `PATCH /:id/status` inválido / válido (`pausada`) | `400` / `200` |
| Edición | `PUT /:id` con notas vacías (`"   "`) | `200`, campos actualizados y clave `notes` eliminada |
| Borrado | `DELETE /:id` y segundo intento sobre el mismo `id` | `204` / `404` |

El script ejecuta la limpieza en un bloque `finally` para no dejar registros de prueba en `server/data/subscriptions.json`.

---

## 2. Auditoría estática

- **`tsc -p tsconfig.app.json --noEmit`:** verificación estricta de tipos del frontend (`0` errores).
- **`node --check`:** verificación de sintaxis en todos los módulos ESM de `server/src/` y `server/scripts/test-api.js`.
- **`npm run lint` y `npm run build`:** comprobación de reglas de estilo y generación limpia de `dist/`.
- **Revisión de `localStorage`:** restringido exclusivamente a `void:theme` y `void:currency` en `PreferencesContext.tsx`.

---

## 3. Checklist QA manual

- **Flujo CRUD + `F5`:** alta, edición, pausa/reactivación y borrado persisten en `server/data/subscriptions.json` y recalculan KPIs en `/` y `/resumen`.
- **Responsive (~375 px):** `Navbar`, tarjetas KPI, filtros, formularios y scroll horizontal de tabla en `/resumen`.
- **Tema y moneda:** contraste correcto en modo claro/oscuro y actualización inmediata entre `EUR` y `USD`.
- **Teclado y accesibilidad:** cierre de modales con `Escape`, navegación con `Tab` y avisos de validación con `role="alert"`.
- **Errores de red y rutas:** servidor apagado muestra `ErrorState` con **Reintentar**; `/ruta-falsa` y `/suscripciones/no-existe` muestran estados controlados.
- **Consola del navegador:** sin errores sin capturar ni advertencias de React.