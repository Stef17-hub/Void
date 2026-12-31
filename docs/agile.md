# Metodologías de Desarrollo de Software

## 1. ¿Qué es Agile y cuál es su objetivo?

Agile (enfoque ágil) es una filosofía de trabajo utilizada en el desarrollo de software que permite crear productos de manera flexible, progresiva y colaborativa. Se basa en dividir un proyecto en pequeñas etapas, realizando entregas frecuentes para comprobar los resultados y adaptarse a los cambios que puedan surgir durante el desarrollo.

Surgió como respuesta a las limitaciones de los métodos tradicionales, como el modelo en cascada (*Waterfall*), donde las fases siguen una planificación más rígida y el producto suele entregarse al finalizar todo el proceso. Esto dificulta reaccionar cuando cambian los requisitos o aparecen nuevas necesidades del cliente.

Su principal objetivo es entregar valor al usuario lo antes posible, reducir los riesgos detectando fallos en etapas tempranas y fomentar la comunicación, la colaboración y la mejora continua. Agile no es una herramienta ni una metodología única, sino un enfoque que engloba distintos marcos y métodos, como Scrum y Kanban.

## 2. ¿Qué es Scrum?

Scrum es un marco de trabajo (*framework*) basado en los principios de Agile que organiza proyectos de desarrollo de software mediante ciclos cortos llamados *Sprints*. Su finalidad es desarrollar, revisar y mejorar un producto de forma progresiva, entregando resultados funcionales al finalizar cada ciclo.

### Roles principales

- **Product Owner:** responsable de maximizar el valor del producto. Define las necesidades del cliente, establece prioridades y gestiona el Product Backlog para que el equipo trabaje en lo más importante.
- **Scrum Master:** ayuda a que Scrum se aplique correctamente. Facilita las reuniones, elimina obstáculos que frenan el trabajo y promueve la comunicación y la mejora continua del equipo.
- **Equipo de desarrollo (Developers):** profesionales encargados de construir el producto (programadores, diseñadores, especialistas en pruebas, entre otros). Transforman las tareas seleccionadas en funcionalidades operativas.

### Sprints

Los Sprints son periodos de duración fija en los que el equipo trabaja para cumplir un objetivo concreto y construir una parte funcional del producto. Normalmente duran entre **1 y 4 semanas** y nunca deben superar un mes. Al finalizar cada Sprint se entrega un incremento funcional con nuevas características, mejoras o correcciones.

**Ejemplo práctico (tienda online):**
1. Primer Sprint: registro y acceso de usuarios.
2. Segundo Sprint: catálogo de productos.
3. Tercer Sprint: carrito de compra.
4. Cuarto Sprint: sistema de pagos y pruebas.

### Backlog (Product Backlog y Sprint Backlog)

El Backlog es una lista organizada de tareas, funcionalidades, mejoras y correcciones pendientes. En Scrum se divide en dos:

- **Product Backlog:** lista general y dinámica con todo lo que necesita el producto. Puede modificarse y repriorizarse en cualquier momento según las necesidades del proyecto.
- **Sprint Backlog:** subconjunto de elementos del Product Backlog que los Developers seleccionan para el Sprint actual, junto con el plan para completarlos.

### Reviews y ceremonias

Scrum define cuatro eventos principales para coordinar el trabajo y mejorar de forma continua:

- **Sprint Planning (Planificación del Sprint):** reunión inicial donde se define el objetivo del Sprint y se seleccionan las tareas a realizar.
- **Daily Scrum (Reunión diaria):** encuentro breve (normalmente de 15 minutos) donde los Developers revisan el avance y organizan el trabajo del día.
- **Sprint Review (Revisión del Sprint):** se realiza al cerrar el Sprint. El equipo muestra el incremento funcionando a clientes o interesados para recibir comentarios y ajustar prioridades.
- **Sprint Retrospective (Retrospectiva del Sprint):** espacio interno donde el equipo analiza cómo ha trabajado, qué ha ido bien y qué debe mejorar en el siguiente Sprint.

## 3. ¿Qué es Kanban y cómo se usa?

Kanban es un método visual de organización y gestión del trabajo que permite controlar el progreso de las tareas en un tablero dividido en columnas. A diferencia de Scrum, no utiliza ciclos de duración fija (*Sprints*), sino un **flujo continuo** en el que las tareas se incorporan, avanzan y se completan según la capacidad disponible del equipo.

**¿Cómo funciona un tablero Kanban?**

Cada tarea se representa con una tarjeta que se mueve entre columnas según su estado. Un ejemplo habitual en herramientas como Trello es:

| Columna | Función |
|---|---|
| Backlog | Contiene todas las tareas pendientes identificadas. |
| To Do | Incluye las tareas preparadas para comenzar. |
| In Progress | Muestra las actividades que se están realizando. |
| Review | Contiene las tareas que se realizaron