import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const distPath = fileURLToPath(new URL("../dist/", import.meta.url));
const read = (path) => readFile(join(distPath, path), "utf8");
const fail = (message) => {
  console.error(`SEO validation failed: ${message}`);
  process.exitCode = 1;
};

const [html, robots, sitemap, llms] = await Promise.all([
  read("index.html"),
  read("robots.txt"),
  read("sitemap.xml"),
  read("llms.txt"),
]);

const checks = [
  ["canonical", html.includes('rel="canonical"') && html.includes('href="https://mudanzapro.vercel.app/')],
  ["description", /<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(html)],
  ["Open Graph", html.includes('property="og:title"') && html.includes('property="og:description"')],
  ["Twitter card", html.includes('name="twitter:card"')],
  ["JSON-LD", html.includes('type="application/ld+json"')],
  ["robots sitemap reference", robots.includes("https://mudanzapro.vercel.app/sitemap.xml")],
  ["sitemap URLs", sitemap.includes("<urlset") && sitemap.includes("https://mudanzapro.vercel.app/calculadora") && sitemap.includes("</urlset>")],
  ["llms summary", llms.includes("# MudanzaPro") && llms.includes("no es una empresa de transporte")],
];
for (const [label, ok] of checks) if (!ok) fail(label);

const configuredVerificationCode = (process.env.VITE_GSC_VERIFICATION_CODE ?? "").trim();
const verificationMatch = html.match(/<meta\s+name="google-site-verification"\s+content="([^"]*)"\s*\/?\s*>/i);
if (configuredVerificationCode) {
  if (!verificationMatch || verificationMatch[1] !== configuredVerificationCode) {
    fail("Search Console verification token missing or mismatched");
  }
} else if (verificationMatch || html.includes("%VITE_GSC_VERIFICATION_CODE%")) {
  fail("empty or unresolved Search Console verification tag emitted");
}

const schemaMarker = 'type="application/ld+json"';
const schemaMarkerIndex = html.indexOf(schemaMarker);
const schemaTagStart = html.lastIndexOf("<script", schemaMarkerIndex);
const schemaContentStart = html.indexOf(">", schemaMarkerIndex) + 1;
const schemaContentEnd = html.indexOf("</script>", schemaContentStart);
if (schemaMarkerIndex < 0 || schemaTagStart < 0 || schemaContentEnd < 0) {
  fail("JSON-LD script not found");
} else {
  try {
    const graph = JSON.parse(html.slice(schemaContentStart, schemaContentEnd))["@graph"] ?? [];
    const types = graph.flatMap((entry) => Array.isArray(entry["@type"]) ? entry["@type"] : [entry["@type"]]);
    for (const type of ["Organization", "WebSite", "WebApplication"]) {
      if (!types.includes(type)) fail(`JSON-LD missing ${type}`);
    }
    if (types.includes("MovingCompany") || types.includes("LocalBusiness")) {
      fail("neutral platform marked as a moving provider");
    }
  } catch (error) {
    fail(`invalid JSON-LD: ${error.message}`);
  }
}

const assetsPath = join(distPath, "assets");
const assets = await readdir(assetsPath);
let hasGa4Loader = false;
for (const asset of assets.filter((name) => name.endsWith(".js"))) {
  const source = await readFile(join(assetsPath, asset), "utf8");
  if (source.includes("www.googletagmanager.com/gtag/js")) hasGa4Loader = true;
}
const analyticsSource = await readFile(new URL("../src/components/Analytics.tsx", import.meta.url), "utf8");
if (!analyticsSource.includes("www.googletagmanager.com/gtag/js")) {
  fail("GA4 asynchronous loader missing from Analytics component");
}
if (process.env.VITE_GA_MEASUREMENT_ID && !hasGa4Loader) {
  fail("configured GA4 loader not present in production bundle");
}


const prerenderedRoutes = ["/", "/calculadora", "/servicios", "/directorio", "/zonas", "/checklist", "/faq", "/indisponible"];
for (const route of prerenderedRoutes) {
  const relativePath = route === "/" ? "index.html" : route.slice(1) + "/index.html";
  let pageHtml;
  try {
    pageHtml = await read(relativePath);
  } catch {
    fail("prerendered route missing: " + route);
    continue;
  }

  const canonicalPath = route === "/" ? "/" : route;
  if (!pageHtml.includes('data-prerendered="true"')) fail("SSR markup missing: " + route);
  if (["/", "/indisponible"].includes(route) && (!pageHtml.includes("ERROR 503") || !pageHtml.includes("Estamos teniendo problemas de conexión."))) fail("503 outage page missing from " + route);
  if (/style="[^"]*opacity:\s*0(?:;|")/i.test(pageHtml)) fail("prerendered content hidden before hydration: " + route);
  const h1Count = [...pageHtml.matchAll(/<h1(?:\s|>)/gi)].length;
  if (h1Count !== 1) fail("route must contain exactly one h1: " + route);
  if (!pageHtml.includes('href="https://mudanzapro.vercel.app' + canonicalPath + '"')) {
    fail("route canonical missing or mismatched: " + route);
  }
  if (!/<title[^>]*>[^<]+<\/title>/i.test(pageHtml)) fail("route title missing: " + route);
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/i.test(pageHtml)) {
    fail("route description missing: " + route);
  }

  const routeSchema = pageHtml.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
  if (!routeSchema) {
    fail("route JSON-LD missing: " + route);
  } else {
    try {
      const graph = JSON.parse(routeSchema[1])["@graph"] ?? [];
      const types = graph.flatMap((entry) => Array.isArray(entry["@type"]) ? entry["@type"] : [entry["@type"]]);
      if (!types.includes("Organization") || !types.includes("WebSite") || !types.includes("WebApplication")) {
        fail("route JSON-LD base graph incomplete: " + route);
      }
      if (route === "/faq" && !types.includes("FAQPage")) fail("FAQ JSON-LD missing FAQPage");
    } catch (error) {
      fail("invalid route JSON-LD (" + route + "): " + error.message);
    }
  }

  if (["/", "/directorio", "/indisponible"].includes(route) && !/name="robots"[^>]+content="noindex,follow"/i.test(pageHtml)) {
    fail(route + " must remain noindex");
  }
}

const vercelConfig = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const routeRewrites = ["/calculadora", "/servicios", "/directorio", "/zonas", "/checklist", "/faq", "/indisponible"];
for (const route of routeRewrites) {
  const expectedDestination = route + "/index.html";
  if (!vercelConfig.rewrites.some((rewrite) => rewrite.source === route && rewrite.destination === expectedDestination)) {
    fail("Vercel route rewrite missing: " + route);
  }
}

const indexableRoutes = ["/calculadora", "/servicios", "/zonas", "/checklist", "/faq"];
for (const route of indexableRoutes) {
  const sitemapUrl = "https://mudanzapro.vercel.app" + (route === "/" ? "/" : route);
  if (!sitemap.includes("<loc>" + sitemapUrl + "</loc>")) fail("sitemap route missing: " + route);
}
if (sitemap.includes("https://mudanzapro.vercel.app/</loc>")) {
  fail("temporary 503 homepage must not appear in sitemap");
}
if (sitemap.includes("https://mudanzapro.vercel.app/directorio")) {
  fail("noindex directory route must not appear in sitemap");
}

if (process.exitCode) process.exit(process.exitCode);
console.log("SEO output validation passed: prerendered routes, route metadata, JSON-LD, optional GSC verification, GA4 loader, robots, sitemap and llms.txt.");
