// Path K hub "Dobrana: from a business card to SaaS". Fictional company, demo; no real data.
export type Lang = "pl" | "en";
export const siteUrl = process.env.SITE_URL ?? "https://dobrana.lukaszzychal.dev";
export const K1_URL = "https://dobrana-wizytowka.lukaszzychal.dev/";
export const K2_URL = "https://dobrana-zamowienia.lukaszzychal.dev/";
export const K3_URL = "https://dobrana-panel.lukaszzychal.dev/";
export const K4_URL = "https://dobrana-studio.lukaszzychal.dev/";
export const paths: Record<Lang, string> = { pl: "/", en: "/en/" };

export type Stage = { n: string; title: string; stack: string; text: string; status: "live" | "planned"; href?: string; cta?: string };

const stagesPl: Stage[] = [
  { n: "01", title: "Wizytówka z kreatorem bukietu", stack: "Astro, TypeScript, Vitest", text: "Strona kwiaciarni z kreatorem: cztery pytania (dla kogo, okazja, nastrój, budżet) i trafiony bukiet z podpowiedzią na bilecik. Dopasowanie to testowana funkcja, a zamówienie to gotowa wiadomość. Lighthouse mobile 100/100/100 (pomiar z 2026-10-29), dostępna z klawiatury, bez cookies.", status: "live", href: K1_URL },
  { n: "02", title: "Zamówienia i dostawa", stack: "Hono, Cloudflare Workers, D1, Stripe (tryb testowy)", text: "Zamówienie bukietu z dostawą na konkretną godzinę: strefa po kodzie pocztowym, okna co 2 godziny z limitem miejsc, „zamów do 14:00, dostarczymy dziś”, płatność kartą lub BLIK-iem w trybie testowym Stripe i strona statusu zamówienia. Ceny liczy serwer, webhook ma weryfikację podpisu.", status: "live", href: K2_URL, cta: "Zamów testowo" },
  { n: "03", title: "Panel florysty na żywo", stack: "Cloudflare Durable Objects, WebSocket, D1", text: "Florysta widzi kolejkę dnia po oknach dostawy albo tablicę etapów, przesuwa zamówienie o krok (z cofnięciem), a klient widzi zmianę na stronie statusu od razu, bez odświeżania. Tryb pokazowy: przykładowe zamówienia przesuwają się same, a własne zamówienie testowe z etapu 02 przesuwasz sam.", status: "live", href: K3_URL, cta: "Otwórz panel" },
  { n: "04", title: "Kreator jako produkt (SaaS)", stack: "Cloudflare Workers, D1, Stripe Billing (tryb testowy)", text: "Pracownia demo jednym kliknięciem: florysta poprawia bukiety, ustawia, co liczy się bardziej (podgląd wyniku na żywo), i dostaje jedną linijkę kodu z widżetem kreatora na własną stronę. Plan Pro z 14 dniami próbnymi w trybie testowym Stripe, anonimowe statystyki, dane każdej pracowni oddzielone.", status: "live", href: K4_URL, cta: "Załóż pracownię demo" },
];
const stagesEn: Stage[] = [
  { n: "01", title: "Brochure site with a bouquet builder", stack: "Astro, TypeScript, Vitest", text: "A flower shop's site with a builder: four questions (who it is for, occasion, mood, budget) and a matching bouquet with a suggested card message. The matching is a unit-tested function and the order is a ready-made message. Lighthouse mobile 100/100/100 (measured 2026-10-29), keyboard accessible, no cookies. The site itself is in Polish only.", status: "live", href: K1_URL },
  { n: "02", title: "Orders and delivery", stack: "Hono, Cloudflare Workers, D1, Stripe (test mode)", text: "Ordering a bouquet for delivery at a set time: zone from the postcode, two-hour slots with limited places, “order by 2 pm for same-day delivery”, card or BLIK payment in Stripe test mode, and an order status page. Prices are computed on the server; the webhook signature is verified. The site is in Polish only.", status: "live", href: K2_URL, cta: "Place a test order (Polish only)" },
  { n: "03", title: "Live florist dashboard", stack: "Cloudflare Durable Objects, WebSocket, D1", text: "The florist sees the day’s queue by delivery slot or a board by stage, moves an order one step (with undo), and the customer sees the change on the status page at once, without reloading. Showcase mode: sample orders move on their own, and you move your own test order from stage 02. The site is in Polish only.", status: "live", href: K3_URL, cta: "Open the dashboard (Polish only)" },
  { n: "04", title: "The builder as a product (SaaS)", stack: "Cloudflare Workers, D1, Stripe Billing (test mode)", text: "A demo studio in one click: the florist edits bouquets, sets what matters more (live preview of the result) and gets one line of code that embeds the builder widget on their own site. Pro plan with a 14-day trial in Stripe test mode, anonymous statistics, every studio's data kept separate. The site is in Polish only.", status: "live", href: K4_URL, cta: "Create a demo studio (Polish only)" },
];

