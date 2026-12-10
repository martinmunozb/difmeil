# Auditoría SEO técnico y descubrimiento de Difmeil

Fecha: 19 de noviembre de 2026. Al cerrar la auditoría inicial, la implementación
estaba preparada localmente, sin commit, push ni despliegue. La preparación
posterior de publicación se documenta al final de este informe.

## Alcance y fuentes del producto

La web pública es este repositorio estático, `difmeil-web`, publicado con GitHub
Pages desde `main`, raíz `/`. La extensión está en el repositorio hermano
`difmeil`. Se revisaron primero este README y sus instrucciones de generación,
así como `../difmeil/README.md`, `PRODUCT.md`, `ARCHITECTURE.md`,
`WEBSTORE_LISTING.md` y la documentación de instalación/publicación.

Se auditaron las diez URLs del sitemap: portadas y políticas de privacidad en
español, inglés, francés, alemán y portugués. También se inspeccionaron las
exclusiones de instalación, partners, referidos y QR. No se accedió a cuentas
Gmail, sesiones privadas, paneles autenticados ni datos de clientes.

## Diagnóstico inicial

| Elemento | Situación encontrada | Decisión |
| --- | --- | --- |
| Cinco portadas | HTML estático con producto, funciones, instalación, precios y FAQ; título, descripción y un H1 por página | Conservar la estructura, títulos y descripciones existentes |
| Cinco políticas | HTML estático, título y H1; faltaba metadescripción | Añadir resumen localizado, sin alterar el texto legal |
| Canonical | HTTPS, dominio sin www y barra final; cada página se referencia a sí misma | Conservar |
| Hreflang | Dos grupos separados y recíprocos de cinco idiomas; x-default inglés en ambos | Conservar; no duplicar las declaraciones en el sitemap |
| Robots y sitemap | Existentes tanto localmente como publicados; diez URLs canónicas, sin rutas auxiliares | Conservar, sin cambios de política |
| JSON-LD | SoftwareApplication existente; ofertas de planes y navegadores tratados como sistema operativo | Retirar ofertas; usar requisitos de software e información contrastable |
| FAQ | Cinco preguntas estáticas con details/summary; compatibilidad con Edge, Brave y Opera sin pruebas documentadas específicas | Sustituir esa afirmación por instalación y añadir público objetivo |
| Accesibilidad | Los nombres de idioma no tenían lang propio; Nu detectó dos errores ARIA por portada | Añadir lang y corregir semántica sin cambiar el aspecto ni los controles |
| Responsive | URLs técnicas de permisos en las políticas desbordaban a 320 px | Permitir el salto de línea de code, conservando texto y estilos |
| llms.txt | No existía localmente; producción respondía 404 | Añadir resumen experimental breve con enlaces canónicos |
| HTTP | La portada responde 200 por HTTP sin redirección a HTTPS | Acción manual en GitHub Pages |

Los precios visibles existentes coinciden con la documentación del producto y
no se han modificado. No se añadieron compatibilidades, valoraciones,
testimonios, funciones futuras, ofertas estructuradas ni datos personales.

## Implementación y archivos modificados

| Archivos | Cambio |
| --- | --- |
| `scripts/build-homepages.mjs` | Fuente de las cinco portadas: público objetivo explícito, FAQ de instalación y público, lang en selector y JSON-LD corregido; quitar aria-expanded del invocador popover nativo |
| `index.html`, `en/index.html`, `fr/index.html`, `de/index.html`, `pt/index.html` | Regenerados desde esa fuente; no editados manualmente |
| `scripts/plan-comparison.mjs` | role=group permite nombrar la agrupación con aria-labelledby |
| `assets/site.js` | Dejar el estado expandido al popover nativo; mantener ARIA explícito en el fallback, con los mismos clics, Escape y cierre al navegar |
| `privacidad/index.html`, `en/privacy/index.html`, `fr/confidentialite/index.html`, `de/datenschutz/index.html`, `pt/privacidade/index.html` | Metadescripción localizada, lang/hreflang en enlaces de idioma y ajuste de línea de code |
| `llms.txt` | Resumen público experimental, funciones verificadas y enlaces a diez páginas y tienda; sin precios ni datos identificativos del responsable |
| `tests/seo.test.mjs` | Metadatos, indexabilidad, grupos hreflang, enlaces/fragmentos/recursos, JSON-LD, FAQ, semántica, llms.txt y exclusiones |
| `tests/menu.test.mjs` | Regresión del menú nativo y fallback |
| `README.md`, `SEO_AUDIT.md` | Mantenimiento, diagnóstico, resultados y publicación |

