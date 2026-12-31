# sivarseconds.com


Plan completo: SIVAR Seconds

Tienda web de ropa de segunda mano. Conserva la identidad de las capturas: logo, nombres de secciones, estructura de catálogo y textos en español.

Decisiones vigentes
Tema	Decisión
Paleta modo oscuro (predeterminado)	Oficial: #07131D fondo, #17191D superficies, #168BCB acento, #E5AD22 dorado, #FFFFFF texto, #AAB5BF texto secundario
Paleta modo claro	Grises de la captura: #E5E7EB fondo, #D1D5DB superficies, #9CA3AF bordes, #374151 texto, #1E73B8 acento, #D4A93A dorado
Badges de estado	"Disponible" en azul #168BCB y "Vendido" en gris #AAB5BF con imagen atenuada. Sin verde ni rojo, porque la paleta oficial no los incluye. Si quieres verde y rojo, se agregan como tokens de estado aparte.
Envío	Por valor de prenda y regla de 2 prendas (ver Fase 3 y Fase 9). Reemplaza el "$2.25 envío nacional" fijo.
Marcas en fotos	Las fotos de producto muestran marcas reales. Antes de publicar, usa fotos propias o confirma permisos.
Backend	Pendiente. Las fases marcadas [backend] solo aplican si el inventario, los pedidos y el pago son dinámicos.
Fase 0: Preparación

Paso 1. Crear el proyecto. Astro (genera HTML estático y envía poco JavaScript) con Tailwind.

npm create astro@latest sivar-seconds
cd sivar-seconds
npx astro add tailwind

Paso 2. Guardar assets. Logo en SVG (o PNG con fondo transparente) y fotos originales en public/img/.

Paso 3. Estructura.

src/
  components/  Header, Footer, ProductCard, EnvioInfo, Button, Badge, Skeleton,
               Toast, FilterGroup, ThemeToggle, ConsentBanner
  layouts/     BaseLayout.astro
  pages/       index, catalogo, colecciones, sobre-nosotros, producto/[slug],
               carrito, politica-de-privacidad, terminos-de-uso,
               propiedad-intelectual, backups-y-datos
  styles/      tokens.css
  lib/         shipping.ts, api.ts
  data/        productos.json
  hooks/       useDebouncedSearch
public/
  fonts/       archivos de fuente locales
  img/         imágenes optimizadas

Crea la estructura de carpetas y archivos vacíos con un comentario de propósito en cada uno, según el plan de SIVAR Seconds (Astro + Tailwind).

Fase 1: Tokens de diseño

Paso 4. Tokens de color en dos temas.

Token	Oscuro (predeterminado)	Claro
--color-bg	#07131D	#E5E7EB
--color-surface	#17191D	#D1D5DB
--color-border	#2D3748	#9CA3AF
--color-text	#FFFFFF	#374151
--color-text-muted	#AAB5BF	#4B5563
--color-accent	#168BCB	#1E73B8
--color-primary	#E5AD22	#D4A93A
--color-on-accent	#07131D	#FFFFFF
--color-on-primary	#07131D	#07131D

Contraste a revisar: blanco sobre #168BCB da unos 3.7:1, así que el texto normal sobre azul usa --color-on-accent. El texto #9CA3AF sobre #E5E7EB no cumple 4.5:1 y solo sirve para elementos decorativos.

Paso 5. Escala tipográfica y espaciado. Seis tamaños (12, 14, 16, 20, 32, 56 px) y base de 4 px.

Paso 6. Fuentes propias. Inter o Plus Jakarta Sans, alojada en public/fonts/, con pesos 400, 600 y 700 y font-display: swap. Sin Google Fonts.

Crea src/styles/tokens.css con las variables de color para :root (modo oscuro, paleta oficial) y :root[data-theme="light"] (modo claro, grises de la captura), más tipografía, espaciado (base 4px), radios, sombras y duraciones. Define @font-face local con font-display: swap. No uses valores hexadecimales fuera de este archivo.

Fase 2: Componentes base
Button: primario (dorado), secundario (borde), fantasma. Estados: default, hover, focus-visible, active, disabled, loading. En azul, texto --color-on-accent.
Badge: "Disponible" (azul), "Vendido" (gris), "Talla L" (neutro).
Skeleton: bloques con brillo que replican las dimensiones de la tarjeta real.
Toast: confirmaciones y errores.
ThemeToggle: icono de sol y luna en el header, aria-label y aria-pressed.
ProductCard: imagen con aspect-ratio, badges, nombre, precio, talla, EnvioInfo y botón de favorito.
EnvioInfo: muestra el envío de la prenda según shipping.ts (ver Fase 3).
FilterGroup: checkboxes de categoría, talla y estado.
Header: logo, navegación (Inicio, Catálogo, Colecciones, Nosotros), búsqueda, usuario, carrito con contador y ThemeToggle. Menú hamburguesa bajo 768 px.
Footer: enlaces legales y contacto.
ConsentBanner: ver Fase 7.

