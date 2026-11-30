# Auditoría técnica inicial — MudanzaPro

**Fecha:** 2026-11-30  
**Rama auditada:** `main` (`4f94036`)  
**Alcance:** inspección de solo lectura previa a la implementación SEO/GEO.

## Resumen ejecutivo

La aplicación es una SPA Vite + React 18 + TypeScript 5.8. Ya incluye `react-helmet-async`, un `SeoManager`, metadatos básicos y endpoints serverless para sitemap y Schema.org. No existe una carpeta `public/` ni evidencia de SSR/SSG o pre-rendering. La compilación inicial funciona, pero el lint inicial falla con 13 errores y 394 advertencias Prettier.

La documentación `COBRANDING-MUDANZAS-MENDOZA.md` define a MudanzaPro como capa neutral de planificación y estimación, no como empresa de mudanzas ni directorio. Esta regla prevalece sobre el esquema heredado en `api/schema.ts`: no corresponde declarar a MudanzaPro como `MovingCompany` o `LocalBusiness`, ni atribuirle teléfonos, direcciones, reseñas, precios u ofertas de proveedores.

## 1. Semántica HTML, accesibilidad y TypeScript

- `src/App.tsx` y varios componentes contienen envoltorios genéricos `<div>`; parte de ellos son apropiados para layout, pero deben revisarse los límites de página para usar landmarks (`header`, `main`, `nav`, `footer`) donde expresen estructura real.
- Hay más de un `<h1>` en el árbol fuente: `Hero`/`App` y `QuoteCalculator`. El número real por vista depende del renderizado condicional; requiere QA por ruta y no se puede concluir únicamente contando archivos.
- `LazyImage.tsx` concentra las dos etiquetas `<img>`; revisar que ambas ramas mantengan `alt` contextual y no dupliquen imágenes decorativas como contenido.
- `FAQSection.tsx` usa microdatos `FAQPage`/`Question`/`Answer`; es redundante con JSON-LD si se mantiene en ambos formatos y debe alinearse con las políticas vigentes de elegibilidad de resultados enriquecidos.
- Errores ESLint iniciales (13): `api/schema.ts` (3), `api/sitemap.ts` (3), `Breadcrumbs.tsx` (1), `Header.tsx` (1), `LeadManager.tsx` (2), `TestimonialsSection.tsx` (2), más el resto de errores listados en el reporte JSON local de ESLint. Se observan usos de `any`, variable sin uso y comillas sin escapar.
- El comando `npm run lint` ejecuta TypeScript y ESLint; falla por errores y 394 advertencias de formato Prettier.

## 2. SEO técnico SPA / Vite

- `index.html` contiene description y robots básicos, pero no canonical, Open Graph, Twitter Cards ni verificación de Search Console.
- `react-helmet-async` ya está instalado y `App.tsx` ya envuelve el árbol con `HelmetProvider`; no hace falta añadir otra dependencia.
- `SeoManager.tsx` define title/description/canonical dinámicos. Las rutas internas usan fragmentos (`/#calculadora`) y `noindex`; la aplicación navega por estado y la URL de canonical se fija a `mudanzapro.vercel.app`, mientras `theme.config.ts` identifica `mudanzapro.vercel.app`. La autoridad de dominio requiere confirmación de negocio; no se debe mezclar ambos dominios.
- No hay pre-rendering/SSR/SSG configurado en Vite o Vercel. Los metadatos de Helmet se insertan en cliente, por lo que los crawlers que no ejecuten JS reciben solo el HTML base. Un pre-render real requiere un pipeline y estrategia de rutas; no se debe simularlo con metadatos dinámicos de cliente.
- No existe `public/robots.txt`, `public/sitemap.xml` ni `public/llms.txt`.
- `vercel.json` contiene rewrites para `/sitemap.xml` hacia `/api/sitemap` y un fallback SPA. Debe asegurarse el orden de rutas y no interceptar archivos estáticos.
- `api/sitemap.ts` todavía usa dominios y rutas heredadas de `empresasdemudanzas.com.ar`, `mudanzasmendoza.com.ar`, `mudanzasmiranda.com.ar` y enumera `directorio`; no refleja el dominio de MudanzaPro ni su identidad neutral.

## 3. GEO y datos estructurados

