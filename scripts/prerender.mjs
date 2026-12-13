import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(rootDir, "dist");
const routes = ["/", "/calculadora", "/servicios", "/directorio", "/zonas", "/checklist", "/faq", "/indisponible"];

const vite = await createServer({
  configFile: join(rootDir, "vite.config.ts"),
  root: rootDir,
  appType: "custom",
  server: { middlewareMode: true },
  ssr: { noExternal: ["react-helmet-async"] },
  optimizeDeps: { noDiscovery: true, include: [] },
});

try {
  const { default: App } = await vite.ssrLoadModule("/src/App.tsx");
  const template = await readFile(join(distDir, "index.html"), "utf8");

  for (const route of routes) {
    globalThis.__MUDANZAPRO_SSR_PATH__ = route;
    const helmetContext = {};
    const appHtml = renderToString(React.createElement(App, { helmetContext }));
    const helmet = helmetContext.helmet;

    if (!helmet || !appHtml.trim()) {
      throw new Error("SSR did not produce document metadata or content for " + route);
    }

    const managedHead = [
      helmet.title.toString(),
      helmet.meta.toString(),
      helmet.link.toString(),
      helmet.script.toString(),
      helmet.style.toString(),
    ].filter(Boolean).join("\n");

    const cleanTemplate = template
      .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
      .replace(/<meta\b(?=[^>]*\bname=["'](?:description|robots|twitter:[^"']+)["'])[^>]*\/?\s*>/gi, "")
      .replace(/<meta\b(?=[^>]*\bproperty=["']og:[^"']+["'])[^>]*\/?\s*>/gi, "")
      .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*\/?\s*>/gi, "")
      .replace(/<script\b(?=[^>]*\btype=["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>/gi, "");

    if (!cleanTemplate.includes('<div id="root"></div>')) {
      throw new Error("The root mount point was not found in dist/index.html");
    }

    const html = cleanTemplate
      .replace("</head>", managedHead + "\n</head>")
      .replace('<div id="root"></div>', '<div id="root" data-prerendered="true">' + appHtml + "</div>");

    const outputPath = route === "/"
      ? join(distDir, "index.html")
      : join(distDir, route.slice(1), "index.html");
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, "utf8");
    console.log("Prerendered " + route + " (" + appHtml.length + " HTML characters)");
  }
} finally {
  delete globalThis.__MUDANZAPRO_SSR_PATH__;
  await vite.close();
}