Implementa ProductCard en Astro con Tailwind usando tokens. Props: nombre, precio, imagen, estado ("disponible" | "vendido"), talla, slug. Incluye hover (elevación leve y zoom 1.03 en la imagen), focus-visible y atenuación si está vendido. alt descriptivo, favorito con aria-label y aria-pressed.

Fase 3: Envío por valor de prenda

Reemplaza el envío fijo. Se calcula con el subtotal y la cantidad de prendas.

Costo de la prenda	Envío
$0.00 a $6.99	$2.75
$7.00 a $11.99	$2.25
$12.00 a $17.99	$1.50
$18.00 o más	Incluido
2 o más prendas en el carrito	Incluido

Supuestos a confirmar. Los rangos del pedido tienen huecos entre $6.99 y $7, entre $11.99 y $12, y entre $17.99 y $18. Los traté como rangos continuos. La regla de 2 prendas aplica a cualquier carrito con dos o más artículos, sin importar su valor.

Dónde aparece:

Catálogo y ProductCard: "Envío $2.75", "Envío $2.25", "Envío $1.50" o "Envío incluido", según el precio de la prenda.
Detalle de producto: envío de esa prenda y aviso de que con una segunda prenda el envío queda incluido.
Carrito y checkout: desglose de subtotal, envío y total, calculado sobre el carrito completo.
Términos de uso: tabla de tarifas y regla de 2 prendas.
Servidor [backend]: el cálculo vive en el servidor para que el total no pueda manipularse.

Lógica:

Si hay 2 o más prendas, envío 0.
Si no, busca el rango según el subtotal.
Total = subtotal + envío.
Las pruebas cubren 6.99, 7.00, 11.99, 12.00, 17.99, 18.00 y carritos de 1 y 2 prendas.

Crea src/lib/shipping.ts con calcularEnvio({ subtotal, cantidadPrendas }) que devuelva el envío en dólares: 0 si cantidadPrendas >= 2; 2.75 si subtotal < 7; 2.25 si subtotal < 12; 1.50 si subtotal < 18; 0 en otro caso. Usa centavos enteros para evitar errores de punto flotante. Agrega pruebas para los límites indicados. Crea EnvioInfo que use esta función. No escribas valores de envío fuera de shipping.ts.

Fase 4: Páginas

Inicio. Hero con imagen de fondo, titular "Ropa de segunda mano" en blanco y "con estilo" en azul, subtítulo "Prendas originales, en excelente estado y a precios accesibles.", botones "Ver catálogo" (dorado) y "Ofertas" (borde). Franja de cuatro beneficios: envíos, prendas seleccionadas, moda sostenible y marcas reconocidas. Ondas azul y dorada en SVG. Todo se renderiza en build, con JavaScript solo para el menú móvil.

Catálogo. Sidebar de filtros (categoría, talla, estado), selector "Ordenar por", grilla de 4 columnas en escritorio, 2 en tablet y 1 en móvil. Filtros en la URL (?categoria=chaquetas&talla=M) para compartirlos.

Detalle de producto. Galería con miniaturas, selector de talla, "Agregar al carrito" (dorado), "Guardar en favoritos" (borde) y descripción en lista. Envío de la prenda según Fase 3.

Colecciones. Cinco tarjetas por tipo de prenda (Chaquetas, Sudaderas, Suéteres, Camisetas, Pantalones) y bloque "Nuevos ingresos".

Sobre nosotros. Descripción de la tienda y tres valores: moda sostenible, calidad y economía.

Carrito y checkout. Lista de prendas, desglose de subtotal, envío y total.

Crea src/pages/index.astro con header, hero, franja de beneficios y footer. Renderiza en build. Textos en español y colores solo desde tokens.

Fase 5: Animaciones y microinteracciones

Todas se desactivan con prefers-reduced-motion.

Reglas base: micro-interacciones de 150 a 200 ms con ease-out. Transiciones de entrada de 300 a 400 ms.

