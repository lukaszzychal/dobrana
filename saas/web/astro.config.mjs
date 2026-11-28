// @ts-check
import { defineConfig } from "astro/config";

// K4 studio front (static), served by the Worker as static assets; API under /api/* (src/app.ts).
export default defineConfig({
  site: process.env.SITE_URL ?? "https://dobrana-studio.lukaszzychal.dev",
  outDir: "../dist",
  trailingSlash: "always",
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
