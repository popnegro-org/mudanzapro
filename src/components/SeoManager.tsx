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
      description: "Plataforma independiente de planificaciÃ³n y estimaciÃ³n de mudanzas en Mendoza, Argentina.",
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
      publisher: { "@id": `${baseUrl}/#organ¶»§q«^