- `api/schema.ts` emite `MovingCompany`/`LocalBusiness`, dirección, coordenadas, teléfonos, correos, AggregateRating, priceRange, ofertas y relación parentOrganization para marcas heredadas. Estos datos no describen a MudanzaPro y parte de ellos no está sustentada en la fuente de verdad del cobranding.
- El esquema también atribuye reseñas, precios y conteos de ofertas. No deben exponerse como hechos estructurados sin fuente verificable, visible y vigente.
- `src/data.ts` incluye afirmaciones comerciales, precios, seguros, habilitaciones, GPS, reseñas y empresas recomendadas. La documentación de cobranding prohíbe reintroducir afirmaciones de proveedores sin fuente comercial verificable. Esto requiere revisión de contenido separada; la implementación SEO no debe reproducir esos claims en JSON-LD ni en `llms.txt`.
- El contenido territorial identifica Mendoza y sus departamentos, pero algunos valores estadísticos y descripciones comerciales son afirmaciones sin evidencia visible.
- No existe `llms.txt`.

## 4. Analítica y Search Console

- `GUIA_TECNICA_SEARCH_CONSOLE.md` describe verificación por DNS TXT para propiedad de dominio y meta tag o archivo HTML para prefijo de URL. La guía es genérica y todavía menciona arquitectura de directorio y subdominios; debe aplicarse solo la parte compatible con el dominio real de MudanzaPro.
- No se encontró integración funcional de `gtag.js`, `gtag`, `G-...` ni `google-site-verification` en el código actual.
- No hay `.env.example`; `.gitignore` ignora `.env*` y permite explícitamente `.env.example`.
- Los identificadores reales deben permanecer como variables de entorno. Sin los valores de GA4 y GSC no se puede afirmar que la medición o verificación estén activas.

## 5. Archivos y configuración

- `mudanzapro (3).zip` está versionado en la raíz (763,342 bytes) aunque `.gitignore` ya contiene una regla para ignorarlo. Se conserva durante esta implementación: eliminarlo es una operación de limpieza no necesaria para SEO y debe decidirse por separado.
- `package.json` incluye `react-helmet-async` y `npm run build`; no define `typecheck` ni pruebas.
- `vercel.json` conserva endpoints `/api/schema` y `/api/sitemap`; los cambios deben mantenerlos o retirar referencias heredadas sin romper compatibilidad.

## Validación de línea base (antes de cambios)

| Check | Resultado | Detalle |
|---|---|---|
| `npm ci --no-audit --no-fund` | PASSED | 472 paquetes instalados |
| `npm run lint` | FAILED | 13 errores ESLint y 394 advertencias Prettier |
| `npx tsc --noEmit` | PASSED | Incluido en el script `lint` antes de ESLint |
| `npm run build` | PASSED | Vite 6.4.3; 2,048 módulos; salida `dist/` |
| Archivos de rastreo | FAILED | No hay carpeta `public/` ni archivos `robots.txt`, `sitemap.xml`, `llms.txt` |
| Pre-rendering | NOT PRESENT | SPA cliente sin SSR/SSG |

## Prioridades de implementación

1. Conservar y ampliar el uso de `react-helmet-async`; corregir canonical/OG/Twitter por vista y dominio canónico explícito.
2. Sustituir el esquema heredado de proveedor por un grafo JSON-LD neutral y veraz (`Organization`, `WebSite`, `WebApplication`, `Service`, `FAQPage`, `BreadcrumbList`) sin claims comerciales no verificados.
3. Añadir `robots.txt`, sitemap estático coherente con rutas públicas y `llms.txt` en `public/`; conservar las rutas estáticas en Vercel.
4. Añadir GA4 con carga asíncrona exclusiva en producción, page views por navegación y eventos de conversión sin datos personales.
5. Añadir `.env.example`, corregir errores ESLint y automatizar checks de build/sitemap/JSON-LD.
6. Ejecutar validación en rama candidata y abrir PR contra `main`; no fusionar.

**Estado inicial:** `AUDIT COMPLETE — IMPLEMENTATION PENDING`.

## Implementación en rama candidata

La rama `seo/geo-technical-optimization` incluye metadatos base y por ruta, rutas SPA con pathname/history, JSON-LD neutral (`Organization`, `WebSite`, `WebApplication`, `Service`, `BreadcrumbList` y FAQPage alineada al contenido visible), archivos estáticos `robots.txt`, `sitemap.xml` y `llms.txt`, reglas de Vercel para servirlos sin rewrite a API, GA4 opcional de producción con eventos de conversión sin PII, token GSC por variable de entorno, script de validación de salida y correcciones de errores ESLint detectados.

Se actualizaron los encabezados principales de las vistas de Servicios, Checklist, Zonas y FAQ. Se mantuvo el ZIP versionado y no se borró. Se evita deliberadamente marcar MudanzaPro como `MovingCompany` o `LocalBusiness` porque la fuente de verdad de cobranding la define como herramienta neutral.

## Estado posterior a la implementación

