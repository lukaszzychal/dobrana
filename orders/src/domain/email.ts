// Order confirmation e-mail content. The demo sends nothing: the status page shows a preview of this message.
// Pure function (data already formatted) so real sending from the server can reuse the same content later.
export type EmailInput = {
  number: string;
  items: readonly { name: string; qty: number }[];
  when: string; // e.g. "sob. 29.11, 10–12"
  recipient: string;
  total: string; // e.g. "189 zł"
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