Técnica	Aplicación
Ease out < 200 ms	Hover de botones, cambio de badges
Anticipación	Al agregar al carrito, el botón se contrae 4 % antes de expandirse
Squash & stretch	El icono del carrito se aplasta al añadir una prenda
Follow through	El corazón rebota al marcar favorito
Stagger	Tarjetas de la grilla con 40 ms de diferencia
Arcos	Ondas del hero con trayectoria curva lenta
Hover	Elevación de tarjetas y subrayado animado en navegación
Fade & slide	Secciones al hacer scroll con IntersectionObserver (8 px de desplazamiento)
Shared element	La imagen de la tarjeta pasa a la galería del detalle (View Transitions de Astro)
Shake	Al intentar agregar una talla agotada, el botón vibra
Microinteracción	El contador del carrito pulsa al cambiar
Transición de tema	200 ms ease-out en background-color y color

Agrega animaciones a ProductCard y la grilla: fade + slide de 8 px, stagger de 40 ms, hover con elevación y zoom 1.03 en 180 ms ease-out. Activa View Transitions para el shared element. Envuelve todo en @media (prefers-reduced-motion: no-preference).

Fase 6: Modo claro y oscuro
Selector: ThemeToggle en el header.
Predeterminado: oscuro. Si el usuario no eligió, sigue prefers-color-scheme.
Persistencia: localStorage con la clave sivar-theme.
Sin parpadeo: un script inline en el <head> de BaseLayout.astro aplica data-theme antes de pintar.
Accesibilidad: el estado de los badges no depende solo del color (texto "Disponible" y "Vendido" siempre visibles).

Crea ThemeToggle.astro que alterne data-theme en <html> entre dark y light, con aria-label según el estado y aria-pressed. Guarda en localStorage con clave sivar-theme. En BaseLayout.astro agrega un script inline en <head> que aplique el tema guardado o el del sistema antes de pintar.

Fase 7: Estados de carga e interfaz

Skeletons. Ocho skeletons en el catálogo mientras cargan los datos, con las mismas dimensiones que la tarjeta real para evitar saltos (CLS).

Estados de cada lista o formulario: cargando, vacío ("No encontramos prendas con esos filtros"), error (con botón de reintentar) y éxito.

Estados de interacción: default, hover, focus-visible, active, disabled y loading en botones y enlaces.

Actualización optimista. Favorito y carrito cambian al instante. Si la petición falla, se revierte y se muestra un Toast.

Crea Skeleton y un store de catálogo con estados loading | empty | error | ready. En loading muestra 8 skeletons con las dimensiones de ProductCard. Para favorito, cambia el estado local primero, revierte si falla y muestra un Toast.

Fase 8: Rendimiento

Imágenes

Convertir a WebP y AVIF con sharp (anchos 480, 960 y 1440).
<picture> con AVIF, WebP y JPG de respaldo, y srcset.
loading="lazy" fuera de pantalla. La imagen del hero usa fetchpriority="high".
width y height en todas las imágenes.

JavaScript

Astro envía JavaScript solo donde hay client:*: filtros, favoritos, carrito y menú móvil.
División automática por página.
Eliminar dependencias sin uso con npx depcheck.
Renderizar todo en build (output: 'static'). Solo sería necesario SSR si el catálogo se filtra con datos en tiempo real.

Fuentes. Alojadas localmente, con preload y tres pesos.

Terceros. Analítica, chat o mapas se cargan con defer o después del evento load, y solo con consentimiento.

Caché y compresión

Estáticos con Cache-Control: public, max-age=31536000, immutable (nombres con hash).
Compresión Brotli y gzip en la CDN o el servidor.

CDN. Cloudflare Pages, Netlify o Vercel, que sirven estáticos desde CDN.

Listas largas. Virtualizar solo si una lista supera 100 elementos.

Configura astro.config.mjs con output: 'static'. Crea scripts/optimize-images.mjs que convierta public/img/ a WebP y AVIF con sharp. Actualiza ProductCard con <picture>, srcset, loading="lazy" y dimensiones. Precarga la fuente local. Agrega Lighthouse al final del build.

Fase 9: Backend y datos [backend]

Solo aplica si el inventario, los pedidos y los pagos son dinámicos.

Tarea	Implementación
Evitar llamadas duplicadas	Caché en cliente con TanStack Query o SWR
Debounce en búsqueda y autocompletado	300 ms con useDebouncedSearch
Timeouts a APIs externas	AbortSignal.timeout(3000) en cada fetch
Peticiones en paralelo	Promise.all para datos independientes
Consultas N+1	include/join o DataLoader
Solo columnas necesarias	select explícito, nunca SELECT *
Índices	categoria, talla, estado y created_at
Pool de conexiones	pg Pool o el pooler del proveedor
Caché con Redis	Catálogo y filtros frecuentes, TTL de 60 a 300 s
Colas de trabajo	BullMQ para correos, fotos y sincronización de inventario
Trazas lentas	OpenTelemetry en endpoints de más de 500 ms
Varias instancias	Balanceador con health checks (Nginx, Fly.io o Render)
Actualizar UI sin esperar	Actualización optimista (Fase 7)
Cálculo de envío	En servidor, usando shipping.ts

