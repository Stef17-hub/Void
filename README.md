# Void — Gestor de suscripciones

Aplicación web SaaS full-stack para controlar gastos recurrentes, normalizar costes mensuales y anuales, vigilar próximos cobros y gestionar el ciclo de vida de cada suscripción.

## Demo en producción

- **Aplicación web (Vercel):** https://void-ten-psi.vercel.app/suscripciones
- **API REST (Render):** https://void-eip7.onrender.com/api/health

*(El backend utiliza el plan gratuito de Render: tras un rato sin actividad, la primera carga puede tardar unos 50 segundos o más en despertar y los datos locales en JSON pueden reiniciarse a los 6 ejemplos tras un redespliegue.)*

---

## Funcionalidades principales

- **Dashboard (`/`)**: gasto mensual normalizado, proyección anual (12 meses), resumen por estado, desglose por categoría y los 3 próximos cobros enlazados a su detalle.
- **Catálogo con filtros (`/suscripciones`)**: búsqueda en vivo, filtros combinados por estado y categoría, creación y edición en modal, cambio rápido de estado (`activa` / `pausada`) y borrado con confirmación.
- **Detalle dinámico (`/suscripciones/:id`)**: importe del ciclo, equivalencia mensual y anual, fecha de próximo cobro, notas, marcas temporales y acciones CRUD completas.
- **Resumen analítico (`/resumen`)**: media mensual por servicio, categoría principal, tabla comparativa por categoría y distribución por ciclo y estado.
- **Preferencias globales**: cambio de moneda (`EUR` / `USD`) y tema claro/oscuro persistidos en `LocalStorage` mediante Context API.
- **Validaciones sincronizadas**: reglas compartidas en cliente y servidor (nombre, categoría, importe con coma o punto decimal, ciclo, fecha real `YYYY-MM-DD`, estado y notas).
- **Manejo de errores y rutas**: estados de carga, error de red con reintento, errores HTTP `400`/`404` y página `404` para rutas inexistentes.

---

## Stack tecnológico

- **Frontend**: React, TypeScript, Vite, Tailwind CSS v4, React Router DOM v7.
- **Backend**: Node.js (ESM), Express 5, CORS, persistencia local en JSON con `node:fs/promises`.
- **Calidad y herramientas**: TypeScript strict check, Oxlint, Git/GitHub, Trello.

---

## Estructura del proyecto

```text
Void/
├── docs/                  # Documentación técnica y de gestión
├── server/                # Backend REST independiente (Express 5)
│   ├── data/              # subscriptions.json (generado automáticamente, en .gitignore)
│   ├── src/
│   │   ├── data/store.js
│   │   ├── routes/subscriptions.js
│   │   ├── utils/validation.js
│   │   └── index.js
│   ├── .env.example
│   └── package.json
├── src/                   # Frontend React + TypeScript
│   ├── api/               # Cliente HTTP fetch y clase ApiError
│   ├── components/        # Layout, Navbar, tarjetas, filtros, formularios y modales
│   ├── context/           # PreferencesContext (tema y moneda)
│   ├── hooks/             # useSubscriptions, useSubscriptionFilters, useSubscriptionMetrics, usePreferences
│   ├── pages/             # Dashboard, Suscripciones, Detalle, Resumen y 404
│   ├── types/             # Tipos TypeScript del dominio
│   └── utils/             # Formateo y validaciones
├── .env.example
└── index.html
```

---

## Cómo ejecutar en local

Necesitarás **Node.js** instalado y dos terminales abiertas.

### 1. Arrancar el backend (`http://localhost:3001/api`)

```bash
cd server
npm install
npm run dev
```

### 2. Arrancar el frontend (`http://localhost:5173`)

En la raíz del proyecto (`Void/`):

```bash
npm install
npm run dev
```

Al realizar la primera petición a la API, `server/src/data/store.js` creará automáticamente `server/data/subscriptions.json` con 6 suscripciones de ejemplo.

---

## Variables de entorno

| Ubicación | Variable | Valor por defecto | Descripción |
| :--- | :--- | :--- | :--- |
| `.env.example` (raíz) | `VITE_API_URL` | `http://localhost:3001/api` | URL base de la API consumida por el frontend. |
| `server/.env.example` | `PORT` | `3001` | Puerto HTTP del servidor Express. |
| `server/.env.example` | `CORS_ORIGIN` | `http://localhost:5173` | Origen u orígenes permitidos (separados por comas). |

---

## Endpoints de la API

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Estado del servidor. |
| `GET` | `/api/subscriptions` | Lista todas las suscripciones. |
| `GET` | `/api/subscriptions/:id` | Obtiene una suscripción por su `id`. |
| `POST` | `/api/subscriptions` | Crea una suscripción nueva (`201`). |
| `PUT` | `/api/subscriptions/:id` | Actualiza los datos editables (`200`). |
| `PATCH` | `/api/subscriptions/:id/status` | Cambia únicamente el estado (`200`). |
| `DELETE` | `/api/subscriptions/:id` | Elimina una suscripción (`204`). |
| `POST` | `/api/subscriptions/reset` | Restaura las 6 suscripciones de ejemplo (`200`). |

---

## Documentación técnica (`docs/`)

- [Idea y alcance](docs/idea.md)
- [Diseño e interfaz](docs/design.md)
- [Metodología ágil](docs/agile.md)
- [Gestión del proyecto](docs/project-management.md)
- [Componentes](docs/components.md)
- [Hooks personalizados](docs/hooks.md)
- [Context API y preferencias](docs/context.md)
- [Rutas y navegación](docs/routing.md)
- [Formularios y validaciones](docs/forms.md)
- [API REST](docs/api.md)
- [Integración Frontend ↔ API](docs/integration.md)
- [Pruebas y QA](docs/testing.md)
- [Despliegue en producción](docs/deployment.md)