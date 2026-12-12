# Instrucciones para Antigravity

## Encargo

Implementa el prototipo web de Frecuency en `Frontend/`. Entrega cinco rutas navegables y un editor gráfico que funcione con ratón y pantalla táctil. Usa Astro para las páginas y una isla de React con Konva y React Konva para el editor. El catálogo, los precios y el proceso de compra son de demostración.

## Orden de trabajo

1. Lee la [propuesta](OpenSpec/changes/prototipo-web-frecuency/proposal.md), el [diseño técnico](OpenSpec/changes/prototipo-web-frecuency/design.md) y los [requisitos con escenarios](OpenSpec/changes/prototipo-web-frecuency/specs/prototipo-web/spec.md).
2. Abre los mockups de [Inicio](Assets/Home.png), [Catálogo](Assets/catalogo.png), [Personalizador](Assets/personalizacion.png) y [Pago](Assets/Pago.png). Usa el [logo](Assets/frecuencylog.jpeg). Consulta los frames responsive de [Figma V2](https://www.figma.com/design/ULz6M53St8dW0CU8TKP8jQ?node-id=19-2). Si Figma resulta inaccesible, avanza con los PNG y registra qué comparación queda pendiente.
3. Ejecuta la primera tarea pendiente cuyas dependencias estén completas en el [checklist del cambio](OpenSpec/changes/prototipo-web-frecuency/tasks.md). Conserva los originales de Assets. Construye controles HTML y un lienzo interactivo. Usar una captura completa como interfaz impide probar el recorrido.
4. Marca cada casilla después de comprobar su resultado. Anota junto a ella el comando o recorrido probado y cualquier incidencia pendiente. Al cerrar, actualiza el README con los comandos reales desde `Frontend/` y resume las pruebas ejecutadas.

## Límites de la V1

La interfaz y los mensajes de error se escriben en español. La imagen del usuario se procesa en su navegador. Mantén los datos de entrega ficticios en memoria durante el formulario. Excluye backend, autenticación, Firebase, bases de datos remotas, IA, pagos, pedidos reales, despliegue y aplicaciones móviles nativas. Las carpetas históricas quedan como material de consulta. Ante discrepancias de marca, stack o alcance, aplica el cambio OpenSpec de Frecuency V1.
