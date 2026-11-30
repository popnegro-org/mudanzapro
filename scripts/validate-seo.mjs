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
  read("index.html"), read("robots.txt"), read("sitemap.xml"), read("llms.txt"),
]);

for (const [label, ok] of [
  ["canonical", /<link\b[^>]*rel="canonical"[^>]*href="https:\/\/mudanzapro\.com\.ar\//.test(html)],
  ["description", /<meta\b[^>]*name="description"[^>]*content="[^"]+"/.test(html)],
  ["Open Graph", /property="og:title"/.test(html) && /property="og:description"/.test(html)],
  ["Twitter card", /name="twitter:card"/.test(html)],
  ["Search Console meta", /name="google-site-verification"/.test(html)],
  ["JSON-LD", /type="application\/ld\+json"/.test(html)],
  ["robots sitemap reference", robots.includes("https://mudanzapro.com.ar/sitemap.xml")],
  ["sitemap URLs", sitemap.includes("<urlset") && sitemap.includes("https://mudanzapro.com.ar/calculadora")],
  ["llms summary", llms.includes("# MudanzaPro") && llms.includes("no es una empresa de transporte")],
]) if (!ok) fail(label);

if (html.includes("%VITE_GSC_VERIFICATION_CODE%")) fail("unresolved GSC placeholder");
const jsonLdMatch = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
if (jsonLdMatch) {
  try {
    const graph = JSON.parse(jsonLdMatch[1])["@graph"] ?? [];
    const types = graph.flatMap((entry) => Array.isArray(entry["@type"]) ? entry["@type"] : [entry["@type"]]);
    for (const type of ["Organization", "WebSite", "WebApplication"]) if (!types.includes(type)) fail(`JSON-LD missing ${type}`);
    if (types.includes("MovingCompany") || types.includes("LocalBusiness")) fail("neutral platform marked as a moving provider");
  } catch (error) {
    fail(`invalid JSON-LD: ${error.message}`);
  }
} else {
  fail("JSON-LD script not found");
}

const assetsPath = join(distPath, "assets");
const assets = await readdir(assetsPath);
let hasGa4Loader = false;
for (const asset of assets.filter((name) => name.endsWith(".js"))) {
  const source = await readFile(join(assetsPath, asset), "utf8");
  if (source.includes("www.googletagmanager.com/gtag/js")) hasGa4Loader = true;
}
const analyticsSource = await readFile(new URL("../src/components/Analytics.tsx", import.meta.url), "utf8");
if (!analyticsSource.includes("www.googletagmanager.com/gtag/js")) fail("GA4 asynchronous loader missing from Analytics component");
if (process.env.VITE_GA_MEASUREMENT_ID && !hasGa4Loader) fail("configured GA4 loader not present in production bundle");
if (process.exitCode) process.exit(process.exitCode);
console.log("SEO output validation passed: metadata, JSON-LD, GA4 loader, robots, sitemap and llms.txt.");
