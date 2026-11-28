// @ts-check
import { defineConfig } from "astro/config";

// Path K hub: demo with fictional data, indexing off (rules: docs/DOMAINS-AND-LINKING.md).
export default defineConfig({
  site: process.env.SITE_URL ?? "https://dobrana.lukaszzychal.dev",
  trailingSlash: "always",
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
