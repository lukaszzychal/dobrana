// Dane fikcyjnej kwiaciarni (demo). Żadnych prawdziwych firm, adresów, opinii ani numerów.
export const allowIndexing = process.env.ALLOW_INDEXING === "true";
export const hubUrl = "https://dobrana.lukaszzychal.dev/";
// K2: zamówienie z dostawą i płatnością testową (osobna aplikacja). Lokalnie: ORDERS_URL=http://127.0.0.1:8787
export const ordersUrl = process.env.ORDERS_URL ?? "https://dobrana-zamowienia.lukaszzychal.dev";
export const orderLink = (bouquetId: string) => `${ordersUrl}/zamowienie/nowe/?bukiet=${encodeURIComponent(bouquetId)}`;
export const siteUrl = process.env.SITE_URL ?? "https://dobrana.example.dev";

export const shop = {
  name: "Dobrana",
  city: "Warszawa",
  // Przykładowy numer i adres: nic nie zostanie wysłane (demo). Format `wa.me` wymaga samych cyfr.
  whatsapp: "48000000000",
  email: "kontakt@dobrana.example",
} as const;

export const paths = {
  home: "/",
  privacy: "/polityka-prywatnosci/",
} as const;

export const headline = "Nie musisz znać się na kwiatach. Wystarczy, że kogoś lubisz.";

export function shopJsonLd() {
  // Emitowane tylko przy ALLOW_INDEXING=true; dane przykładowe.
  return {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: shop.name,
    description: "Fikcyjna kwiaciarnia z dostawą w Warszawie: kreator dobiera bukiet do osoby i okazji (demo).",
    url: siteUrl,
    address: { "@type": "PostalAddress", addressLocality: shop.city, addressCountry: "PL" },
  };
}
