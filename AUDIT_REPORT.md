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
- `LazyImage.ts���q�^