# Contrato de interacción

| Capacidad | Propietario | Comportamiento |
| --- | --- | --- |
| Selección | Select nativo | Etiqueta asociada y teclado del navegador |
| Formularios | Editor compartido y Angular Reactive Forms | Validación inmediata al ejecutar y resultados en región de estado |
| Búsqueda | Registro y CDK Dialog | Ctrl/Cmd + K, flechas, Intro, Escape y restauración de foco |
| Fechas | Entrada ISO o Unix documentada | Las fechas ISO incluyen zona horaria |
| Favoritos | Estado local y CDK DragDrop | Arrastre y botones para mover con teclado |
| Scroll y enfoque | Hoja global | Barra visible y foco con contraste |
| Ficheros | Editor compartido | Límite de 1 MiB y lectura local UTF-8 |

Las herramientas conservan la entrada solo mientras están abiertas. Los errores no sustituyen la entrada y los resultados se limpian al editar. Los historiales contienen identificadores, fechas y frecuencias. La navegación usa rutas hash.
