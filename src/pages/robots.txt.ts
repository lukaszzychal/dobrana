import type { APIRoute } from "astro";
import { allowIndexing, siteUrl } from "../config";

// The AI crawler policy is a deliberate choice (Portfolio360 docs/SEO-GEO.md). With ALLOW_INDEXING=true:
// search and citation allowed; training: the author's decision.
export const GET: APIRoute = () => {
  const body = allowIndexing
    ? ["User-agent: *", "Allow: /", "", `Sitemap: ${new URL("/sitemap-index.xml", siteUrl)}`, ""].join("\n")
    : ["User-agent: *", "Disallow: /", ""].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
