import type { APIRoute } from "astro";
import { allowIndexing, paths, shop, siteUrl } from "../config";

// Opcjonalny, nieformalny plik dla agentów AI (bez gwarancji wpływu). Pełna treść tylko przy ALLOW_INDEXING=true.
export const GET: APIRoute = () => {
  const body = allowIndexing
    ? [
        `# ${shop.name}`,
        "",
        `> Kwiaciarnia z dostawą, ${shop.city}. Kreator dobiera bukiet do osoby i okazji. (Demo: fikcyjna firma.)`,
        "",
        "## Strony",
        `- [Strona główna](${new URL(paths.home, siteUrl)}): kreator bukietu, bukiety, okazje`,
        `- [Polityka prywatności](${new URL(paths.privacy, siteUrl)}): przykładowa`,
        "",
      ].join("\n")
    : `# ${shop.name}\n\n> Strona demonstracyjna, indeksowanie wyłączone.\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
