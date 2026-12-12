# Implementación de Frecuency V1

## 1. Base del frontend

- [x] 1.1 Inicializar Astro en `Frontend/` e integrar React, Konva y React Konva. Verificar que una página estática compila y se abre localmente. — Verificado con `npx tsc --noEmit`, `npm run build` (`Frontend/dist/`) y servidor local `astro preview` en las pruebas E2E (`127.0.0.1:4329`).
- [x] 1.2 Crear el layout compartido, la navegación, los estilos de marca y los datos de camisetas de muestra. Comprobar que el logo y las imágenes cargan desde recursos locales. — Verificado con `BaseLayout.astro`, `tokens.css`, `global.css`, `catalog.ts`, copia local de `frecuencylog.jpeg` y 7 estampados SVG en `Frontend/public/assets/prints/`.

## 2. Inicio y catálogo · requiere 1

- [x] 2.1 Construir Inicio y sus accesos a catálogo y diseño en blanco. Recorrer ambos enlaces con teclado. — Verificado en `Frontend/src/pages/index.astro` y prueba E2E `Inicio permite recorrer accesos por teclado`.
- [x] 2.2 Construir el catálogo y pasar la camiseta elegida al editor. Comprobar el caso de entrada directa y de producto desconocido. — Verificado con `CatalogExplorer.tsx` en `/catalogo`, selección `Frecuency Core` -> `/personalizador?producto=frecuency-core`, entrada directa `/personalizador` y referencia desconocida `/personalizador?producto=referencia-desconocida` cargando `Camiseta Base`.

## 3. Personalizador · requiere 1 y la selección de 2.2

- [x] 3.1 Montar la camiseta y su área de diseño. Cambiar el color y la talla, añadir texto editable e importar una imagen local. Probar también un archivo incompatible. — Verificado en `ShirtCustomizer.tsx` y `frecuency.spec.ts` (cambio a Negro y talla L, texto `CYBER PULSE`, carga de PNG válido y rechazo legible de `.txt` en `catalogAndValidation.test.ts` + E2E).
- [x] 3.2 Implementar selección, arrastre, escala, giro, orden y eliminación. Superponer imagen y texto, cambiar su orden y confirmar qué capa queda visible. Repetir con interacción táctil. — Verificado con Konva `<Transformer>` (`EditorLayerNode.tsx`), arrastre con ratón en `1280px` y arrastre táctil vía CDP en `390px` (`responsive.spec.ts`), reordenamiento en pestaña `Capas` y eliminación de capa conservando el resto.
- [x] 3.3 Generar la miniatura y añadir una línea de carrito. Verificar que conserva la composición al abandonar el editor y que un fallo de almacenamiento permite seguir editando. — Verificado con captura JPEG sin bordes ni guías (`stage.toDataURL`), guardado en `sessionStorage` y simulación de `QuotaExceededError` en `cartStorage.test.ts` + `frecuency.spec.ts`.

## 4. Compra simulada · requiere 2 y 3

- [x] 4.1 Construir carrito, estado vacío, edición de cantidades y eliminación. Comprobar el cálculo del total y la persistencia al recargar la pestaña. — Verificado con `CartView.tsx` en `/carrito`: miniatura tras `page.reload()`, cálculo exacto `$79.900` -> `$159.800` al subir a 2 unidades y estado vacío al eliminar la última línea.
- [x] 4.2 Construir checkout con resumen, entrega ficticia, validación y confirmación de demostración. Probar envío incompleto, envío válido y acceso con carrito vacío. — Verificado con `CheckoutView.tsx` en `/checkout`: errores en campos obligatorios conservando resumen, confirmación demo con vaciado de carrito y guarda de carrito vacío.

## 5. Aceptación · requiere 1 a 4

- [x] 5.1 Automatizar la comprobación del total al cambiar cantidades y del recorrido catálogo → editor → carrito → confirmación. Ejecutar las pruebas y la compilación de producción desde `Frontend/`. — Ejecutado desde `Frontend/`: `npx tsc --noEmit` (0 errores), `npm run test:unit` (5/5 pruebas Vitest), `npm run build` (5 rutas estáticas), `npm run test:e2e` (7/7 pruebas Playwright).
- [x] 5.2 Recorrer las cinco rutas a 1280, 834 y 390 px. Comparar las cuatro vistas de referencia, comprobar foco, entrada táctil, texto legible y ausencia de desbordamiento horizontal. Registrar tamaños y resultado. — Verificado en `1280x800` (4 cols catálogo, editor 3 cols), `834x1112` (3 cols catálogo, nav horizontal) y `390x844` (2 cols catálogo, herramientas bajo lienzo, interacción táctil y preservación de coordenadas lógicas al redimensionar 390 -> 834 -> 1280), sin desbordamiento horizontal. Capturas contrastadas contra `Assets/Home.png`, `catalogo.png`, `personalizacion.png` y `Pago.png`. Pendiente: comparación visual directa con los frames responsive de Figma V2 (enlace inaccesible en este entorno).
- [x] 5.3 Contrastar los resultados con cada [escenario](specs/prototipo-web/spec.md). Documentar instalación, arranque, build y pruebas reproducibles en el README. Registrar las diferencias visuales o pruebas pendientes antes de entregar. — Todos los escenarios de `specs/prototipo-web/spec.md` verificados mediante pruebas unitarias, E2E y responsive; `README.md` actualizado con comandos reales desde `Frontend/` y registro de comparación pendiente con Figma V2.
