// Walidacja danych zamówienia z formularza (bez zewnętrznych bibliotek). Zwraca dane albo listę błędów pól.

export type OrderInput = {
  items: { bouquetId: string; qty: number }[];
  zip: string;
  slot: string;
  recipient: { name: string; phone: string; street: string; flat?: string; notes?: string; surprise: boolean };
  note: string;
  buyer: { name: string; email: string; phone: string };
  consent: true;
};

type Errors = Record<string, string>;
const str = (v: unknown, min: number, max: number): string | null => {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t.length >= min && t.length <= max ? t : null;
};
const phone = (v: unknown): string | null => {
  if (typeof v !== "string") return null;
  const d = v.replace(/[\s-]/g, "").replace(/^\+48/, "");
  return /^\d{9}$/.test(d) ? d : null;
};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateOrder(body: unknown): { ok: true; value: OrderInput } | { ok: false; errors: Errors } {
  const e: Errors = {};
  const b = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const r = (typeof b.recipient === "object" && b.recipient !== null ? b.recipient : {}) as Record<string, unknown>;
  const u = (typeof b.buyer === "object" && b.buyer !== null ? b.buyer : {}) as Record<string, unknown>;

  const items = Array.isArray(b.items) ? b.items : [];
  const parsedItems = items.map((i) => {
    const o = (typeof i === "object" && i !== null ? i : {}) as Record<string, unknown>;
    return { bouquetId: String(o.bouquetId ?? ""), qty: Number(o.qty) };
  });
  if (parsedItems.length === 0 || parsedItems.length > 5) e.items = "Koszyk musi mieć od 1 do 5 pozycji.";

  const zip = str(b.zip, 5, 6); if (!zip) e.zip = "Podaj kod pocztowy.";
  const slot = str(b.slot, 13, 13); if (!slot) e.slot = "Wybierz okno dostawy.";
  const rName = str(r.name, 1, 60); if (!rName) e.recipientName = "Podaj imię odbiorcy.";
  const rPhone = phone(r.phone); if (!rPhone) e.recipientPhone = "Podaj 9-cyfrowy telefon odbiorcy.";
  const street = str(r.street, 3, 80); if (!street) e.street = "Podaj ulicę i numer.";
  const flat = r.flat === undefined || r.flat === "" ? undefined : str(r.flat, 1, 10); if (flat === null) e.flat = "Numer mieszkania jest za długi.";
  const notes = r.notes === undefined || r.notes === "" ? undefined : str(r.notes, 1, 200); if (notes === null) e.notes = "Uwagi mogą mieć do 200 znaków.";
  const note = str(b.note, 1, 200); if (!note) e.note = "Bilecik: od 1 do 200 znaków.";
  const bName = str(u.name, 3, 80); if (!bName) e.buyerName = "Podaj imię i nazwisko.";
  const email = str(u.email, 5, 120); if (!email || !EMAIL.test(email)) e.buyerEmail = "Podaj poprawny e-mail.";
  const bPhone = phone(u.phone); if (!bPhone) e.buyerPhone = "Podaj 9-cyfrowy telefon.";
  if (b.consent !== true) e.consent = "Zaakceptuj regulamin.";

  if (Object.keys(e).length > 0) return { ok: false, errors: e };
  return {
    ok: true,
    value: {
      items: parsedItems, zip: zip!, slot: slot!,
      recipient: { name: rName!, phone: rPhone!, street: street!, ...(flat ? { flat } : {}), ...(notes ? { notes } : {}), surprise: r.surprise === true },
      note: note!, buyer: { name: bName!, email: email!, phone: bPhone! }, consent: true,
    },
  };
}
