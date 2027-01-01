# Despliegue en producción — Void

Arquitectura desacoplada con **frontend** alojado en **Vercel** y **backend REST** (Node.js + Express 5) alojado en **Render**.

---

## 1. URLs del entorno

| Servicio | Plataforma | URL |
| :--- | :--- | :--- |
| **Frontend (SPA)** | Vercel | `https://TU-APP.vercel.app` |
| **Backend (API REST)** | Render | `https://void-eip7.onrender.com` |
| **Base API** | Render | `https://void-eip7.onrender.com/api` |
| **Health check** | Render | `https://void-eip7.onrender.com/api/health` |

---

## 2. Configuración aplicada

### Backend — Render (`server/`)
- **Repositorio / rama:** `Stef17-hub/Void` (`main`), con auto-deploy en cada commit dentro de `server/`.
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Variables de entorno:**
  - `CORS_ORIGIN`: `https://TU-APP.vercel.app` (normalizada en `server/src/index.js` para ignorar posibles barras finales).
  - `PORT`: gestionada automáticamente por Render.

### Frontend — Vercel (raíz del repositorio)
- **Root Directory:** `./`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Variable de entorno:** `VITE_API_URL=https://void-eip7.onrender.com/api` (inyectada en tiempo de compilación; si se modifica requiere redeploy).
- **Enrutamiento SPA (`vercel.json`):** regla `rewrite` de `/(.*)` hacia `/index.html` para que recargar rutas como `/suscripciones`, `/resumen` o `/suscripciones/:id` no devuelva `404`.

---

## 3. Verificación post-despliegue

- **API automatizada:** ejecución de `server/scripts/test-api.js` definiendo `API_URL=https://void-eip7.onrender.com/api` (valida `200`, `201`, `204`, `400`, `403` por CORS y `404`).
- **Frontend en vivo:** recarga directa (`F5`) en rutas internas, flujo CRUD completo persistente, cambio de tema y moneda (`void:theme` / `void:currency`) y consola sin errores.

---

## 4. Limitaciones del plan gratuito y evolución prevista

- **Arranque en frío (Render Free):** tras un periodo sin tráfico la instancia se suspende; la primera petición puede tardar 50 segundos o más en responder.
- **Almacenamiento efímero:** `server/data/subscriptions.json` se regenera automáticamente con las 6 suscripciones semilla si no existe. En reinicios o redespliegues, los cambios de la demo pueden volver al estado inicial.
- **Siguiente paso recomendado:** migrar la capa `server/src/data/store.js` a una base de datos persistente gestionada (por ejemplo, PostgreSQL) y añadir autenticación de usuarios para convertir el proyecto en multiusuario.