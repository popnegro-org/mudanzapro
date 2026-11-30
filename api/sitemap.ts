type ApiRequest = {
  method?: string;
};

type ApiResponse = {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  send(body: string): ApiResponse;
};

const SITE_URL = "https://mudanzapro.vercel.app";
const PUBLIC_PATHS = ["/", "/calculadora", "/servicios", "/zonas", "/checklist", "/faq"];

export default function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).send("Method Not Allowed");
  }

  const urlsXml = PUBLIC_PATHS.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join("\n");
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

  res.setHeader("Cache-Control", "public, s-maxage=86400, stale-while-revalidate=3600");
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  return res.status(200).send(sitemapXml);
}
