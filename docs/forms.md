# Formularios controlados y validaciones — Void

Documentación del formulario reutilizable de alta y edición (`src/components/SubscriptionForm.tsx`), el modal contenedor (`src/components/SubscriptionFormModal.tsx`) y las reglas de validación centralizadas en `src/utils/validation.ts`.

---

## 1. Arquitectura de piezas

| Archivo | Responsabilidad |
| :--- | :--- |
| **`src/utils/validation.ts`** | Define los tipos `SubscriptionFormValues`, `SubscriptionPayload` y `SubscriptionFormErrors`, inicialización por defecto o desde un registro existente, parseo decimal (coma/punto), validación de reglas y construcción segura del payload. |
| **`src/components/SubscriptionForm.tsx`** | Formulario controlado (`value` + `onChange`) compartido para crear y editar. Gestiona estados `touched` y `hasSubmitted`, previsualización mensual en ciclos anuales, contadores de caracteres y errores por campo. |
| **`src/components/SubscriptionFormModal.tsx`** | Modal accesible (`role="dialog"`, `aria-modal="true"`) con cierre mediante `Escape` o clic en el fondo, bloqueo de scroll y reinicio limpio del formulario con `key`. |
| **`src/hooks/useSubscriptions.ts`** | Expone `addSubscription` y `updateSubscription` en memoria hasta conectar la API REST en los Pasos 11–12. |

---

## 2. Reglas de validación

| Campo | Obligatorio | Reglas aplicadas |
| :--- | :--- | :--- |
| **`name`** | Sí | Tras `trim()`, entre 2 y 60 caracteres. |
| **`category`** | Sí | Debe pertenecer a las claves válidas de `CATEGORY_LABELS`. |
| **`price`** | Sí | Número positivo mayor que 0 y hasta `100.000`, con máximo 2 decimales (acepta coma o punto: `12,99` o `12.99`). |
| **`cycle`** | Sí | Debe ser `mensual` o `anual`. |
| **`nextBillingDate`** | Sí | Formato `YYYY-MM-DD` correspondiente a una fecha real de calendario (entre 2000 y 2100). |
| **`status`** | Sí | `activa`, `pausada` o `cancelada`. |
| **`notes`** | No | Máximo 200 caracteres tras `trim()`. Si se vacía al editar, se elimina la propiedad del objeto. |

---

## 3. Experiencia de usuario y accesibilidad

- **`noValidate` en `<form>`:** sustituye los avisos nativos del navegador por mensajes consistentes en español.
- **Validación progresiva:** un campo muestra error al salir de él (`onBlur`) o cuando se intenta enviar (`onSubmit`), evitando ruido mientras se escribe.
- **Atributos ARIA:** cada campo con error activa `aria-invalid`, enlaza su mensaje con `aria-describedby` y el mensaje usa `role="alert"`.
- **Conversión en vivo:** si se elige ciclo `anual` con un importe válido, se muestra la equivalencia mensual bajo el input.
- **Soporte claro/oscuro:** respeta las clases `dark:` y el selector global de moneda desde `PreferencesContext`.

---

## 4. Integración en las vistas

- **`SubscriptionsPage` (`/suscripciones`):** botón **+ Nueva suscripción** en cabecera (y en el estado vacío sin registros) más botón **Editar** en cada tarjeta.
- **`SubscriptionDetailPage` (`/suscripciones/:id`):** botón **Editar** en la cabecera del detalle que actualiza inmediatamente el registro abierto y las métricas globales.

---

## 5. Preparado para la API REST (Pasos 11–12)

`SubscriptionForm` y `SubscriptionFormModal` ya aceptan las props opcionales `isSubmitting` y `serverError`, listas para deshabilitar botones durante la petición HTTP (`POST`/`PUT`) y mostrar errores devueltos por el servidor Express.