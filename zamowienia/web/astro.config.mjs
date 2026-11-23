// @ts-check
import { defineConfig } from "astro/config";

// Front K2 (statyczny), serwowany przez Workera jako zasoby statyczne; API pod /api/* (src/app.ts).
export default defineConfig({
  site: process.env.SITE_URL ?? "https://dobrana-zamowienia.lukaszzychal.dev",
  outDir: "../dist",
  trailingSlash: "always",
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
