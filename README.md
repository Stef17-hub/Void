# Void — Gestor de suscripciones y gastos recurrentes

Microapp web para centralizar suscripciones digitales y pagos periódicos, visualizar el gasto mensual normalizado y la proyección anual, y mantener el control sobre próximos cobros.

- **Repositorio:** [Stef17-hub/void](https://github.com/Stef17-hub/void)
- **Tablero Trello:** [Void — Gestor de suscripciones](https://trello.com/b/CSOlN2sD/void-gestor-de-suscripciones)

---

## Enfoque de datos

- **Backend (API REST en Node.js + Express):** fuente de verdad para el CRUD de suscripciones (en implementación).
- **LocalStorage (solo preferencias del cliente):** reservado para tema visual (claro/oscuro) y moneda de visualización (`EUR` / `USD`).

---

## Stack tecnológico

- **Frontend:** React, TypeScript (estricto), Vite, Tailwind CSS y React Router.
- **Backend (planificado):** Node.js y Express.
- **Gestión y control de versiones:** Trello (Kanban), Git y GitHub.
- **Despliegue previsto:** Vercel.

---

## Estructura del proyecto

```text
Void/
├── README.md
├── package.json
├── vite.config.ts
├── docs/
│   ├── agile.md
│   ├── idea.md
│   └── project-management.md
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── pages/
│   ├── types/
│   └── utils/
└── server/
    └── src/
        ├── config/
        ├── controllers/
        ├── routes/
        └── services/
```

---

## Requisitos previos

- **Node.js** y **npm** instalados.
- **Git** (opcional, para clonar el repositorio).

---

## Ejecución en local (Frontend)

```bash
git clone [https://github.com/Stef17-hub/void.git](https://github.com/Stef17-hub/void.git)
cd void
npm install
npm run dev
```

Abre en el navegador la dirección que indique la terminal (habitualmente `http://localhost:5173`).

---

## Comprobación de tipos y build

```bash
npx tsc -p tsconfig.app.json --noEmit
npm run build
npm run preview
```

En PowerShell, para mostrar confirmación explícita si TypeScript no tiene errores:

```powershell
npx tsc -p tsconfig.app.json --noEmit; if ($LASTEXITCODE -eq 0) { Write-Host "TypeScript OK: 0 errores" }
```

---

## Documentación

- [`docs/agile.md`](./docs/agile.md) — Metodologías Agile, Scrum y Kanban.
- [`docs/idea.md`](./docs/idea.md) — Definición del producto, alcance MVP, opcionales y mejoras futuras.
- [`docs/project-management.md`](./docs/project-management.md) — Organización del proyecto y flujo Kanban en Trello.