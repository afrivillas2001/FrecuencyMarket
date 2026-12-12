# Changuwa — Diseño del producto

**Estado:** Exploración visual y definición del primer prototipo (V1)  
**Fecha de actualización:** 31 de octubre de 2026  
**Alcance actual:** Tienda web de camisetas personalizadas

## 1. Visión del proyecto

Changuwa será una tienda web donde cada persona podrá **diseñar su propia camiseta** y realizar un pedido. La fabricación estará a cargo del equipo del proyecto, con capacidad productiva propia a través de un aliado.

El proyecto se desarrollará **de forma incremental, sin una fecha de cierre rígida**: primero validaremos un MVP sencillo y después añadiremos funciones según las necesidades reales, evitando complejidad y gastos prematuros.

## 2. Experiencia de usuario propuesta

Flujo general imaginado hasta ahora:

1. El visitante llega a la página principal de Changuwa.
2. Encuentra una llamada a la acción destacada: **«Crea tu camiseta»**.
3. Puede iniciar sesión con Google, Apple o Facebook (integraciones propuestas, sujetas a priorización en el MVP).
4. Accede a una experiencia de personalización para escoger una camiseta base y crear su diseño.
5. Revisa el resultado antes de continuar al proceso de pedido.

> El flujo detallado de compra, pago, inventario, envío y producción todavía no se ha definido.

## 3. Dirección visual elegida

Se tomó como referencia la última propuesta visual comentada en el proyecto. La dirección acordada es la de un **estudio creativo contemporáneo**, con una tienda que transmita identidad propia en lugar de verse como un catálogo genérico.

- **Paleta de trabajo:** negro profundo, crema/blanco cálido y naranja en los acentos y llamadas a la acción.
- **Tipografía:** títulos grandes, contundentes y de estilo editorial.
- **Composición:** secciones amplias, contrastes marcados, bloques gráficos y espacios bien diferenciados.
- **Producto protagonista:** camisetas personalizadas. No ampliar por ahora a gorras, pantalones, buzos u otros accesorios.
- **Tono de marca:** creativo, directo y orientado a la expresión personal.

Son decisiones de diseño iniciales, no una identidad visual definitiva.

## 4. Estructura del primer prototipo de la página principal

| Sección | Contenido previsto | Objetivo |
|---|---|---|
| Navegación | Logotipo Changuwa, Inicio, Personaliza tu camiseta, Cómo funciona, Nosotros y CTA | Facilitar el acceso a la personalización |
| Portada (*hero*) | «Diseña tu camiseta a tu manera», texto introductorio, botón principal e ilustración de camiseta | Comunicar la propuesta de valor en segundos |
| Escoge tu camiseta | Tarjetas de tipos de camiseta: clásica, oversize y heavyweight | Mostrar puntos de partida para diseñar |
| Cómo funciona | Tres pasos: elige, diseña y recibe | Explicar una experiencia simple |
| Manifiesto de marca | «La creatividad se lleva puesta» | Reforzar la identidad de Changuwa |
| Pie de página | Marca, navegación secundaria e información básica | Cerrar la experiencia |

**Importante:** las variantes «clásica», «oversize» y «heavyweight» son ejemplos visuales; deberán validarse contra los productos que realmente se puedan fabricar.

### Textos exploratorios

- **Titular principal:** «Diseña tu camiseta a tu manera».
- **Llamada a la acción:** «Crea tu camiseta».
- **Mensaje de marca:** «La creatividad se lleva puesta».
- **Frase secundaria:** «Camisetas que cuentan historias».

Estos textos son borradores, abiertos a cambios.

## 5. Estado del prototipo en Figma

Se propuso crear en Figma una **primera página de escritorio con capas editables**, basada en la dirección visual anterior. Sin embargo, la creación y el guardado correctos del archivo **no pudieron verificarse**; por lo tanto, **no se considera entregado ni aprobado un prototipo funcional en Figma**.

La estructura y los textos descritos en este documento constituyen por ahora la especificación inicial para producirlo.

## 6. Decisiones técnicas conversadas (contexto, no implementación)

El enfoque tecnológico inicial propuesto para el MVP es:

- **Frontend:** React y Vite.
- **Editor visual de camisetas:** Konva (por validar en un prototipo técnico).
- **Autenticación:** Firebase Authentication.
- **Datos:** Cloud Firestore.
- **Publicación:** Firebase Hosting.
- **Infraestructura:** comenzar, cuando sea posible, dentro de las cuotas gratuitas y evaluar costos antes de habilitar servicios facturables.
- **Evolución:** considerar SQL y otros servicios de nube cuando el crecimiento y los requisitos lo justifiquen, no de antemano.

La suscripción a Google AI Pro y eventuales beneficios o créditos de Google Cloud no se deben asumir como financiación automática de Firebase sin comprobar condiciones y facturación.

## 7. Qué hemos decidido y qué sigue abierto

### Acordado como dirección de trabajo

- Crear primero una experiencia enfocada en **camisetas personalizadas**.
- Priorizar una interfaz clara, creativa y centrada en «Crea tu camiseta».
- Diseñar y validar por etapas antes de desarrollar grandes funcionalidades.
- Evitar la sobreingeniería y ampliar Changuwa con base en necesidades reales.

### Pendiente de definir o validar

- Archivo editable y revisión visual del primer prototipo en Figma.
- Identidad definitiva: logotipo, fuentes, colores precisos y estilo fotográfico.
- Catálogo real de camisetas, tallas, colores y acabados.
- Interacciones del editor y límites de personalización.
- Experiencia móvil y adaptaciones responsivas.
- Flujo de carrito, pedidos, pagos, precios, producción y entregas.
- Métodos de acceso que estarán incluidos realmente en el primer MVP.
- Requisitos legales, políticas de privacidad y manejo de diseños subidos por clientes.

## 8. Próximo hito sugerido

**Diseñar y revisar la V1 de la portada de Changuwa en Figma.** Primero acordar la jerarquía visual y las secciones; después diseñar la vista móvil. Solo cuando esa base esté validada, pasar al flujo y la interfaz del personalizador de camisetas.

---

*Documento de trabajo. Resume decisiones y propuestas conversadas; no implica que las pantallas, integraciones ni funcionalidades ya estén implementadas.*
