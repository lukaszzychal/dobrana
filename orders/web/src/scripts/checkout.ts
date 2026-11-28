// K2 order screen (mockup R2-2): delivery → recipient and card note → buyer details and payment. The API computes prices and availability.
import { dayLabel, esc, slotLabel, zl } from "./format";

type Bouquet = { id: string; name: string; price: number };
type Zone = { id: number; name: string; areas: string; priceGr: number };
type Slot = { id: string; start: number; end: number; status: "past" | "too_soon" | "full" | "last" | "free" | "closed"; left: number };

const root = document.getElementById("checkout")!;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const val = (id: string) => $<HTMLInputElement>(id).value.trim();
const catalog: Bouquet[] = JSON.parse(root.dataset.catalog ?? "[]");
const params = new URLSearchParams(location.search);
const bouquet = catalog.find((b) => b.id === params.get("bukiet")) ?? catalog.find((b) => b.id === "cieply-papier") ?? catalog[0]!;

const state: { zone: Zone | null; zip: string; day: string | null; slot: string | null; qty: number; today: string; tomorrow: string } =
  { zone: null, zip: "", day: null, slot: null, qty: 1, today: "", tomorrow: "" };

async function api<T>(path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const r = await fetch(`/api${path}`, init);
  return { status: r.status, body: (await r.json().catch(() => ({}))) as T };
}

// ---------- steps and motion (fade; disabled under reduced motion in CSS)
document.body.classList.add("m-zanikanie");
const steps = ["k1", "k2", "k3"];
let current = 0;
function go(id: string) {
  const idx = steps.indexOf(id);
  if (idx < 0) return;
  steps.forEach((s, i) => { const el = $(s); el.classList.toggle("on", i === idx); el.classList.remove("fwd", "back"); });
  if (idx !== current) $(id).classList.add(idx > current ? "fwd" : "back");
  current = idx;
  scrollTo({ top: 0 });
  $(id).querySelector<HTMLElement>("h1,h2")?.setAttribute("tabindex", "-1");
  $(id).querySelector<HTMLElement>("h1,h2")?.focus({ preventScroll: true });
  render();
}
document.querySelectorAll<HTMLElement>("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go!)));
$("back1").setAttribute("href", `/`);
$("changeZip").addEventListener("click", (e) => { e.preventDefault(); go("k1"); $("zip").focus(); });

// ---------- summary (display only; the binding amount comes from the server)
function totals() {
  const items = bouquet.price * 100 * state.qty;
  const delivery = state.zone?.priceGr ?? 0;
  return { items, delivery, total: items + delivery };
}
function summaryHtml() {
  const t = totals();
  return `<div class="line"><span>${esc(bouquet.name)} × ${state.qty}</span><span>${zl(t.items)}</span></div>` +
    (state.zone
      ? `<div class="line"><span>Dostawa, ${esc(state.zone.name.toLowerCase())}${state.slot ? ", " + slotLabel(state.slot) : ""}</span><span>${zl(t.delivery)}</span></div>`
      : `<div class="line muted"><span>Dostawa</span><span>cena po podaniu kodu</span></div>`) +
    `<div class="line sum"><span>${state.zone ? "Razem" : "Razem bez dostawy"}</span><span>${zl(t.total)}</span></div>`;
}
function render() {
  const t = totals();
  document.querySelectorAll("[data-chip]").forEach((e) => (e.textContent = `${bouquet.name} × ${state.qty}${state.slot ? " · " + slotLabel(state.slot) : ""}`));
  document.querySelectorAll("[data-total]").forEach((e) => (e.textContent = zl(t.total)));
  $("sum").innerHTML = summaryHtml() + `<div class="qty" aria-label="Ilość bukietów"><button type="button" data-q="-1" aria-label="Mniej">−</button><span>${state.qty}</span><button type="button" data-q="1" aria-label="Więcej">+</button></div>`;
  document.querySelector("[data-sum]")!.innerHTML = summaryHtml();
  const to = val("recipientName");
  document.querySelector("[data-to]")!.textContent = `Dla: ${to || "imię odbiorcy (krok 2)"}`;
  (document.querySelector("[data-msghint]") as HTMLElement).hidden = current === 1; // in step 2 the card note field is right there
  document.querySelector("[data-msg]")!.textContent = `„${val("note")}”`;
  const addr = [val("street"), val("flat")].filter(Boolean).join("/");
  document.querySelector("[data-when]")!.textContent = state.slot ? `Dostawa ${slotLabel(state.slot)}${addr ? " · " + addr + ", Warszawa" : ""}` : "Wybierz dzień i godzinę dostawy.";
  $<HTMLInputElement>("zipro").value = state.zip ? `${state.zip} Warszawa` : "";
  $<HTMLButtonElement>("next1").disabled = !(state.zone && state.slot);
  // Why "Next" is disabled: one sentence instead of a greyed-out button with no explanation.
  const raw = val("zip");
  $("why1").textContent = state.zone && state.slot ? ""
    : !raw ? "Wpisz kod pocztowy odbiorcy, żeby przejść dalej."
    : !state.zone ? "Wpisz kod ze strefy dostawy, żeby przejść dalej."
    : "Wybierz godzinę dostawy, żeby przejść dalej.";
  $<HTMLButtonElement>("pay").textContent = `Zapłać testowo ${zl(t.total)}`;
}
$("sum").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-q]");
  if (!b) return;
  state.qty = Math.min(10, Math.max(1, state.qty + Number(b.dataset.q)));
  render();
});
["recipientName", "note", "street", "flat"].forEach((id) => $(id).addEventListener("input", render));

