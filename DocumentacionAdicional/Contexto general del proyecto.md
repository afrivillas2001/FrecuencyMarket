# Contexto general del proyecto

**Proyecto:** Changuwa  
**Tipo:** Plataforma web de personalización y venta de ropa bajo demanda (*print on demand*)  
**Estado:** Idea inicial y exploración del MVP  
**Fecha de elaboración:** 31 de octubre de 2026  
**Naturaleza del documento:** Contexto orientador; no constituye una especificación técnica definitiva.

## 1. Origen de la idea

Changuwa surge de la intención de crear una plataforma web para un amigo que fabrica productos personalizados con sus propias máquinas. La idea es que los clientes puedan diseñar prendas directamente desde el navegador, pagar por ellas y recibirlas a domicilio.

El proyecto combinará una **tienda online** con un **editor visual de personalización**, conectando la experiencia del cliente con la producción del taller. El fabricante no dependerá de un proveedor externo de impresión para elaborar los pedidos: gestionará su propia producción.

La técnica o las técnicas de estampado utilizadas por el fabricante aún están por confirmar. Por ello, no se asumirán requisitos específicos de DTF, sublimación, vinilo, serigrafía o DTG antes de conocer las condiciones reales del taller.

## 2. Visión del producto

Crear una plataforma donde una persona pueda:

1. Entrar a la página web e iniciar sesión.
2. Acceder a una página principal con un botón destacado **«Crea tu diseño»**.
3. Abrir un editor visual similar a un lienzo (*canvas*) con una camiseta blanca por defecto.
4. Personalizar la camiseta con textos, tipografías, tamaños, colores, fotografías, imágenes, dibujos y otros elementos gráficos.
5. Visualizar cómo se verá el producto, revisar las opciones de compra y enviar su diseño.
6. Indicar su talla, cantidad, dirección y demás datos necesarios para la entrega.
7. Pagar el pedido mediante una pasarela de pago.
8. Recibir el producto fabricado por el amigo responsable del taller, mediante entrega a domicilio.

La experiencia debe ser sencilla tanto en computador como en dispositivos móviles. La ambición del editor es permitir gran libertad creativa, aunque sus funciones se incorporarán gradualmente.

## 3. Actores principales

### Cliente

- Se registra o inicia sesión.
- Explora la tienda y crea su diseño.
- Selecciona las características de la prenda.
- Realiza el pago e indica la dirección de envío.
- Consulta el estado de su pedido.

### Fabricante / administrador

- Revisa los pedidos y los diseños recibidos.
- Verifica que los archivos sean aptos para la técnica de impresión utilizada.
- Prepara el diseño para producción cuando corresponda.
- Fabrica las prendas con sus propias máquinas.
- Administra los estados de fabricación y entrega.

### Responsable del desarrollo

- Diseña y desarrolla la plataforma de forma incremental.
- Documenta requisitos, decisiones y cambios.
- Implementa pruebas y mejoras conforme se validen necesidades reales.

## 4. Recorrido general del usuario

```text
Visita a Changuwa
        ↓
Registro / inicio de sesión
        ↓
Página principal
        ↓
Botón «Crea tu diseño»
        ↓
Editor visual de camiseta
        ↓
Personalización y vista previa
        ↓
Guardar y enviar diseño
        ↓
Selección de talla, cantidad y entrega
        ↓
Resumen y pago
        ↓
Confirmación del pago
        ↓
Revisión técnica del fabricante
        ↓
Fabricación de la prenda
        ↓
Despacho a domicilio
        ↓
Entrega al cliente
```

**Nota:** El flujo representa la experiencia deseada. La revisión técnica y las políticas de modificación, cancelación, cobro y reembolso deberán definirse antes de iniciar ventas reales. La producción no debe comenzar sin la debida confirmación del pago.

## 5. Funcionalidades consideradas

### 5.1. Autenticación

La visión incluye la posibilidad de iniciar sesión con **Google, Apple o Facebook**. Para reducir complejidad en las primeras versiones, se priorizará Google y se evaluará correo electrónico; los demás proveedores se incorporarán cuando se necesiten.

### 5.2. Página principal

- Presentación de la marca y su propuesta de valor.
- Acceso destacado mediante el botón **«Crea tu diseño»**.
- Información sobre el proceso de compra y personalización.
- Espacio para productos y ejemplos de diseños, conforme crezca el catálogo.

### 5.3. Editor visual

