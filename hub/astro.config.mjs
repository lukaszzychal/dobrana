// @ts-check
import { defineConfig } from "astro/config";

// Hub ścieżki K: demo z fikcyjnymi danymi, indeksowanie wyłączone (zasady: docs/DOMAINS-AND-LINKING.md).
export default defineConfig({
  site: process.env.SITE_URL ?? "https://dobrana.lukaszzychal.dev",
  trailingSlash: "always",
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