// ---------- step 1: zone, days, slots
let zipTimer = 0;
$("zip").addEventListener("input", () => {
  clearTimeout(zipTimer);
  zipTimer = window.setTimeout(checkZip, 250);
});
async function checkZip() {
  const raw = val("zip");
  const z = $("zone"), e = $("e-zip");
  state.zone = null; z.hidden = true; e.hidden = true; $("f-zip").classList.remove("bad");
  if (!/^\d{2}-?\d{3}$/.test(raw)) { render(); return; }
  const r = await api<{ zip: string; zone: Zone | null; message?: string }>(`/zone?zip=${encodeURIComponent(raw)}`);
  if (r.status === 200 && r.body.zone) {
    state.zone = r.body.zone; state.zip = r.body.zip;
    z.className = "zone"; z.innerHTML = `<b>${esc(r.body.zone.name)}</b> ${esc(r.body.zone.areas)} · dostawa ${zl(r.body.zone.priceGr)}`; z.hidden = false;
  } else {
    z.className = "zone out"; z.textContent = r.body.message ?? "Nieprawidłowy kod pocztowy."; z.hidden = false;
  }
  render();
}
async function loadDays() {
  const r = await api<{ days: string[]; minutesToCutoff: number | null }>("/days");
  const now = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Warsaw" }).format(new Date());
  state.today = now;
  const t = new Date(`${now}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + 1); state.tomorrow = t.toISOString().slice(0, 10);
  const m = r.body.minutesToCutoff;
  $("cutoff").hidden = false;
  $("cutoffText").innerHTML = m !== null
    ? `Zamów w ciągu <b>${m >= 60 ? Math.floor(m / 60) + " godz. " : ""}${m % 60} min</b>, a dostarczymy <b>dziś</b>.`
    : `Na dziś już nie zdążymy. Najbliższa dostawa: <b>${r.body.days[0] ? dayLabel(r.body.days[0], state.today, state.tomorrow).toLowerCase() : "wkrótce"}</b>.`;
  $("days").innerHTML = r.body.days.map((d) => `<button class="day" type="button" role="radio" aria-checked="false" data-day="${d}"><b>${dayLabel(d, state.today, state.tomorrow)}</b><span>${d.slice(8, 10)}.${d.slice(5, 7)}</span></button>`).join("");
  const first = r.body.days[0];
  if (first) await pickDay(first);
}
$("days").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>("[data-day]");
  if (b) void pickDay(b.dataset.day!);
});
async function pickDay(day: string) {
  state.day = day; state.slot = null;
  document.querySelectorAll<HTMLElement>("[data-day]").forEach((b) => { const on = b.dataset.day === day; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); });
  $("slots").innerHTML = `<p class="hint">Sprawdzamy wolne godziny…</p>`;
  const r = await api<{ slots: Slot[] }>(`/slots?date=${day}`);
  const txt: Record<Slot["status"], (s: Slot) => string> = { past: () => "minęło", too_soon: () => "nie zdążymy", full: () => "pełne", closed: () => "zamknięte", last: (s) => s.left === 1 ? "ostatnie miejsce" : `ostatnie ${s.left} miejsca`, free: () => "wolne" };
  $("slots").innerHTML = (r.body.slots ?? []).map((s) => {
    const ok = s.status === "free" || s.status === "last";
    return `<button class="slot${ok ? "" : " off"}" type="button" role="radio" aria-checked="false" data-slot="${s.id}"${ok ? "" : " disabled"}><b>${s.start}–${s.end}</b><span>${txt[s.status](s)}</span></button>`;
  }).join("");
  const firstFree = (r.body.slots ?? []).find((s) => s.status === "free" || s.status === "last");
  if (firstFree) pickSlot(firstFree.id);
  render();
}
$("slots").addEventListener("click", (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-slot]");
  if (b && !b.disabled) pickSlot(b.dataset.slot!);
});
function pickSlot(id: string) {
  state.slot = id; $("e-slot").hidden = true;
  document.querySelectorAll<HTMLElement>("[data-slot]").forEach((b) => { const on = b.dataset.slot === id; b.classList.toggle("on", on); b.setAttribute("aria-checked", String(on)); });
  render();
}
$("next1").addEventListener("click", () => go("k2"));

// ---------- field errors (same keys as server-side validation)
const FIELD_STEP: Record<string, string> = { zip: "k1", slot: "k1", items: "k1", recipientName: "k2", recipientPhone: "k2", street: "k2", flat: "k2", notes: "k2", note: "k2", buyerName: "k3", buyerEmail: "k3", buyerPhone: "k3", consent: "k3" };
function clearErrors() {
  document.querySelectorAll(".field.bad").forEach((f) => f.classList.remove("bad"));
  document.querySelectorAll<HTMLElement>(".field .err").forEach((e) => (e.hidden = true));
  $("e-slot").hidden = true; $("payErr").hidden = true;
}
function showErrors(errors: Record<string, string>) {
  let target = "k3";
  for (const [k, msg] of Object.entries(errors)) {
    const step = FIELD_STEP[k] ?? "k3";
    if (steps.indexOf(step) < steps.indexOf(target)) target = step;
    if (k === "slot" || k === "items") { $("e-slot").textContent = msg; $("e-slot").hidden = false; continue; }
    const f = document.getElementById(`f-${k}`);
    const e = f?.querySelector<HTMLElement>(".err");
    if (f && e) { f.classList.add("bad"); e.textContent = msg; e.hidden = false; }
  }
  go(target);
}
const required2: [string, string][] = [["recipientName", "Podaj imię odbiorcy."], ["recipientPhone", "Podaj telefon odbiorcy."], ["street", "Podaj ulicę i numer."], ["note", "Napisz treść bileciku."]];
$("next2").addEventListener("click", () => {
  clearErrors();
  const errs = Object.fromEntries(required2.filter(([id]) => !val(id)));
  if (Object.keys(errs).length) showErrors(errs); else go("k3");
});

// ---------- payment: create the order on the server, then redirect to Stripe
$("pay").addEventListener("click", async () => {
  clearErrors();
  const pay = $<HTMLButtonElement>("pay");
  pay.classList.add("busy"); pay.textContent = "Przygotowujemy płatność…";
  const body = {
    items: [{ bouquetId: bouquet.id, qty: state.qty }], zip: state.zip, slot: state.slot ?? "",
    recipient: { name: val("recipientName"), phone: val("recipientPhone"), street: val("street"), flat: val("flat"), notes: val("notes"), surprise: $<HTMLInputElement>("surprise").checked },
    note: val("note"), buyer: { name: val("buyerName"), email: val("buyerEmail"), phone: val("buyerPhone") }, consent: $<HTMLInputElement>("consent").checked,
  };
  try {
    const r = await api<{ checkoutUrl?: string; errors?: Record<string, string>; error?: string }>("/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (r.status === 201 && r.body.checkoutUrl) { location.href = r.body.checkoutUrl; return; }
    if (r.status === 409) { await pickDay(state.day ?? state.today); }
    if (r.body.errors) showErrors(r.body.errors);
    else { $("payErr").textContent = r.body.error ?? "Coś poszło nie tak. Spróbuj ponownie."; $("payErr").hidden = false; }
  } catch {
    $("payErr").textContent = "Brak połączenia. Sprawdź internet i spróbuj ponownie."; $("payErr").hidden = false;
  } finally {
    pay.classList.remove("busy"); render();
  }
});

// Card note from the K1 builder (?bilecik=), trimmed like the server-side validation.
const fromK1 = params.get("bilecik")?.trim();
if (fromK1) $<HTMLTextAreaElement>("note").value = fromK1.slice(0, 200);

render();
loadDays().catch(() => { $("fatal").textContent = "Nie udało się pobrać terminów dostawy. Odśwież stronę."; $("fatal").hidden = false; });
