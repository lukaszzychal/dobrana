// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// SEO/GEO/AI-SEO are PREPARED and switched on by a flag (Portfolio360 docs/SEO-GEO.md).
// Indexing is OFF by default (demo with fictional data).
const allowIndexing = process.env.ALLOW_INDEXING === "true";
const site = process.env.SITE_URL ?? "https://dobrana.example.dev";

export default defineConfig({
  site,
  trailingSlash: "always",
  integrations: allowIndexing ? [sitemap()] : [],
  // Skrypty zawsze jako osobne pliki (CSP script-src 'self' blokuje inline).
  vite: { build: { assetsInlineLimit: 0 } },
  build: { inlineStylesheets: "always" },
});
