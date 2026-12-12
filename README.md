# Frecuency · Estudio de camisetas (Prototipo V1)

Frecuency es un prototipo web en Astro y React Konva para diseñar una camiseta en el navegador y recorrer una compra ficticia de extremo a extremo. Permite elegir una base del catálogo o empezar desde cero, combinar textos e imágenes locales en un lienzo interactivo (ratón y táctil), revisar la miniatura real en el carrito y simular el formulario de entrega sin backend ni cobros reales.

## Estado actual

Prototipo V1 implementado en [Frontend](Frontend/) con las cinco rutas estáticas y verificado frente a los requisitos de [OpenSpec](OpenSpec/changes/prototipo-web-frecuency/specs/prototipo-web/spec.md) y el [checklist de tareas](OpenSpec/changes/prototipo-web-frecuency/tasks.md). Los archivos originales de [Assets](Assets/) y las carpetas históricas ([Backend](Backend/), [Mobile](Mobile/), [MVP](MVP/), [DocumentacionAdicional](DocumentacionAdicional/), [Wireframes](Wireframes/)) se conservan intactos como referencia.

## Rutas implementadas

| Ruta | Qué permite hacer al visitante |
| --- | --- |
| `/` | Portada Y2K con accesos por teclado a `/catalogo`, `/personalizador` («Crea tu diseño») y la guía `#como-funciona`. |
| `/catalogo` | Explorar las 7 camisetas de muestra, filtrar por búsqueda, categoría (`Camisetas`, `Oversize`, `Unisex`), estilo o color, ordenar precios o iniciar un diseño desde cero. |
| `/personalizador` | Isla React con Konva (`client:only="react"`): cambiar color y talla, añadir/editar texto, subir imágenes PNG/JPEG/WebP locales con validación, insertar gráficos, arrastrar, escalar, rotar, reordenar o eliminar capas y añadir al carrito con miniatura limpia. |
| `/carrito` | Revisar las miniaturas guardadas en `sessionStorage`, editar cantidades con recálculo inmediato del total, eliminar líneas y ver el estado vacío. |
| `/checkout` | Simular entrega con datos ficticios mantenidos en memoria, validar campos obligatorios, bloquear compra con carrito vacío y mostrar confirmación de demostración vaciando el carrito. |

## Instalación, arranque, compilación y pruebas

Todos los comandos se ejecutan desde `Frontend/`:

```powershell
cd Frontend
npm install
```

### Desarrollo y vista previa local

```powershell
# Servidor de desarrollo Astro
npm run dev

# Compilación estática de producción (genera Frontend/dist/)
npm run build

# Servidor de vista previa estática en http://127.0.0.1:4321
npm run preview
```

### Pruebas automatizadas

```powershell
# Verificación de tipos TypeScript
npx tsc --noEmit

# Pruebas unitarias (Vitest: cálculos de carrito, resolución de catálogo y validación de imágenes)
npm run test:unit

# Instalar navegador Chromium para Playwright (solo la primera vez)
npx playwright install chromium

# Pruebas E2E y responsive en escritorio (1280x800), tablet (834x1112) y smartphone (390x844)
npm run test:e2e
```

## Resumen de verificación ejecutada

- `npx tsc --noEmit`: 0 errores en `src/` y `tests/`.
- `npm run test:unit`: 2 archivos, 5 pruebas aprobadas (`cartStorage.test.ts` y `catalogAndValidation.test.ts`).
- `npm run build`: 5 páginas HTML estáticas compiladas en `Frontend/dist/`.
- `npm run test:e2e`: 7 pruebas Playwright aprobadas cubriendo recorrido completo (`Inicio -> Catálogo -> Personalizador -> Carrito -> Checkout -> Confirmación`), manejo de archivo incompatible, fallo simulado de `sessionStorage`, estado vacío y adaptación responsive + arrastre táctil sin desbordamiento horizontal en `1280x800`, `834x1112` y `390x844`.

## Referencias y pendientes

- Diseño visual contrastado contra las capturas locales en [Assets](Assets/) (`Home.png`, `catalogo.png`, `personalizacion.png`, `Pago.png` y `frecuencylog.jpeg`).
- **Pendiente de revisión manual:** comparación directa contra los frames responsive de [Figma V2](https://www.figma.com/design/ULz6M53St8dW0CU8TKP8jQ?node-id=19-2), dado que Figma no estuvo accesible desde este entorno.