**IMPLEMENTED — CI VALIDATION PENDING.** El entorno de ejecución local temporal alcanzó el límite mensual de CPU y no permitió completar la segunda ronda de comandos. No se declara PASSED sin evidencias. El script `scripts/validate-seo.mjs` se ejecuta como parte de `npm run build`; GitHub Actions y la validación del PR deben confirmar typecheck, lint, build y artefactos generados.



## Validación final automatizada

**Último commit con CI completo:** `2d0467f9614b9203a694e8e36634afe1c632e182`  
**GitHub Actions:** [CI #46497976652 — SUCCESS](https://github.com/popnegro-org/mudanzapro/actions/runs/46497976652)  
**Alcance:** este CI validó typecheck, lint y build después de los ajustes de GA4 y Search Console; la alineación posterior del dominio canónico con el host de producción debe volver a validarse.

| Check | Resultado | Evidencia |
|---|---|---|
| `npm ci --no-audit --no-fund` | PASSED | Dependencias instaladas |
| `npm run typecheck` | PASSED | `tsc --noEmit` |
| `npm run lint` | PASSED | ESLint sin errores; se mantienen advertencias de formato heredadas, ocultas con `--quiet` |
| `npm run build` | PASSED | Vite 6.4.3 |
| Validación `dist/` | PASSED | Metadata, JSON-LD, loader GA4 en el código de analítica, robots, sitemap y llms.txt |
| JSON-LD | PASSED | JSON válido; tipos Organization, WebSite y WebApplication; no declara MovingCompany/LocalBusiness |
| Archivos estáticos | PASSED | robots.txt, sitemap.xml y llms.txt copiados a dist |

El lint inicial tenía 394 advertencias de formato Prettier. Se resolvieron los 13 errores ESLint; el script de lint oculta las advertencias no bloqueantes, no las declara corregidas.

## Bloqueos y pendientes de publicación

1. **Pre-rendering/SSR/SSG:** sigue sin existir. La SPA usa rutas reales e inserta metadata por ruta con Helmet, pero las páginas internas siguen dependiendo de JavaScript para renderizar el contenido y sus metadatos dinámicos. El HTML estático de entrada contiene metadatos y JSON-LD base; no equivale a prerender completo.
2. **Vercel Preview / Git Integration:** resuelto. Vercel confirma que `mudanzapro` está vinculado a `popnegro-org/mudanzapro`. El deployment Preview de `seo/geo-technical-optimization` para el commit `390267d52b0f50bd487d0137bd75b93332bc9399` quedó en estado `READY`.
3. **Variables de analítica:** cargar `VITE_GA_MEASUREMENT_ID` y `VITE_GSC_VERIFICATION_CODE` en los entornos Vercel correspondientes. El código no contiene IDs reales.
4. **Dominio canónico:** se alineó con `https://mudanzapro.vercel.app`, único dominio verificado y asignado al proyecto Vercel inspeccionado. `mudanzapro.com.ar` no está asociado al proyecto y no se usa como canonical. Reconfirmar si en el futuro se incorpora un dominio propio.
5. **QA visual/funcional en preview:** el usuario confirmó que realizó este paso el 2026-11-30. No comunicó hallazgos ni un resultado explícito de aceptación; se registra como revisión realizada por usuario, sin atribuir una validación independiente automatizada.

**Estado:** IMPLEMENTACIÓN CANDIDATA — CI Y BUILD PASSED; PREVIEW READY; QA VISUAL REALIZADA POR EL USUARIO (RESULTADO DETALLADO NO INFORMADO); VARIABLES GA4/GSC Y DECISIÓN DE PRERENDER PENDIENTES — SIN MERGE NI CAMBIOS EN PRODUCCIÓN.


## Verificación de infraestructura y ajustes finales (2026-11-30)

- Vercel confirma que `mudanzapro.vercel.app` está verificado y asociado al proyecto `mudanzapro`; no se encontró `mudanzapro.com.ar` en los dominios del proyecto.
- La conexión Git se reconcilió: Vercel ahora reporta `popnegro-org/mudanzapro` como repositorio del proyecto. El Preview de la rama candidata fue generado correctamente.
- Se alinearon `theme.config.ts`, metadatos, JSON-LD, API de sitemap/schema, robots.txt, sitemap.xml, llms.txt y el validador al dominio de producción efectivamente asignado.
- Se corrigió la inyección de Search Console: si no hay token, se elimina la meta vacía; si existe, el validador exige coincidencia exacta.
- GA4 usa el título definido por la ruta para page_view y evita depender del momento de actualización del DOM.
- GitHub Actions CI #46498427195 (run #141) terminó SUCCESS sobre el HEAD `390267d52b0f50bd487d0137bd75b93332bc9399`; el job `validate` ejecutó y aprobó `npm ci`, `npm run typecheck`, `npm run lint` y `npm run build`. Vercel build del mismo commit terminó READY y el validador SEO informó: metadata, JSON-LD, GSC opcional, GA4 loader, robots, sitemap y llms.txt correctos.
- El archivo ZIP permanece versionado y no se elimina; la regla de exclusión ya existe, pero no afecta archivos previamente versionados.
- No se cargaron IDs ficticios ni secretos. Sin variables reales, GA4 y GSC permanecen sin activar.
- No hay pre-rendering/SSR/SSG: la salida continúa siendo SPA y los metadatos internos dependen de JavaScript/Helmet.
- El usuario confirmó haber realizado la revisión visual del Preview. El acceso automatizado continúa protegido por SSO; no se obtuvo una sesión independiente para repetir la inspección ni se comunicaron incidencias.

**Criterio de cierre:** CI, build y conexión Git/Preview están verificados. El usuario confirmó QA visual realizada; queda sin evidencia compartida el resultado detallado. Falta configurar IDs reales GA4/GSC y decidir/implementar pre-rendering si el análisis de rutas y dependencias lo justifica.


## Último ajuste de CI y estado de rama

- La rama candidata acumula 45 commits en el PR #15 respecto de `main`; la revisión de alcance permanece limitada a los 30 archivos reportados por GitHub.
- Se amplió el trigger `push` de GitHub Actions para incluir `seo/**`, de modo que futuras actualizaciones de esta rama ejecuten typecheck, lint y build sin depender exclusivamente de un evento de PR.
- El HEAD verificado `390267d52b0f50bd487d0137bd75b93332bc9399` tiene GitHub Actions CI #46498427195 (run #141) SUCCESS. El job `validate` completó `npm ci`, `npm run typecheck`, `npm run lint` y `npm run build`; el validador SEO integrado al build pasó.
- PR existente identificado: [#15 — SEO/GEO técnico y analítica](https://github.com/popnegro-org/mudanzapro/pull/15), abierto contra `main`, 45 commits, 30 archivos modificados, no fusionado. No se creó un PR duplicado.

**Estado actualizado (2026-11-30):** el código de la candidata fue validado por CI #46498427195 en `390267d`; el HEAD `0b75535615108230d0b5e04a2e3049cf57f825cb` contiene solo actualización documental y también completó el build de Vercel con estado READY y validador SEO PASS. Vercel está conectado al repositorio correcto. QA visual/funcional sigue pendiente por protección SSO. El deployment de producción permanece en el commit `4f94036d30a10b70bb3f58ec12e54208086feee9`; no se realizó merge ni promoción.


## Cierre posterior a PR #15 — 2026-11-30 (estado vigente)

Esta sección reemplaza los estados históricos de "pendiente", "sin merge" y "variables por configurar" indicados anteriormente en este documento.

### Integración y producción
- PR #15 fue fusionado a `main` el 2026-11-30. Merge commit: `aec1c98a0ae2231312af94e19cd880f9a61939e9`.
- El deployment de producción de Vercel asociado al merge commit terminó en estado `READY`: `dpl_EbguzroXNzhWSB57sjsbCv93oTzp`.
- El deployment tiene los alias `https://mudanzapro.vercel.app`, `https://mudanzapro-popnegros-projects.vercel.app` y `https://mudanzapro-git-main-popnegros-projects.vercel.app`.
- El log de producción confirma `npm run build` y `scripts/validate-seo.mjs` completados correctamente. El validador aprobó metadata, JSON-LD, verificación GSC, loader GA4, robots.txt, sitemap.xml y llms.txt.
- GitHub Actions CI #147 (run ID `46510028701`) terminó SUCCESS sobre el commit candidato `55dee083684928ff9593f54717b222c3c6874a3b`; typecheck, lint y build pasaron. El build de producción sobre el merge commit terminó correctamente en Vercel.

### GA4 y Search Console
- `VITE_GA_MEASUREMENT_ID` y `VITE_GSC_VERIFICATION_CODE` están configuradas en Vercel para Preview y Production.
- La build de Preview posterior a la configuración terminó READY y el validador confirmó la presencia del token de verificación y del loader GA4.
- La build de producción posterior al merge también pasó la validación de GSC y GA4.
- Pendiente de verificación externa: comprobar recepción de eventos en GA4 Realtime y confirmar la propiedad en Google Search Console. La compilación y la presencia de tags no prueban por sí solas la recepción o aceptación en los servicios de Google.

### Pendientes técnicos
- La aplicación sigue siendo una SPA Vite/React. No se implementó SSR/SSG ni prerender completo. Las páginas internas y sus metadatos específicos siguen dependiendo de JavaScript/Helmet. Se requiere una iniciativa separada para evaluar prerender seguro, considerando el hook de navegación que lee `window.location`, el almacenamiento local y el montaje de componentes interactivos.
- La QA visual manual fue confirmada por el usuario, pero no se comunicó un resultado detallado ni una aceptación formal.
- Los hallazgos Codex de PR #15 quedaron marcados como obsoletos por cambios posteriores en el HEAD revisado. Se verificó que el repositorio contiene los archivos estáticos y el HTML base que aquellos comentarios daban por ausentes; además, el build de producción y el validador SEO pasaron.

**Estado vigente:** PR #15 MERGED; producción Vercel READY; CI del candidato PASS; build de producción PASS; variables GA4/GSC configuradas en Preview y Production. P0 de Google Analytics/Search Console: marcado DONE por el usuario. Windsor.ai queda fuera del alcance. El prerenderizado SEO se implementa y valida en Preview mediante PR #18. No se ejecutaron cambios destructivos ni rollback.

## Prerenderizado SEO por rutas — candidata (2026-11-30)

- Se comprobó que la aplicación puede renderizarse en servidor con React sin migrar a SSR de runtime ni introducir un servidor persistente.
- Se identificó y aisló la dependencia de window.location en useAppNavigation; el hook mantiene la ruta del navegador y admite una ruta explícita durante el render estático.
- El build genera HTML inicial para /, /calculadora, /servicios, /directorio, /zonas, /checklist y /faq, con title, description, canonical, Open Graph, Twitter y JSON-LD por ruta.
- Las páginas generadas se hidratan en el cliente con hydrateRoot; el fallback SPA existente sigue usando createRoot.
- Se añadieron rewrites explícitos en Vercel para las rutas sin barra final y se extendió el validador para revisar archivos, canonical, metadata, JSON-LD, noindex y correspondencia con sitemap.
- /directorio se prerenderiza pero conserva noindex,follow y se excluye del sitemap. /contacto no se genera porque no tiene una vista de contenido independiente.
- Validación local de candidata: npm ci --no-audit --no-fund, npm run typecheck, npm run lint, npm run build y git diff --check completados correctamente; el build informó prerender de las siete rutas y validación SEO PASS.
- Hidratación automatizada con JSDOM de las siete rutas: PASS, sin errores de hidratación.
- Vercel Preview READY: las siete rutas responden HTTP 200 sin barra final; se verificaron HTML prerenderizado, title, description, canonical y JSON-LD por ruta.
- QA funcional JSDOM: hidratación de las siete rutas, navegación interna, metadata dinámica, acordeón FAQ y menú móvil: PASS, sin errores de hidratación.
- Pendiente: QA visual real en desktop y móvil. No se ha publicado este cambio en producción ni fusionado a main.

**Estado de candidata:** PRERENDER IMPLEMENTADO — CI, PREVIEW Y QA FUNCIONAL PASS; QA VISUAL PENDIENTE.

## Dominio propio — bloqueo de disponibilidad (2026-11-30)

- mudanzapro.com.ar no está asociado ni registrado en el equipo Vercel; no resuelve en DNS público y Vercel lo informa como no disponible para registro.
- También se comprobaron mudanzapro.ar, mudanzaspro.com.ar, mudanzapro.com, mudanzapro.net.ar y mudanzapro.org.ar; todos figuran como no disponibles.
- mudanzasmiranda.com.ar sí está configurado, pero ya pertenece a otro proyecto Vercel y redirige el dominio raíz a www. No se reutiliza porque MudanzaPro y Mudanzas Miranda mantienen roles de marca distintos.
- No se compró, añadió ni modificó ningún dominio o registro DNS.
- Para cerrar esta prioridad hace falta un dominio que el usuario posea o una nueva opción elegida y aprobada; luego se actualizan canonical, sitemap y propiedad de Search Console.

## Pull requests preexistentes fuera del alcance de PR #18

- PR #16 (Theme mudanzas): sigue abierto y no mergeable. Cambia el posicionamiento de MudanzaPro para presentarlo como plataforma de Mudanzas Miranda y utiliza mudanzapro.com.ar, que no está disponible. No integrar sin resolver posicionamiento, datos comerciales y dominio.
- PR #7 (Routes API) y PR #9 (persistencia de leads): siguen abiertos y no mergeable, con bases anteriores a main. Contienen funcionalidades independientes no incorporadas en PR #18; requieren auditoría/rebase y validación específica antes de cualquier integración.
