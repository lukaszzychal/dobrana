// Hub ścieżki K „Dobrana: od wizytówki do SaaS”. Fikcyjna firma, demo; żadnych prawdziwych danych.
export const siteUrl = process.env.SITE_URL ?? "https://dobrana.lukaszzychal.dev";
export const authorUrl = "https://lukaszzychal.dev/pl/";

export type Stage = { n: string; title: string; stack: string; text: string; status: "live" | "planned"; href?: string };

export const stages: Stage[] = [
  { n: "01", title: "Wizytówka z kreatorem bukietu", stack: "Astro, TypeScript, Vitest", text: "Strona kwiaciarni z kreatorem: cztery pytania (dla kogo, okazja, nastrój, budżet) i trafiony bukiet z podpowiedzią na bilecik. Dopasowanie to testowana funkcja, a zamówienie to gotowa wiadomość. Lighthouse mobile 100/100/100 (pomiar z 2026-10-29), dostępna z klawiatury, bez cookies.", status: "live", href: "https://dobrana-wizytowka.lukaszzychal.dev/" },
  { n: "02", title: "Zamówienia i dostawa", stack: "Backend do decyzji, płatność w trybie testowym", text: "Koszyk, sloty dostawy z godziną „zamów do 14:00”, strefy dostawy. Płatności tylko w sandboxie.", status: "planned" },
  { n: "03", title: "Panel florysty na żywo", stack: "Czas rzeczywisty", text: "Kolejka zamówień i statusy na żywo, podgląd statusu dla klienta.", status: "planned" },
  { n: "04", title: "Kreator jako produkt (SaaS)", stack: "Wiele florystów w jednym systemie", text: "Florysta wgrywa swoje bukiety i reguły, a na własną stronę dostaje widżet kreatora. Abonament w trybie testowym.", status: "planned" },
];

export const text = {
  title: "Dobrana: od wizytówki do SaaS (demo)",
  description: "Jedna fikcyjna kwiaciarnia, cztery etapy: od strony z kreatorem bukietu po narzędzie dla florystów. Demonstracje technologii Łukasza Zychala, nie realizacje dla klientów.",
  banner: "Demo: fikcyjna firma, nie realizacja dla klienta",
};
