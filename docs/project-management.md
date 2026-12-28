# Gestión del proyecto — Void

## 1. Enfoque de organización
Para desarrollar **Void** se utiliza un flujo **Kanban** apoyado en Trello, priorizando visibilidad del estado de cada tarea, entregas progresivas y documentación continua a lo largo de los 15 pasos de desarrollo.

- **Tablero público de Trello:** [Void — Gestor de suscripciones](https://trello.com/b/CSOlN2sD/void-gestor-de-suscripciones)

## 2. Estructura del tablero (Columnas Kanban)

| Columna | Propósito | Regla de uso |
| :--- | :--- | :--- |
| **Backlog** | Funcionalidades opcionales y mejoras futuras (v2) aún sin priorizar. | Se mueven a `To Do` solo al cerrar el MVP o al priorizarlas. |
| **To Do** | Tareas del MVP listas para comenzar. | Ordenadas siguiendo la secuencia técnica de los 15 pasos. |
| **In Progress** | Tarea en desarrollo activo. | Límite WIP recomendado: **1 o 2 tarjetas** simultáneas para evitar bloqueos. |
| **Review** | Trabajo implementado pendiente de pruebas, tipado o revisión de documentación. | Se valida en local antes de cerrar. |
| **Done** | Tareas verificadas, documentadas y subidas a GitHub. | Tarjetas completadas con su checklist marcada. |

## 3. Etiquetas y subtareas técnicas

Cada tarjeta del tablero divide el trabajo en pasos concretos mediante una única lista de control (**`Subtareas técnicas`**) y se clasifica por área mediante etiquetas de color:

- **Frontend:** componentes, hooks, Context API, rutas, formularios y cliente de API.
- **Backend:** servidor Express, capas (`routes`, `controllers`, `services`) y validación.
- **Docs:** documentación técnica en la carpeta `docs/`.
- **Setup / Deploy:** entorno inicial, Git, repositorio y despliegue en Vercel.
- **Opcional:** mejoras no esenciales reservadas en `Backlog`.

## 4. Criterio de cierre (*Definition of Done*)

Una tarjeta solo pasa a **`Done`** cuando cumple estos tres puntos:
1. La implementación o configuración funciona sin errores en terminal ni en consola del navegador.
2. Todas las subtareas de su checklist están verificadas y marcadas.
3. Los cambios y su documento correspondiente en `docs/` están confirmados y subidos a GitHub (`git commit` + `git push`).

## 5. Seguimiento de la fase actual

- **Completado (`Done`):** Paso 1 (`docs/agile.md`) y Paso 2 (`docs/idea.md` + repositorio vacío `Stef17-hub/void`).
- **En curso (`In Progress`):** Paso 4 (configuración de Vite, React, TypeScript, Tailwind CSS, React Router, carpetas, `README.md`, `docs/project-management.md` y primer commit).
- **Siguiente (`To Do`):** Paso 5 (arquitectura y contrato REST en `docs/design.md`).