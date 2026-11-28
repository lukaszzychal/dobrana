import type { Occasion } from "./matcher";

/** Card note suggestions per occasion (drafts for the author to pick and edit). */
export const NOTES: Record<Occasion, readonly string[]> = {
  urodziny: ["Wszystkiego dobrego, niech ten rok będzie lekki.", "Urodzinowe życzenia i trochę kwiatów od serca.", "Żeby cały rok pachniał tak jak ten bukiet."],
  rocznica: ["Dobrze, że jesteśmy razem.", "Za każdy wspólny rok. Dziękuję.", "Kocham Cię tak samo jak pierwszego dnia."],
  randka: ["Do zobaczenia wieczorem.", "Cieszę się na dzisiaj.", "Zaczynamy?"],
  podziekowanie: ["Dziękuję za wszystko, co dla mnie zrobiłeś.", "Dziękuję. To dużo dla mnie znaczyło.", "Dziękuję za pomoc i życzliwość."],
  bez: ["Bo o Tobie pomyślałem.", "Dobrze, że jesteś.", "Bez powodu, po prostu dla Ciebie."],
};

export function noteFor(occasion: Occasion | undefined, index: number): string {
  const list = NOTES[occasion ?? "bez"];
  return list[((index % list.length) + list.length) % list.length];
}
