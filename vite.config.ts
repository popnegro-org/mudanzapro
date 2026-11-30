import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const verificationCode = (
    process.env.VITE_GSC_VERIFICATION_CODE ??
    env.VITE_GSC_VERIFICATION_CODE ??
    ""
  ).trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "gsc-verification-meta",
        transformIndexHtml: {
          order: "pre" as const,
          handler(html: string) {
            if (!verificationCode) {
              return html.replace(
                /\s*<meta\s+name="google-site-verification"\s+content="%VITE_GSC_VERIFICATION_CODE%"\s*\/?\s*>/i,
                "",
              );
            }

            return html.replace(
              "%VITE_GSC_VERIFICATION_CODE%",
              verificationCode,
            );
          },
        },
      },
    ],
    define: {
      "process.env.GOOGLE_MAPS_PLATFORM_KEY": JSON.stringify(process.env.GOOGLE_MAPS_PLATFORM_KEY || ""),
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== "true",
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
  };
});
