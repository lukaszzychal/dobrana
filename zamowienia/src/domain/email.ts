// Treść e-maila z potwierdzeniem zamówienia. W demo nic nie wysyłamy: strona statusu pokazuje podgląd tej wiadomości.
// Czysta funkcja (dane już sformatowane), żeby prawdziwa wysyłka z serwera mogła później użyć tej samej treści.
export type EmailInput = {
  number: string;
  items: readonly { name: string; qty: number }[];
  when: string; // np. „sob. 29.11, 10–12”
  recipient: string;
  total: string; // np. „189 zł”
  statusUrl: string;
};
export type Email = { from: string; subject: string; paragraphs: string[]; link: { text: string; href: string }; signature: string };

export const confirmationEmail = (o: EmailInput): Email => ({
  from: "Dobrana (demo)",
  subject: `Zamówienie ${o.number} przyjęte`,
  paragraphs: [
    "Dzień dobry,",
    `dziękujemy za zamówienie ${o.number}. Płatność dotarła, a florysta ma je już w kolejce.`,
    `Bukiet: ${o.items.map((i) => (i.qty > 1 ? `${i.name} × ${i.qty}` : i.name)).join(", ")}. Razem: ${o.total}.`,
    `Dostawa: ${o.when}, dla: ${o.recipient}.`,
    "Pod linkiem poniżej zobaczysz, na jakim etapie jest zamówienie: przyjęte, w przygotowaniu, w drodze, dostarczone.",
  ],
  link: { text: "Sprawdź status zamówienia", href: o.statusUrl },
  signature: "Pracownia Dobrana",
});
