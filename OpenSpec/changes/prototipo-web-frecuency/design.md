# Diseño técnico

## Arquitectura y estado

Astro genera las cinco rutas estáticas. Usa HTML para navegación, formularios y controles accesibles. Carga el editor únicamente en el personalizador mediante una isla de React ejecutada en cliente, por ejemplo con `client:only="react"`. Mantén los productos de muestra en un módulo local compartido. TypeScript es la opción propuesta para describir productos, capas y líneas de carrito.

El catálogo enlaza al editor indicando un identificador de producto. Al entrar directamente o con un identificador desconocido, ofrece la camiseta base. Representa la composición mediante una lista ordenada de capas con identificador, tipo, contenido, posición, escala y rotación. Mantén la camiseta de fondo fuera de esa lista para que los controles de transformación afecten solo al diseño. Trabaja en coordenadas lógicas y ajusta la escala del escenario al ancho visible para conservar la posición al redimensionar.

Al añadir la camiseta, genera una miniatura sin bordes de selección y copia producto, color, talla, cantidad y precio unitario de muestra a una línea independiente. Para las navegaciones entre páginas se propone guardar el carrito y sus miniaturas reducidas en `sessionStorage`. Si el navegador rechaza el guardado, conserva el diseño en el editor y muestra un mensaje recuperable. Calcula el total desde las líneas actuales. Vacía el carrito al completar la simulación.

## Traducción de los mockups a pantallas

| Formato de revisión | Comportamiento esperado |
| --- | --- |
| Escritorio, 1280 px de referencia | Navegación visible y camiseta con herramientas a su lado. |
| Tablet, 834 px | Navegación horizontal, catálogo en tres columnas y lienzo ajustado al espacio. |
| Smartphone, 390 px | Menú compacto, catálogo en dos columnas, herramientas bajo la camiseta y formulario vertical con acción principal a ancho completo. |

Toma las proporciones, imágenes y jerarquía de los mockups. Usa plateado para detalles, rosado para acciones y selección, blanco para texto y negro para fondo. Los tonos exactos se ajustan contra las referencias. El carrito hereda la tarjeta de producto del catálogo y el resumen visual del checkout.