Crea src/lib/api.ts con fetchProductos({ categoria, talla, estado, signal }) que use AbortSignal.timeout(3000), reintente una vez en error de red y devuelva datos tipados. Agrega índices en la migración de productos para categoria, talla y estado.

Fase 10: Legal, privacidad y seguridad

Páginas obligatorias

Política de privacidad: datos recolectados (nombre, correo, dirección, historial de compras), finalidad, plazo de conservación, terceros que los reciben (envíos, pasarela de pago) y cómo ejercer derechos de acceso y eliminación.
Términos de uso: condiciones de compra, tabla de envíos y regla de 2 prendas, devoluciones, descripción del estado de las prendas y uso del sitio.
Propiedad intelectual: derechos sobre logo, textos y fotos, y aviso de que las marcas de terceros pertenecen a sus dueños.
Backups y datos: frecuencia de respaldos, ubicación, retención y procedimiento de recuperación.

Redacta estos textos con base en la normativa salvadoreña vigente (Ley de Protección al Consumidor y Ley de Protección de Datos Personales) y pide revisión a un abogado antes de publicar. Esto no es asesoría legal.

Consentimiento. Banner con tres opciones: aceptar todo, rechazar no esenciales y configurar. Analítica y marketing no se cargan sin consentimiento. La decisión se guarda en localStorage o en una cookie propia.

Seguridad básica

HTTPS obligatorio.
Cabeceras: Content-Security-Policy, X-Content-Type-Options: nosniff, Referrer-Policy: strict-origin-when-cross-origin y Strict-Transport-Security.
Secretos en variables de entorno.
Validación de formularios en servidor y protección anti-spam (honeypot o Turnstile).
npm audit antes de cada despliegue.
[backend] Rate limiting en login y formularios, y hash de contraseñas con bcrypt o argon2.

Crea las páginas legales con el layout base y títulos claros. Agrega ConsentBanner con tres opciones y guarda la preferencia. Configura cabeceras de seguridad en vercel.json o _headers, según el proveedor.

Fase 11: Accesibilidad y consistencia

Accesibilidad

Contraste mínimo 4.5:1 en texto. Revisar el gris sobre superficies.
Navegación completa con teclado y anillo de enfoque visible.
Un solo h1 por página y encabezados en orden lógico.
Texto alternativo en imágenes; decorativas con alt="".
Menú móvil con aria-expanded y cierre con Escape.
Herramientas: axe DevTools y Lighthouse.

Diseño responsive. Probar en 360, 768, 1024 y 1440 px. La grilla pasa de 1 a 2 a 4 columnas. El header colapsa bajo 768 px.

Jerarquía visual. Un solo botón principal por sección (dorado). Títulos grandes, descripciones en gris y precios en negrita.

Consistencia. Todos los colores vienen de tokens. Ninguna clase de color en crudo fuera de tokens.css.

Fase 12: Pruebas y despliegue

Checklist final

[ ] Lighthouse: Performance ≥ 90, Accesibilidad ≥ 95, SEO ≥ 90
[ ] Imágenes AVIF/WebP con lazy loading
[ ] Fuentes locales, tres pesos
[ ] Animaciones respetan prefers-reduced-motion
[ ] Modo claro y oscuro funcionan sin parpadeo
[ ] Envío por valor probado en todos los límites
[ ] Páginas legales publicadas y enlazadas en el footer
[ ] Banner de cookies funcional
[ ] Cabeceras de seguridad activas
[ ] Respaldos automáticos configurados y probados
[ ] Probado en Chrome, Safari y móvil real

Entornos. staging y production. Cada push a main despliega a staging. Producción es manual.

Genera un workflow de GitHub Actions que instale dependencias, ejecute npm run build, corra npx lighthouse sobre la build, falle si Performance < 90 y despliegue a Cloudflare Pages o Netlify desde main.

Orden de trabajo
Fases 0 y 1: estructura y tokens.
Fase 2: componentes.
Fase 3: envío por valor (shipping.ts con pruebas).
Fase 4: páginas.
Fase 6: modo claro y oscuro.
Fase 7: estados de carga e interfaz.
Fase 5: animaciones.
Fase 8: rendimiento.
Fases 10 y 11: legal, seguridad y accesibilidad.
Fase 9: solo si necesitas backend.
Fase 12: pruebas y despliegue.
