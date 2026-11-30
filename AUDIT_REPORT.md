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
2. **Vercel Preview / Git Integration:** no se encontró un deployment de la rama candidata. El proyecto Vercel `mudanzapro` está conectado a `popnegro/mudanzapro`, mientras el repositorio solicitado y trabajado es `popnegro-org/mudanzapro`. No se modificó la conexión porque puede afectar el flujo de producción; requiere decisión operativa y autorización antes de reconectarla.
3. **Variables de analítica:** cargar `VITE_GA_MEASUREMENT_ID` y `VITE_GSC_VERIFICATION_CODE` en los entornos Vercel correspondientes. El código no contiene IDs reales.
4. **Dominio canónico:** se alineó con `https://mudanzapro.vercel.app`, único dominio verificado y asignado al proyecto Vercel inspeccionado. `mudanzapro.com.ar` no está asociado al proyecto y no se usa como canonical. Reconfirmar si en el futuro se incorpora un dominio propio.
5. **QA visual/funcional en preview:** pendiente porque no hay deployment Vercel de esta rama. CI valida compilación y artefactos, pero no reemplaza una comprobación visual responsive en navegador.

**Estado:** IMPLEMENTACIÓN CANDIDATA — CI PASSED EN COMMIT PREVIO A LA ÚLTIMA ALINEACIÓN DE DOMINIO; REVALIDACIÓN PENDIENTE — PREVIEW Y QA VISUAL BLOQUEADOS POR LA CONEXIÓN GIT DE VERCEL — SIN MERGE NI CAMBIOS EN PRODUCCIÓN.


## Verificación de infraestructura y ajustes finales (2026-11-30)

- Vercel confirma que `mudanzapro.vercel.app` está verificado y asociado al proyecto `mudanzapro`; no se encontró `mudanzapro.com.ar` en los dominios del proyecto.
- El proyecto Vercel está conectado a `popnegro/mudanzapro`, no a `popnegro-org/mudanzapro`. No existe deployment de la rama `seo/geo-technical-optimization`.
- Se alinearon `theme.config.ts`, metadatos, JSON-LD, API de sitemap/schema, robots.txt, sitemap.xml, llms.txt y el validador al dominio de producción efectivamente asignado.
- Se corrigió la inyección de Search Console: si no hay token, se elimina la meta vacía; si existe, el validador exige coincidencia exacta.
- GA4 usa el título definido por la ruta para page_view y evita depender del momento de actualización del DOM.
- CI #46497976652 terminó SUCCESS en el commit indicado. Los cambios posteriores de dominio canónico requieren una nueva ejecución de CI.
- El archivo ZIP permanece versionado y no se elimina; la regla de exclusión ya existe, pero no afecta archivos previamente versionados.
- No se cargaron IDs ficticios ni secretos. Sin variables reales, GA4 y GSC permanecen sin activar.
- No hay pre-rendering/SSR/SSG: la salida continúa siendo SPA y los metadatos internos dependen de JavaScript/Helmet.
- No se realizó QA visual de navegador en preview por ausencia de deployment de la rama.

**Criterio de cierre:** no declarar la tarea PASSED hasta que CI vuelva a pasar en el último commit y se resuelva la conexión de Vercel para obtener preview y ejecutar QA visual responsive.


## Último ajuste de CI y estado de rama

- La rama candidata queda 44 commits por delante de `main` después de esta actualización del informe y no tiene divergencia respecto de su base auditada.
- Se amplió el trigger `push` de GitHub Actions para incluir `seo/**`, de modo que futuras actualizaciones de esta rama ejecuten typecheck, lint y build sin depender exclusivamente de un evento de PR.
- El commit `2d0467f9614b9203a694e8e36634afe1c632e182` tiene CI #46497976652 SUCCESS (typecheck, lint y build). Los cambios posteriores de host canónico, artefactos, trigger de CI y este informe están en el HEAD actual posterior a `fbad05a92f26f6a6e2730ca0d110198a03e83447`; requieren evidencia de ejecución sobre ese HEAD.
- GitHub rechazó crear un segundo PR porque ya existe uno asociado a `seo/geo-technical-optimization`; el buscador del conector no devolvió sus metadatos. No se creó un duplicado ni se fusionó nada.

**Estado actualizado:** código y documentación implementados en rama candidata; validación local de la versión previa PASSED; CI del HEAD actual pendiente de evidencia; preview y QA visual bloqueados por la integración Git de Vercel. `main` y producción permanecen sin cambios.
