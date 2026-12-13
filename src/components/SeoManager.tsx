import React from "react";
import { Helmet } from "react-helmet-async";
import { getRouteById } from "../routes";
import { MUDANZA_FAQ } from "../seo/content";
import { themeConfig } from "../theme/theme.config";

interface SeoManagerProps {
  activePage: string;
}

const baseUrl = themeConfig.site.baseUrl.replace(/\/$/, "");

function buildStructuredData(activePage: string, title: string) {
  const route = getRouteById(activePage);
  const canonicalUrl = activePage === "inicio" ? `${baseUrl}/` : `${baseUrl}/${activePage}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: "MudanzaPro",
      url: baseUrl,
      description: "Plataforma independiente de planificación y estimación de mudanzas en Mendoza, Argentina.",
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      url: `${baseUrl}/`,
      name: "MudanzaPro",
      inLanguage: "es-AR",
      publisher: { "@id": `${baseUrl}/#organization` },
    },
    {
      "@type": "WebApplication",
      "@id": `${baseUrl}/#application`,
      name: "MudanzaPro",
      url: `${baseUrl}/`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      inLanguage: "es-AR",
      description: "Herramientas digitales para planificar, estimar y preparar una mudanza.",
      areaServed: { "@type": "AdministrativeArea", name: "Provincia de Mendoza, Argentina" },
      publisher: { "@id": `${baseUrl}/#organization` },
    },
    {
      "@type": "Service",
      "@id": `${baseUrl}/#planning-service`,
      name: "Herramientas de planificación de mudanzas",
      serviceType: "Planificación y estimación digital de mudanzas",
      description: "Recursos digitales para organizar el traslado, estimar necesidades y preparar una solicitud de presupuesto.",
      provider: { "@id": `${baseUrl}/#organization` },
      areaServed: { "@type": "AdministrativeArea", name: "Provincia de Mendoza, Argentina" },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: `${baseUrl}/` },
        ...(activePage === "inicio" ? [] : [{
          "@type": "ListItem",
          position: 2,
          name: route?.label ?? title,
          item: canonicalUrl,
        }]),
      ],
    },
  ];

  if (activePage === "faq") {
    graph.push({
      "@type": "FAQPage",
      "@id": `${canonicalUrl}#faq`,
      inLanguage: "es-AR",
      mainEntity: MUDANZA_FAQ.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

const SeoManager: React.FC<SeoManagerProps> = ({ activePage }) => {
  const isHomeOutage = activePage === "inicio";
  const route = getRouteById(isHomeOutage ? "indisponible" : activePage) ?? getRouteById("inicio");
  const canonicalUrl = activePage === "inicio" ? `${baseUrl}/` : `${baseUrl}/${activePage}`;
  const title = route?.seoTitle ?? "MudanzaPro — Planificá tu mudanza";
  const description = route?.seoDescription ?? "Herramientas para planificar, estimar y preparar una mudanza en Mendoza.";
  const robots = ["inicio", "directorio", "contacto", "indisponible"].includes(activePage) ? "noindex,follow" : "index,follow";
  const structuredData = buildStructuredData(activePage, title);

  return (
    <Helmet>
      <html lang="es-AR" />
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content="es_AR" />
      <meta property="og:site_name" content="MudanzaPro" />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
};

export default SeoManager;