const pl = {
  htmlLang: "pl",
  title: "Dobrana: od wizytówki do SaaS (demo)",
  description: "Jedna fikcyjna kwiaciarnia, cztery etapy: od strony z kreatorem bukietu po narzędzie dla florystów. Demonstracje technologii Łukasza Zychala, nie realizacje dla klientów.",
  banner: "Demo: fikcyjna firma, nie realizacja dla klienta",
  skip: "Przejdź do treści",
  eyebrow: "Dobrana",
  h1: ["Od wizytówki ", "do SaaS"],
  lead: "Jedna fikcyjna kwiaciarnia rośnie z etapu na etap. Za każdym razem inna technologia, ten sam cel: strona, która działa i da się ją utrzymać.",
  stagesTitle: "Cztery etapy",
  stagesLead: "Wszystkie cztery etapy są gotowe i można je obejrzeć.",
  live: "Gotowe",
  planned: "W planie",
  open: "Zobacz wizytówkę",
  stages: stagesPl,
  aboutTitle: "Co to jest",
  about: [
    "To demonstracje moich umiejętności na wymyślonej firmie. Nie są to realizacje dla klientów, a dane (adres, telefon, ceny) są przykładowe.",
    "Prawdziwe zrealizowane prace znajdziesz na stronie autora, w sekcji „Projekty”.",
  ],
  authorLink: "Strona autora: lukaszzychal.dev",
  authorUrl: "https://lukaszzychal.dev/pl/",
  footer: "Strona nie zbiera danych i nie używa cookies. Indeksowanie wyłączone.",
  langNav: "Wybór języka",
};
const en: typeof pl = {
  htmlLang: "en",
  title: "Dobrana: from a brochure site to SaaS (demo)",
  description: "One fictional flower shop, four stages: from a site with a bouquet builder to a tool for florists. Technology demos by Łukasz Zychal, not client work.",
  banner: "Demo: fictional company, not client work",
  skip: "Skip to content",
  eyebrow: "Dobrana",
  h1: ["From a brochure site ", "to SaaS"],
  lead: "One fictional flower shop grows from stage to stage. A different technology each time, the same goal: a site that works and can be maintained.",
  stagesTitle: "Four stages",
  stagesLead: "All four stages are done and can be viewed.",
  live: "Live",
  planned: "Planned",
  open: "View the brochure site (Polish only)",
  stages: stagesEn,
  aboutTitle: "What this is",
  about: [
    "These are demos of my skills on an invented company. They are not client projects, and the data (address, phone, prices) is sample data.",
    "My real, delivered work is on the author's site, in the “Projects” section.",
  ],
  authorLink: "Author's site: lukaszzychal.dev",
  authorUrl: "https://lukaszzychal.dev/en/",
  footer: "This site collects no data and uses no cookies. Indexing is disabled.",
  langNav: "Language",
};
export const dict = { pl, en };
