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
const verificationMatch = html.match(/<meta\s+name="go¶»§q«^