- Camiseta blanca inicial como lienzo de trabajo.
- Inserción y edición de textos.
- Selección de tipografías, tamaños y colores.
- Carga de fotografías e imágenes.
- Movimiento, escalado y rotación de elementos.
- Vista previa del diseño.
- Posible edición de frente y espalda.
- Incorporación progresiva de formas, dibujos y otras herramientas.

La personalización amplia es parte de la **visión**, no implica que todas las herramientas deban existir en el primer prototipo.

### 5.4. Compra y entrega

- Selección de variantes disponibles, como talla, color y cantidad.
- Registro de la dirección y los datos de contacto.
- Resumen de la compra y costos aplicables.
- Pago online, cuando se implemente la integración correspondiente.
- Información sobre el progreso del pedido.

### 5.5. Panel del fabricante

- Consulta de solicitudes y pedidos.
- Acceso a vistas previas y archivos de diseño.
- Validación de la viabilidad técnica de la impresión.
- Actualización de estados: pendiente de revisión, pagado, en producción, enviado y entregado, con posibles estados intermedios.
- Gestión básica de productos y pedidos.

## 6. Archivos de diseño y preparación para fabricación

Se separará la **experiencia visual del editor** de la **preparación técnica del archivo para impresión**. El sistema deberá poder conservar, según lo requiera cada fase:

- Imágenes originales cargadas por el cliente.
- Representación editable de elementos y posiciones (por ejemplo, JSON).
- Imagen de vista previa para el cliente y el fabricante.
- Información de la prenda, variantes y área del diseño.

Al principio, la preparación final de impresión puede requerir revisión e intervención manual del fabricante. No se automatizará la exportación a formatos específicos de maquinaria sin conocer previamente la técnica y sus requisitos.

## 7. Modelo de negocio inicial

El modelo principal será la **venta de prendas personalizadas por encargo, fabricadas directamente por el amigo responsable del taller**.

El valor ofrecido consiste en permitir al cliente participar en el diseño del producto, visualizarlo antes de comprar y recibirlo en su domicilio.

Líneas posibles de evolución:

- Personalización individual de camisetas.
- Catálogo de productos con diseños prediseñados.
- Nuevas prendas y accesorios compatibles con la capacidad del taller.
- Pedidos de volumen para empresas, eventos y grupos.

Los costos reales de prendas, impresión, mano de obra, embalaje, comisiones, envío y los márgenes comerciales están pendientes de validar. También deberá acordarse cómo se distribuirán las responsabilidades y los costos de desarrollo, operación y mantenimiento de la plataforma.

## 8. Estrategia tecnológica inicial

La decisión es **comenzar con una arquitectura liviana, aprovechando Firebase y los recursos gratuitos disponibles**, en lugar de desplegar desde el primer día una infraestructura compleja.

| Área | Tecnología inicial prevista | Observación |
| --- | --- | --- |
| Frontend | React + Vite | Aplicación web de la tienda y el editor. |
| Editor | React Konva / Canvas | Herramientas de personalización visual. |
| Autenticación | Firebase Authentication | Prioridad para Google y posibles métodos adicionales. |
| Base de datos | Cloud Firestore | Usuarios, diseños, catálogo y pedidos cuando estos módulos existan. |
| Hosting | Firebase Hosting | Publicación de la aplicación web. |
| Archivos | Almacenamiento local en prototipo; Cloud Storage cuando sea necesario | Verificar requisitos de facturación antes de habilitarlo. |
| Lógica de servidor | Incorporación posterior de funciones o backend | Necesaria para operaciones sensibles, especialmente pagos y validaciones. |
| Pagos | Pasarela de pago por seleccionar | Evaluar alternativas disponibles en Colombia. |
| Base de datos futura | SQL / PostgreSQL, si se justifica | No se plantea migración automática ni obligatoria. |

La interfaz y las reglas del negocio deberían mantenerse razonablemente separadas del acceso directo a los datos, facilitando cambios de tecnología cuando haya una necesidad concreta. Se evitará introducir abstracciones innecesarias desde el inicio.

## 9. Uso de Google AI Pro y control de costos

Se aprovechará la suscripción existente de **Google AI Pro** y cualquier beneficio elegible de créditos de Google Cloud, **solo cuando sea necesario**.

Principios económicos:

1. Empezar con los servicios y cuotas gratuitas disponibles.
2. No activar servicios de pago solo por tener créditos disponibles.
3. Confirmar los beneficios reales de la cuenta antes de contar con ellos como presupuesto.
4. Revisar los efectos de activar la facturación y el plan Blaze en Firebase.
5. Vigilar consumo, cuotas y costos si se habilitan servicios facturables.
6. Ampliar recursos solamente cuando las pruebas o la operación real lo requieran.

**Importante:** la suscripción de Google AI Pro no significa que todos los servicios de Google Cloud o Firebase sean ilimitados o gratuitos. Los créditos, sus condiciones y la facturación deberán verificarse al momento de utilizarlos.

## 10. Primer objetivo: prototipo y MVP incremental

Se distinguirán dos momentos:

### Prototipo inicial — Changuwa 0.1

Probar la experiencia principal sin integrar todavía todas las operaciones comerciales:

- Página principal con acceso a «Crea tu diseño».
- Editor funcional con camiseta blanca por defecto.
- Personalización básica de texto e imágenes.
- Movimiento y ajuste de elementos.
- Vista previa del resultado.
- Pruebas iniciales en computador y móvil.

### MVP comercial — alcance por validar

Ampliar la aplicación hasta completar una compra real:

- Registro e inicio de sesión.
- Guardado persistente del diseño.
- Catálogo y variantes de prendas.
- Dirección y datos de entrega.
- Pago verificable desde el servidor.
- Registro y gestión de pedidos.
- Panel básico del fabricante.
- Revisión técnica, producción y actualización de estados.

No es obligatorio implementar toda la visión del editor para comenzar a validar el flujo comercial.

## 11. Filosofía de desarrollo

Changuwa es un **proyecto de largo plazo y evolución continua**, sin fecha de finalización cerrada. Su arquitectura y funcionalidades podrán cambiar sobre la marcha, en función del aprendizaje, los clientes y las necesidades del taller.

Principios acordados:

- **Desarrollo incremental:** construir, probar, validar y mejorar por etapas.
- **MVP primero:** resolver un problema real antes de incorporar funciones avanzadas.
- **Evitar la sobreingeniería:** no añadir complejidad por problemas hipotéticos.
- **Costo inicial mínimo:** utilizar cuotas gratuitas y recursos existentes.
- **Escalamiento justificado:** considerar SQL, más servicios y automatización únicamente cuando aporten valor.
- **Flexibilidad técnica:** ninguna tecnología se considera definitiva por principio.
- **Documentación y pruebas:** mantener claridad sobre decisiones, tareas y resultados.

El trabajo de desarrollo podrá apoyarse en **OpenSpec, Git y herramientas de programación asistida por IA**, con documentación gradual como `IDEA.md`, `README.md`, `AGENTS.md`, `TASKS.md` y archivos de pruebas, según resulte útil en cada etapa.

## 12. Temas pendientes por investigar y decidir

- Técnica, maquinaria y proceso de impresión utilizados en el taller.
- Productos que el fabricante puede ofrecer inicialmente.
- Dimensiones reales de las áreas de impresión y requisitos de archivo.
- Costos, precios, disponibilidad y capacidad de producción.
- Condiciones de aprobación técnica de los diseños.
- Pasarela de pagos y políticas de compra.
- Cobertura, tarifas, operador y tiempos de entrega a domicilio.
- Tratamiento de datos personales, derechos sobre imágenes y propiedad intelectual de diseños de clientes.
- Responsabilidades comerciales, financieras y de soporte entre los participantes del proyecto.
- Alcance de cada versión tras probar los primeros prototipos.

## 13. Resumen ejecutivo de la primera idea

**Changuwa será una plataforma web de personalización de ropa bajo demanda con fabricación propia.** El cliente podrá iniciar sesión, entrar a un editor visual desde el botón «Crea tu diseño», personalizar inicialmente una camiseta blanca, enviar su diseño, pagar online y recibir la prenda en su domicilio. El fabricante administrará los pedidos y producirá las prendas con sus máquinas.

El desarrollo empezará con React, Vite, Konva y servicios gratuitos de Firebase, especialmente Authentication, Firestore y Hosting. Los recursos de Google Cloud asociados a Google AI Pro solo se emplearán si son necesarios y sus condiciones resultan convenientes. La arquitectura podrá evolucionar, incluso hacia SQL/PostgreSQL, cuando existan razones reales para hacerlo.

**Este documento recoge el contexto y las decisiones iniciales; no congela el alcance ni pretende definir la versión final del producto.**
