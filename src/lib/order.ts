import type { Occasion, Who } from "./matcher";

export const WHO_LABEL: Record<Who, string> = {
  partner: "partnerki lub partnera",
  mama: "mamy lub babci",
  przyjaciolka: "bliskiej przyjaciółki",
  praca: "osoby z pracy",
};

export const OCCASION_LABEL: Record<Occasion, string> = {
  urodziny: "urodziny",
  rocznica: "rocznicę",
  randka: "randkę",
  podziekowanie: "podziękowanie",
  bez: "bez okazji",
};

export interface OrderInput {
  bouquet: { name: string; price: number };
  who?: Who;
  occasion?: Occasion;
  note: string;
}

/** Wiadomość do zamówienia (ADR 0003): czysta funkcja, jedna informacja na linię. */
export function buildOrderMessage({ bouquet, who, occasion, note }: OrderInput): string {
  const lines = [`Dzień dobry, chciałbym zamówić bukiet „${bouquet.name}” (od ${bouquet.price} zł).`];
  if (who) lines.push(`Kwiaty są dla ${WHO_LABEL[who]}.`);
  if (occasion) lines.push(`Okazja: ${OCCASION_LABEL[occasion]}.`);
  lines.push(`Bilecik: „${note}”`);
  lines.push("Proszę o informację o terminie i koszcie dostawy.");
  return lines.join("\n");
}

export function whatsappLink(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
