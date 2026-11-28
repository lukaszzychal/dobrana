// Fictional flower shop data (demo). No real companies, addresses, reviews or numbers.
export const allowIndexing = process.env.ALLOW_INDEXING === "true";
import { HUB_URL, stageUrl } from "../shared/stages";
export const hubUrl = HUB_URL;
// K2: ordering with delivery and test payment (separate app). Locally: ORDERS_URL=http://127.0.0.1:8787
export const ordersUrl = process.env.ORDERS_URL ?? stageUrl("K2").replace(/\/$/, "");
export const orderLink = (bouquetId: string) => `${ordersUrl}/zamowienie/nowe/?bukiet=${encodeURIComponent(bouquetId)}`;
export const siteUrl = process.env.SITE_URL ?? "https://dobrana.example.dev";

export const shop = {
  name: "Dobrana",
  city: "Warszawa",
  // Sample number and address: nothing is sent (demo). The `wa.me` format needs digits only.
  whatsapp: "48000000000",
  email: "kontakt@dobrana.example",
} as const;

export const paths = {
  home: "/",
  privacy: "/polityka-prywatnosci/",
} as const;

export const headline = "Nie musisz znać się na kwiatach. Wystarczy, że kogoś lubisz.";

export function shopJsonLd() {
  // Emitted only with ALLOW_INDEXING=true; sample data.
  return {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: shop.name,
    description: "Fikcyjna kwiaciarnia z dostawą w Warszawie: kreator dobiera bukiet do osoby i okazji (demo).",
    url: siteUrl,
    address: { "@type": "PostalAddress", addressLocality: shop.city, addressCountry: "PL" },
  };
}
