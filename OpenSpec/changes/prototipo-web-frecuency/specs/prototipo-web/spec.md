# Prototipo web de Frecuency

## ADDED Requirements

### Requirement: Navegación y catálogo de camisetas

El frontend MUST ofrecer Inicio, Catálogo, Personalizador, Carrito y Checkout con productos de muestra y una ruta de diseño desde cero.

#### Scenario: Elegir una base o empezar en blanco

- **WHEN** el visitante elige una camiseta del catálogo
- **THEN** el editor muestra la base elegida.
- **WHEN** el visitante usa «Crea tu diseño» en Inicio o abre el editor con una referencia desconocida
- **THEN** obtiene una camiseta base editable.

### Requirement: Edición gráfica local

El editor MUST permitir cambiar el color de la camiseta, elegir talla, crear y editar texto, cargar una imagen local y manipular cada capa por separado.

#### Scenario: Componer un diseño

- **WHEN** el usuario añade un texto y una imagen PNG o JPEG, mueve, escala o gira una capa y cambia el orden
- **THEN** el lienzo refleja cada operación, conserva la otra capa y permite eliminar la seleccionada.
- **WHEN** cambia el texto o el color de la camiseta
- **THEN** el lienzo conserva la composición y muestra el cambio.

#### Scenario: Archivo incompatible

- **WHEN** el usuario selecciona un archivo que el navegador no puede interpretar como imagen admitida
- **THEN** recibe un error legible y puede elegir otra imagen sin perder el diseño.

### Requirement: Carrito de demostración

El carrito MUST conservar en la pestaña una miniatura de cada diseño añadido, su variante, cantidad y precio ilustrativo.

#### Scenario: Revisar y modificar la selección

- **WHEN** se añade una camiseta personalizada y se recarga el carrito
- **THEN** la miniatura muestra el diseño, el color y la talla corresponden a la selección y el total coincide con la suma de precios por unidades.
- **WHEN** se modifica una cantidad o se elimina la última línea
- **THEN** se recalcula el total o se presenta un carrito vacío con acceso al catálogo.

### Requirement: Finalización ficticia

El checkout MUST mostrar un resumen, aceptar datos de entrega de ejemplo y explicar que se trata de una simulación.

#### Scenario: Completar el recorrido

- **WHEN** se intenta continuar con campos obligatorios vacíos
- **THEN** el formulario identifica los campos pendientes y conserva el resumen.
- **WHEN** se completa el formulario con datos ficticios
- **THEN** se muestra la confirmación de demostración y se vacía el carrito, sin cobrar ni transmitir los datos.
- **WHEN** se abre el checkout con el carrito vacío
- **THEN** se ofrece volver al catálogo y se impide confirmar una compra vacía.

### Requirement: Interfaz adaptable

Las cinco rutas MUST ser utilizables en escritorio, tablet y smartphone conforme a las referencias visuales V2.

#### Scenario: Editar en una pantalla estrecha

- **WHEN** el visitante abre el editor a 390 px y selecciona y mueve una capa con el dedo
- **THEN** puede ver la camiseta, acceder a las herramientas debajo del lienzo y completar la edición sin desplazamiento horizontal de la página.
- **WHEN** cambia el ancho a 834 o 1280 px
- **THEN** el diseño conserva la posición relativa de las capas y los controles siguen accesibles.