Ya había cambios locales antes de empezar: README y política española
modificados; `robots.txt`, `sitemap.xml`, pruebas de sitemap, instalación y sus
recursos/pruebas sin seguimiento. Se conservaron. Este informe distingue esos
archivos existentes de los nuevos cambios de SEO; no atribuye su creación a
esta auditoría. No usar `git add .` sin revisar esa mezcla de trabajos.

## Rastreo y datos estructurados

`User-agent: *` con `Disallow:` vacío permite Googlebot, Bingbot y OAI-SearchBot.
Se verificó con un parser de robots para las diez URLs publicadas. No había una
política específica de GPTBot y no se añadió ni cambió ninguna. Búsqueda y
entrenamiento son controles independientes, según la
[documentación de crawlers de OpenAI](https://developers.openai.com/api/docs/bots).

Las rutas `/partners/`, `/creador-qr/`, `/instalar/` y los cinco `/r/` conservan
sus valores noindex y no están en el sitemap. No se bloquean en robots para que
los buscadores puedan leer noindex. Robots y noindex no sustituyen el control
de acceso del producto.

El JSON-LD conserva SoftwareApplication y utiliza nombre, identificador estable,
categoría, descripción localizada, URL canónica, installUrl de Chrome Web
Store, idioma, requisito Google Chrome, imagen y funciones visibles. Chrome es
un requisito de software, no un sistema operativo. Se contrastaron propiedades
y tipos con [Schema.org](https://schema.org/SoftwareApplication).

No contiene offers, AggregateRating ni reviews. Esto describe el producto sin
pretender cumplir la elegibilidad del resultado enriquecido de aplicaciones de
Google, que exige propiedades adicionales. No se inventan para pasar ese test.
Referencia: [requisitos de Google para aplicaciones](https://developers.google.com/search/docs/appearance/structured-data/software-app).
No se añadió FAQPage ni se prometen resultados enriquecidos de FAQ.

Hreflang sigue en el head HTML, con autorreferencia y reciprocidad, sin mezclar
portadas con políticas. x-default sigue apuntando a `/en/` o `/en/privacy/`
según el grupo. No hay motivos para cambiarlo al español. Referencia:
[versiones localizadas de Google](https://developers.google.com/search/docs/specialty/international/localized-versions).

`llms.txt` es complementario y experimental, siguiendo la
[propuesta de llms.txt](https://llmstxt.org/). No es un requisito oficial de
indexación ni garantiza descubrimiento o citas. Los hechos esenciales siguen
en HTML visible para todos y se deben mantener sincronizados con este resumen.

## Pruebas locales realizadas

- Generación: `node scripts/build-homepages.mjs`, cinco portadas generadas.
- Suite completa: `node --test tests/*.test.mjs`, **79 pruebas, 79 correctas**.
  Las pruebas nuevas detectaron los defectos antes de corregirlos.
- Sitemap: análisis XML real con PowerShell `[xml]`, diez entradas; suite que
  compara el inventario indexable con el sitemap y detecta duplicados.
- HTML: Nu Validator **26.11.19 (7d4eff9)** sobre las diez páginas; inicialmente
  diez errores ARIA, después **cero errores**. Se usó `--errors-only`; no se
  presenta este resultado como ausencia de avisos o certificación WCAG.
- JSON-LD: JSON.parse de los cinco bloques y comprobación de tipos, campos,
  URLs, idioma, ausencia de ofertas/ratings y funciones frente al texto visible.
  Propiedades contrastadas con Schema.org; no se ejecutó su validador remoto
  ni el Rich Results Test de Google.
- Navegador: Playwright con Chromium **153.0.8010.12**, servido localmente por
  HTTP. Diez páginas × cuatro anchos (320, 390, 768, 1440 px) × JavaScript
  activado/desactivado = **80 comprobaciones sin desbordamiento horizontal**.
- FAQ operables con Enter y menú nativo con Enter/Escape a 390 y 768 px,
  con y sin JavaScript; fallback probado en la suite de Node. Producto, pasos
  e instalación ya están en la respuesta HTML, no dependen de hidratación.
- Revisión de capturas de escritorio y móvil; comprobación de carga de imágenes.
- axe-core **4.14.1**, reglas WCAG A/AA 2.0/2.1/2.2 en las diez páginas a
  1440 px: ninguna infracción detectada en las portadas; una infracción de
  contraste en cada política, detallada abajo. Hay comprobaciones incompletas
  de contraste en las portadas por fondos con degradados/solapamientos.
- Revisión independiente de los cambios y `git diff --check`.

La web es estática y no tiene package.json ni build de framework. El comando
de generación anterior es su build. No se compiló ni modificó la extensión.

Para repetir HTML con Nu instalado fuera del repositorio:

```powershell
java -jar "$env:TEMP/difmeil-vnu.jar" --errors-only --format json index.html en/index.html fr/index.html de/index.html pt/index.html privacidad/index.html en/privacy/index.html fr/confidentialite/index.html de/datenschutz/index.html pt/privacidade/index.html
```

## Comprobaciones reales de producción

Se hicieron peticiones HTTP de solo lectura; no son una verificación del
despliegue de los nuevos cambios locales.

| Recurso publicado | Resultado observado |
| --- | --- |
| Las diez URLs de sitemap | HTTP 200, HTML; idioma, H1, canonical y seis alternates correctos; sin X-Robots-Tag restrictivo |
| Las cinco políticas | Sin metadescripción todavía, como se detectó en el diagnóstico |
| `/robots.txt` | HTTP 200, text/plain, permite rastreo y referencia al sitemap |
| `/sitemap.xml` | HTTP 200, application/xml, diez URLs |
| Ficha oficial de Chrome Web Store | HTTP 200, título Difmeil - Chrome Web Store y canonical al mismo identificador |
| `/partners/`, `/r/`, `/creador-qr/`, `/instalar/` | HTTP 200, conservan noindex |
| `/llms.txt` | HTTP 404; nuevo archivo pendiente de publicar |
| `http://difmeil.com/` | HTTP 200 sin redirección, confirmado con GET y curl HEAD |
| `https://www.difmeil.com/` | HTTP 301 a `https://difmeil.com/` |
| `/en` | Redirección a `/en/`, respuesta final 200 |
| `/en/index.html` | HTTP 200, canonical a `/en/`; variante normalizada por señal canonical |

Enlace oficial contrastado:
[Difmeil en Chrome Web Store](https://chromewebstore.google.com/detail/difmeil/eojoffejiddgjbjgkkgkfhccgofjejad).
La validación de enlaces locales incluye las diez páginas, sus fragmentos,
imágenes y recursos, así como el destino oficial de los enlaces a la tienda.
No se probó una instalación real, OAuth con Gmail ni cada enlace externo legal.

## Pendientes y acciones manuales

1. **Publicar los cambios revisados en main y esperar GitHub Pages.** El sitio
   sirve archivos desde la raíz; no copiar a dist ni ejecutar Node en producción.
   Revisar primero los cambios previos de Ads/privacidad para no publicarlos
   accidentalmente. Los robots y sitemap ya están publicados pero aparecen sin
   seguimiento local: confirmar su incorporación/versionado con su trabajo original.
2. **Activar o comprobar Enforce HTTPS en Settings → Pages.** HTTP 200 sin
   redirección sigue permitiendo una variante adicional. Canonical HTTPS ya
   existe; una etiqueta HTML no puede sustituir la redirección del servidor.
3. **Revisar el contraste del enlace de soporte del bloque responsable en las
   cinco políticas.** axe mide 3,73:1 (`#1a73e8` sobre `#e8eaed`), inferior a
   4,5:1 para texto normal. No se cambiaron los colores por la restricción de
   conservar el diseño. Las portadas necesitan además revisión manual de los
   contrastes que axe dejó incompletos. No se afirma conformidad WCAG completa.
4. Tras desplegar, repetir las diez URLs y comprobar que `/llms.txt` responde
   200, metadescripciones y JSON-LD nuevos están en el HTML y no se han alterado
   noindex, robots ni sitemap. Confirmar HTTP → HTTPS tras cambiar Pages.
5. En Google Search Console y Bing Webmaster Tools, con las propiedades
   verificadas, enviar o revisar `https://difmeil.com/sitemap.xml` e inspeccionar
   las portadas principales. No se accedió a estas herramientas ni se solicitó
   indexación desde esta sesión.
6. Usar Schema.org Validator para el vocabulario y Rich Results Test para
   conocer la elegibilidad real. La ausencia intencional de ofertas/valoraciones
   puede impedir el resultado enriquecido de software; no es un motivo para
   inventarlas. Comprobar lector de pantalla y otros motores/navegadores si se
   necesita una auditoría de accesibilidad exhaustiva.

No se midieron Core Web Vitals de campo, indexación real, logs de bots, visitas
desde las IP oficiales de crawlers ni presencia o citas en asistentes. No se
garantiza posicionamiento, inclusión en índices ni visibilidad en IA.

## Preparación posterior del commit exclusivo de SEO

Se comprobó el estado real de Git y GitHub Pages antes de preparar el commit.
El remoto es `https://github.com/martinmunozb/difmeil.git`. La copia original
estaba en `main`, dos commits por detrás de `origin/main`; sus archivos se
conservaron íntegros, incluidos los cambios previos sin seguimiento local.

La base remota es `074bd6a5f1cd5de6ac5030f6542411aa03d41fc5`: ya incluye la
instalación con atribución consentida y la publicación de robots/sitemap. Pages
confirma ese mismo commit desplegado correctamente, desde `main`, raíz `/`,
con dominio `difmeil.com`, build legacy y `https_enforced: false`.

La preparación se hizo en un worktree separado, rama
`seo/technical-discovery-20261119`, basado en ese commit remoto. El parche de
README solo añade su sección SEO; el de la política española solo añade
metadescripción, idiomas de enlaces y ajuste de líneas de code. No se incluyen
modificaciones de texto legal sobre anuncios ni cambios de seguimiento.

La diferencia publicable contiene los 18 archivos del inventario anterior. Se
confirmó que los recursos/pruebas de Ads, `/instalar/`, robots y sitemap son
idénticos a la base remota. Se guardó además una referencia de hashes de las
12 rutas públicas de instalación, recursos Ads, referidos, QR, partners,
robots y sitemap para comprobar su conservación después del despliegue.

Se repitieron en el worktree las 79 pruebas (incluidas las cinco de Ads), el
build reproducible, el análisis XML y Nu Validator sin errores en las diez
páginas. También se repitieron las 80 comprobaciones de tamaño con y sin
JavaScript, con los mismos pendientes de contraste ya documentados.

El commit se prepara solo localmente. **El push a main y el despliegue automático
de Pages quedan pendientes de aprobación explícita del usuario.** Antes de
publicar, comprobar que el remoto siga en la base revisada; si avanzó, revisar
la nueva diferencia antes de integrar. No cambiar la configuración HTTPS ni
otras funcionalidades como parte de esta publicación.

## Revisión de captación orgánica del 29 de noviembre de 2026

Se amplían las guías de notificaciones en español, inglés, francés, alemán y
portugués con instrucciones por dispositivo para conservar o silenciar avisos
por cuenta y diagnosticar duplicados. En móvil, la respuesta rápida aparece
antes de la captura. Los saltos de sección funcionan con teclado y sin
JavaScript.

La portada inglesa describe la bandeja unificada de Difmeil para Chrome. Las
guías de gestión inglesa y alemana explican las opciones de configuración y
enlazan desde la rutina a las guías de notificaciones. Se conserva el inventario
de 22 URLs y sus grupos canonical y hreflang. Los enlaces de instalación llevan
a la ficha oficial de la extensión.

La validación previa a la publicación incluye los dos generadores estáticos,
117 pruebas de Node, Nu Validator en las 22 páginas y comprobaciones de
navegación, teclado y diseño adaptable en Chromium. Para comprobar la versión
publicada, consulta las instrucciones de [publicación en README.md](README.md#publicación).

## Guía inglesa de notificaciones y medición de instalaciones — 1 de diciembre de 2026

Cambios implementados el 1 de diciembre de 2026. El despliegue y el punto de
partida de la medición se registran al final de esta sección.

### Línea base de Google Search Console

Datos facilitados para el periodo del 1 al 28 de noviembre de 2026.

| Alcance | Impresiones | Clics | CTR | Posición media |
| --- | ---: | ---: | ---: | ---: |
| Difmeil | 789 | 1 | 0,13 % | 7,38 |
| `/en/guides/notifications-multiple-gmail-accounts/` | 602 | 0 | 0,00 % | 6,92 |

La guía concentró el 76,3 % de las impresiones. El corte incluye el cambio de
metadatos del 27 de noviembre (`b929458`) por fecha de commit, con fecha de
recrawl desconocida. La revisión de contenido del 29 (`5747c51`) queda fuera del
periodo. El agregado no permite atribuir el CTR a un título concreto. Faltan
consultas, dispositivos, países y el aspecto del resultado que vio cada usuario.
Las visitas a la ficha y las instalaciones atribuibles a la guía en el periodo
base son desconocidas.

### Intención y cambios

El título publicado «Gmail Notifications for Multiple Accounts: Setup & Mute»
cubre configuración y silenciamiento. El H1 ya encabeza la guía como tutorial
(«How to Get Gmail Notifications for Multiple Accounts»). La descripción
publicada cubre dispositivos, silenciamiento y duplicados. El contenido ya
resuelve habilitar avisos por cuenta, conservar solo una, evitar alertas
duplicadas y configurar Difmeil. Se preservan las instrucciones y sus anclas.

Se adopta «How to Get Gmail Notifications from Multiple Accounts» como título
y H1 ingleses. La formulación expresa la tarea principal y «from» identifica
las cuentas como origen de los avisos. La nueva descripción conserva el
alcance por dispositivo y el silenciamiento, y anticipa el caso en que Difmeil
aporta valor en Chrome. Es una hipótesis editorial, sin evidencia de superioridad
del CTR. Google puede generar títulos y resúmenes distintos según la búsqueda.
[Títulos](https://developers.google.com/search/docs/appearance/title-link) y
[resúmenes](https://developers.google.com/search/docs/appearance/snippet).

La respuesta rápida inglesa mantiene la configuración nativa de Gmail y añade
un salto directo a la instalación y configuración de Difmeil. En las cinco
versiones, el CTA principal menciona la instalación gratuita y la introducción
explica el beneficio de recibir avisos con las pestañas de Gmail cerradas y el
límite de tres cuentas gratis. Los pasos existentes indican que Chrome debe
seguir en ejecución. En español, francés, alemán y portugués se conservan
título, H1 y descripción. La tarjeta inglesa de portada y los enlaces
editoriales regenerados reflejan el nuevo título donde corresponde.
[Notificaciones de Gmail en ordenador](https://support.google.com/mail/answer/1075549?hl=en&co=GENIE.Platform%3DDesktop).

### SEO técnico y verificación

En producción, las diez guías respondieron 200 con canonical propia, un H1,
metadescripción, alternates recíprocos en cinco idiomas más `x-default` inglés y
JSON-LD `Article` y `BreadcrumbList` asociado a la URL e idioma correctos.
`robots.txt` anuncia el sitemap, que contiene las mismas 22 URLs que el
repositorio. El HTTP de la portada devuelve 301 a HTTPS, resolviendo la
observación histórica de esta auditoría. En local se mantienen las rutas,
fragmentos, canonical, hreflang, robots y sitemap. El generador sincroniza
Open Graph, Twitter, Article y breadcrumbs con los textos y la fecha revisados.
Las guías de gestión y notificaciones conservan propósitos distintos y sus
propias URLs. Se comprobó el HTML servido, no la canonical seleccionada por
Google ni la elegibilidad de resultados enriquecidos en su herramienta.

Se ejecutaron los dos generadores estáticos, 127 pruebas de Node, lectura XML
del sitemap, Nu HTML Validator sin errores en los siete HTML modificados y
`git diff --check`. Chromium validó las cinco guías de notificaciones a 320,
390 y 1440 px, con y sin JavaScript, con CTA visible y sin desbordamiento
horizontal. El salto inglés al apartado de configuración funciona con teclado.

### Evaluación después de publicar

1. Registrar el despliegue. En Inspección de URLs revisar la canonical elegida y
   la fecha de rastreo. En Search Console filtrar la URL inglesa exacta y guardar
   impresiones, clics, CTR y posición por consulta, dispositivo y país. Comparar
   28 días completos tras el primer rastreo con el periodo base y anotar cambios
   de posición o de mezcla de consultas.
2. Los enlaces a Chrome Web Store en la guía inglesa llevan
   `utm_source=difmeil.com`, `utm_medium=referral` y
   `utm_campaign=gmail_notifications_guide_en`. La tienda respondió 200 y retuvo
   los parámetros tras redirigir a su URL actual. El medio identifica el paso
   de la guía a la tienda y abarca las visitas a la guía desde cualquier canal.
3. En Analytics de la ficha, comprobar que la integración GA4 esté activa y
   evaluar como KPI principal el evento `install` para esa campaña. Usar
   `page_view` de la ficha como paso intermedio y calcular instalaciones por
   visita a ficha para la misma campaña y ventana. Anotar los umbrales de
   privacidad y esperar 24–48 horas para datos definitivos. El panel privado
   no se ha consultado y todavía no se ha verificado la llegada de eventos.
   Las métricas de conexión de Gmail quedan como señal global de activación
   sin atribución a esta campaña.
   [Atribución en Analytics de Chrome Web Store](https://developer.chrome.com/docs/webstore/google-analytics).
4. Evaluar primero las instalaciones atribuidas y usar los clics y visitas a
   ficha para localizar la fricción. Si el volumen sigue bajo, ampliar la
   ventana antes de concluir. Los resultados corresponden al conjunto de
   cambios y no aíslan el efecto del título.

### Despliegue y revisión a 14 días

- **Producción.** GitHub Pages registró el despliegue correcto de `e717445` el
  **1 de diciembre de 2026 a las 17:31:04 CET (Europe/Madrid)**. Se verificó
  que las 22 páginas del sitemap, `sitemap.xml`, `robots.txt` y `llms.txt`
  devuelven 200 y coinciden con el contenido del commit. La guía inglesa
  sirve el nuevo título y H1, el CTA de instalación y el salto a configuración.
  [Ejecución de Pages](https://github.com/martinmunozb/difmeil/actions/runs/46691975472).
- **Atribución.** Los seis enlaces a la tienda de la guía publicada llevan
  `difmeil.com / referral / gmail_notifications_guide_en`. La ficha oficial
  devuelve 200 y conserva los tres UTM tras la redirección. La verificación
  del evento `install` queda pendiente: la conexión disponible de Analytics
  no expone ninguna propiedad seleccionada y el navegador de esta sesión no
  pudo abrir el panel privado. El valor inicial de instalaciones atribuibles
  queda como **no disponible**. Las solicitudes a la ficha durante las pruebas
  pueden aparecer como visitas de control.
- **Search Console.** La inspección del 1 de diciembre muestra la guía enviada
  e indexada, con la misma canonical declarada y elegida por Google. El último
  rastreo registrado fue el 27 de noviembre a las 11:01 CET. Registrar el
  primer rastreo posterior al despliegue cuando esté disponible.

| Ventana y alcance | Impresiones | Clics | CTR | Posición media | Instalaciones atribuidas |
| --- | ---: | ---: | ---: | ---: | --- |
| 17–30 de noviembre, búsqueda web, URL inglesa exacta | 1.012 | 0 | 0,00 % | 6,97 | No disponible |
| 2–15 de diciembre, mismos filtros | Pendiente | Pendiente | Pendiente | Pendiente | Pendiente |

El corte previo de 14 días procede de Search Console y el 29 y 30 de noviembre
eran provisionales al extraerlo. La línea base original del 1 al 28 de
noviembre se conserva arriba. El **15 de diciembre** se cumplen los 14 días
desde el despliegue. Hacer ese día la lectura preliminar y cerrar el corte
el **18 de diciembre**, una vez consolidados los datos, con 14 días naturales
completos del 2 al 15 de diciembre y refrescando el corte previo. Usar la misma
URL y tipo de búsqueda y anotar qué días son posteriores al nuevo rastreo.

Para el corte de tienda, consultar por campaña de sesión
`gmail_notifications_guide_en`, fuente `difmeil.com` y medio `referral` en la
propiedad GA4 de la extensión `eojoffejiddgjbjgkkgkfhccgofjejad`. Registrar
`install`, `page_view`, instalaciones por visita si hay denominador y el estado
de los umbrales de privacidad. El KPI cuenta instalaciones atribuidas al paso
desde la guía a la tienda. La campaña incluye llegadas a la guía de cualquier
canal. Registrar la zona horaria del informe para interpretar sus límites.

### Revisión de la guía inglesa del 10 de diciembre de 2026

Línea base facilitada para los últimos 28 días de la URL inglesa: 2.476
impresiones, 3 clics, 0,12 % de CTR y posición media 7,38. Las consultas
compartidas se agrupan por tarea: activar avisos de varias cuentas, activar
avisos de una cuenta específica o recibirlos solo de ella, y resolver duplicados.

El título y el H1 ahora mencionan los avisos de una cuenta o de varias. La
descripción anticipa los pasos por dispositivo y la solución de duplicados.
La guía responde a esas tareas en el primer bloque y añade dos preguntas
frecuentes. Conserva su URL, canonical, hreflang, anclas y estilos. El generador
actualiza Open Graph, Twitter, Article y BreadcrumbList. Las preguntas usan
HTML visible y desplegable. Google retiró el resultado enriquecido de FAQ.
[Historial de Google Search Central](https://developers.google.com/search/updates).

Los seis enlaces de instalación de esta guía pasan a la URL directa solicitada
de Chrome Web Store, sin UTM. Desde el despliegue de esta revisión, los clics en
esos enlaces dejan de atribuirse a la campaña `gmail_notifications_guide_en`.
Al interpretar el corte anterior, registrar el cambio de URL de destino y la
fecha de despliegue. Los datos de Search Console de la guía siguen siendo
comparables con los mismos filtros y ventanas.
[Atribución de instalaciones en Chrome Web Store](https://developer.chrome.com/docs/webstore/google-analytics).
