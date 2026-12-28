# Definición de la Idea — Void

## 1. Nombre y concepto
**Void** es una aplicación web (estilo *microapp*) orientada al control de suscripciones y gastos recurrentes. Permite centralizar servicios digitales y pagos periódicos en un solo panel para conocer el impacto real en el presupuesto mensual y anual.

## 2. ¿Qué problema resuelve?
Muchas personas acumulan suscripciones (plataformas de streaming, almacenamiento en la nube, gimnasios, software o apps) cuyos cobros automáticos pasan desapercibidos. Esto suele provocar dos problemas:
- **Falta de visibilidad:** no saber con exactitud cuánto dinero se gasta cada mes y al año (especialmente al mezclar pagos mensuales y anuales).
- **Pagos olvidados:** mantener activos servicios que apenas se utilizan o no recordar cuándo toca el próximo cargo.

## 3. Usuario objetivo
- **Estudiantes y jóvenes profesionales** que gestionan varias suscripciones digitales, planes compartidos o servicios de ocio.
- **Usuarios particulares** que quieren organizar sus gastos fijos mensuales sin depender de hojas de cálculo complejas ni conectar cuentas bancarias.

## 4. Enfoque de datos (API + LocalStorage)
- **API REST en Node.js y Express (fuente de verdad):** almacenará y gestionará el listado de suscripciones (cargado inicialmente con datos de ejemplo en memoria) para soportar operaciones completas de creación, lectura, edición y eliminación.
- **LocalStorage (solo preferencias del cliente):** se reservará únicamente para preferencias visuales y de usuario, como el tema (claro/oscuro) o la moneda de visualización preferida.

## 5. Funcionalidades principales (MVP)
- **Panel principal (Dashboard):** resumen del gasto mensual normalizado, proyección anual, número de suscripciones activas y alertas de próximos cobros.
- **Gestión completa de suscripciones (CRUD):** crear, consultar, editar y eliminar suscripciones (nombre, categoría, precio, ciclo mensual/anual, fecha del próximo cobro, estado y notas opcionales).
- **Cambio de estado:** alternar suscripciones entre *Activa*, *Pausada* y *Cancelada* para ver el impacto real en el gasto.
- **Filtrado y búsqueda:** filtrar suscripciones por estado, categoría o texto de búsqueda.
- **Vista de detalle:** página dedicada para revisar y gestionar una suscripción concreta (`/suscripciones/:id`).
- **Resumen por categorías:** desglose del gasto mensual y anual agrupado por categoría (streaming, productividad, nube, gimnasio, etc.).
- **Preferencias de usuario:** cambio de tema visual (claro/oscuro) y selector de moneda de referencia (`EUR` / `USD`).
- **Navegación y página 404:** rutas diferenciadas para cada sección y vista de error para direcciones inexistentes.

## 6. Funcionalidades opcionales
- **Ordenación de la lista:** ordenar por próximo cobro, mayor precio o nombre alfabético.
- **Exportación de datos:** descargar el listado actual de suscripciones en formato CSV o JSON.
- **Presupuesto mensual objetivo:** definir un tope de gasto y mostrar un aviso visual si se supera.
- **Modo simulación ("¿Qué pasaría si cancelo esta?"):** calcular el ahorro anual estimado antes de cancelar un servicio.

## 7. Posibles mejoras futuras
- **Base de datos persistente:** migrar el almacenamiento en memoria del servidor a PostgreSQL o SQLite para conservar datos entre reinicios en producción.
- **Autenticación de usuarios:** registro e inicio de sesión para que cada persona gestione su propio panel privado.
- **Notificaciones automáticas:** avisos por correo electrónico o notificaciones push días antes de cada renovación.
- **Conversión de divisas en tiempo real:** consultar una API externa de tipos de cambio para suscripciones facturadas en distinta moneda.
- **Gráficos históricos:** evolución del gasto recurrente a lo largo de los meses.  