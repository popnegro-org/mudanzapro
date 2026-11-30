type ApiRequest = {
  method?: string;
};

type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): ApiResponse;
};

const SITE_URL = "https://mudanzapro.vercel.app";

export default function handler(_req: ApiRequest, res: ApiResponse) {
  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "MudanzaPro",
        url: SITE_URL,
        description: "Plataforma independiente de planificación y estimación de mudanzas en Mendoza, Argentina.",
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "MudanzaPro",
        inLanguage: "es-AR",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#application`,
        name: "MudanzaPro",
        url: `${SITE_URL}/`,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        inLanguage: "es-AR",
        description: "Herramientas digitales para planificar, estimar y preparar una mudanza.",
        areaServed: { "@type": "AdministrativeArea", name: "Provincia de Mendoza, Argentina" },
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Service",
        "@id": `${SITE_URL}/#planning-service`,
        name: "Herramientas de planificación de mudanzas",
        serviceType: "Planificación y estimación digital de mudanzas",
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "AdministrativeArea", name: "Provincia de Mendoza, Argentina" },
      },
    ],
  };

  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=3600");
  res.setHeader("Content-Type", "application/ld+json; charset=utf-8");
  return res.status(200).json(schemaGraph);
}
