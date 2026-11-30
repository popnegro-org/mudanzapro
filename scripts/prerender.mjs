import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(rootDir, "dist");
const routes = ["/", "/calculadora", "/servicios", "/directorio", "/zonas", "/checklist", "/faq"];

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

    const cleanTemplate = te¶»§q«^