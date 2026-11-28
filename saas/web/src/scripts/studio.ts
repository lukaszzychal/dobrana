// Studio workspace (K4): launch checklist (C) and workshop (B) with a live preview computed by the K1 engine.
// State always comes from the API; the preview recomputes locally on every change, before saving.
import { rank, type Answers, type Bouquet as EngineBouquet } from "../../../../src/lib/matcher";
import { STEPS as QUIZ } from "../../../../src/lib/quiz";
import { GALLERY } from "../../../src/domain/bouquet";
import { TEST_CARD_HINT } from "../../../src/domain/plans";
import { STEPS, type Onboarding, type Step } from "../../../src/domain/onboarding";
import { toEngine, WEIGHT_MAX, type StudioWeights } from "../../../src/domain/weights";
import { api, readKey, studioLink } from "./api";

type Bouquet = { id: string; name: string; price: number; description: string; image: string; who: string[]; occasions: string[]; moods: string[]; hidden: boolean };
type Studio = { name: string; plan: "free" | "pro"; publicId: string; expiresAt: string; weights: StudioWeights; onboarding: Onboarding; launched: boolean; limits: { bouquets: number }; bouquets: Bouquet[]; subscription: { status: string | null; trialEndsAt: string | null; portal: boolean } };

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
const STEP_TEXT: Record<Step, [string, string, string]> = {
  bouquets: ["Bukiety", "8 bukietów z przykładu. Popraw ceny, opisy i zdjęcia albo dodaj własne.", "Przejrzyj bukiety"],
  weights: ["Dopasowanie", "Ustaw, co liczy się bardziej: dla kogo, okazja, nastrój czy budżet.", "Ustaw wagi"],
  widget: ["Widżet", "Skopiuj jedną linijkę kodu na swoją stronę.", "Pokaż kod"],
  plan: ["Plan", "Darmowy: do 8 bukietów i znak „Dobrana Studio” w widżecie. Pro: bez limitu i bez znaku, 49 zł/mies., pierwsze 14 dni za darmo (płatność testowa).", "Zostaję przy darmowym"],
};
const AXIS_LABEL: Record<keyof StudioWeights, string> = { who: "Dla kogo", occasion: "Okazja", mood: "Nastrój", budget: "Budżet" };
const TAGS = [["who", "Dla kogo"], ["occasions", "Okazja"], ["moods", "Nastrój"]] as const;
const quizOptions = (axis: "who" | "occasion" | "mood" | "budget") => QUIZ.find((s) => s.key === axis)?.options ?? [];

const key = readKey();
let studio: Studio | null = null;
let selected = "";
let view: "steps" | "workshop" = "steps";
let tab: "bouquets" | "weights" | "widget" | "stats" = "bouquets";
let weights: StudioWeights = { who: 2, occasion: 3, mood: 2, budget: 3 };
const sample: Answers = { who: "mama", occasion: "urodziny", mood: "radosny", budget: "low" };

function toast(text: string) {
  const t = $("toast"); t.textContent = text; t.hidden = false;
  window.setTimeout(() => { t.hidden = true; }, 3500);
}
function fail(text: string) { $("loading").hidden = true; const f = $("fatal"); f.innerHTML = text; f.hidden = false; }

async function load() {
  if (!key) { fail('Nie znaleziono klucza pracowni w tej przeglądarce. <a href="/">Załóż nową pracownię demo</a> albo otwórz zapisany link.'); return; }
  const r = await api<Studio>(key, "/studio");
  if (r.status === 401) { fail('Ta pracownia wygasła albo link jest nieprawidłowy. <a href="/">Załóż nową pracownię demo</a>.'); return; }
  if (r.status !== 200) { fail("Nie udało się wczytać pracowni. Odśwież stronę za chwilę."); return; }
  studio = r.body;
  weights = { ...studio.weights };
  if (!selected || !studio.bouquets.some((b) => b.id === selected)) selected = studio.bouquets[0]?.id ?? "";
  $("loading").hidden = true;
  render();
}

// ---------- Render ----------
function render() {
  if (!studio) return;
  const s = studio;
  const done = STEPS.filter((st) => s.onboarding[st]).length;
  $("wsName").textContent = `Pracownia demo · plan ${s.plan === "free" ? "darmowy" : "Pro"} · ważna do ${new Date(s.expiresAt).toLocaleDateString("pl-PL")}`;
  $("steps").hidden = view !== "steps";
  $("workshop").hidden = view !== "workshop";
  $("prog").setAttribute("aria-valuenow", String(done));
  ($("prog").firstElementChild as HTMLElement).style.width = `${(done / STEPS.length) * 100}%`;
  $("stepList").innerHTML = STEPS.map((st, i) => {
    const [t, d, a] = STEP_TEXT[st];
    const actions = st !== "plan" ? `<button class="s-link" type="button" data-step="${st}">${a}</button>`
      : s.plan === "pro" ? `<p class="hint"><b>Plan Pro</b>${s.subscription.status === "trialing" && s.subscription.trialEndsAt ? `, okres próbny do ${new Date(s.subscription.trialEndsAt).toLocaleDateString("pl-PL")}` : ""}.</p>${s.subscription.portal ? '<button class="s-link" type="button" data-billing="portal">Zarządzaj subskrypcją</button>' : ""}`
      : `<p class="s-testcard">${esc(TEST_CARD_HINT)}</p><div class="s-actions"><button class="btn" type="button" data-billing="checkout">Wypróbuj Pro przez 14 dni</button><button class="s-link" type="button" data-step="plan">${a}</button></div>`;
    return `<li class="s-step${s.onboarding[st] ? " done" : ""}"><span class="n" aria-hidden="true">${s.onboarding[st] ? "✓" : i + 1}</span><div><h2>${t}${s.onboarding[st] ? '<span class="sr-only"> (gotowe)</span>' : ""}</h2><p class="hint">${d}</p>${actions}</div></li>`;
  }).join("");
  $<HTMLInputElement>("keyLink").value = key ? studioLink(key) : "";
  $("toSteps").textContent = s.launched ? "Kroki uruchomienia ✓" : `${done} z 4 kroków gotowe`;
  document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === tab)));
  for (const t of ["bouquets", "weights", "widget", "stats"] as const) $(`tab-${t}`).hidden = tab !== t;
  if (tab === "stats") void loadStats();
  renderBouquets();
  renderRanges();
  $("snippet").textContent = `<script src="${location.origin}/w.js"\n        data-studio="${s.publicId}" data-order-url="/kontakt" async></script>`;
  $<HTMLAnchorElement>("sampleLink").href = `/przyklad/?s=${s.publicId}`;
  renderPreview();
}

function renderBouquets() {
  const s = studio!;
  $("chips").innerHTML = s.bouquets.map((b) => `<button type="button" class="s-chip${b.id === selected ? " on" : ""}${b.hidden ? " off" : ""}" data-pick="${b.id}" aria-pressed="${b.id === selected}"><img src="/img/${esc(b.image)}.webp" alt="" width="36" height="44">${esc(b.name)}${b.hidden ? ' <span class="hint">(ukryty)</span>' : ""}</button>`).join("");
  const b = s.bouquets.find((x) => x.id === selected);
  $("editor").hidden = !b;
  $("add").textContent = s.bouquets.length >= s.limits.bouquets ? `Dodaj bukiet (limit planu: ${s.limits.bouquets})` : "Dodaj bukiet";
  if (!b) return;
  $("edLabel").textContent = `Edycja bukietu: ${b.name}`;
  $<HTMLInputElement>("fName").value = b.name;
  $<HTMLInputElement>("fPrice").value = String(b.price);
  $<HTMLTextAreaElement>("fDesc").value = b.description;
  $("gallery").innerHTML = GALLERY.map((g, i) => `<label class="s-pic"><input type="radio" name="img" value="${g}"${g === b.image ? " checked" : ""}><img src="/img/${g}.webp" alt="Zdjęcie ${i + 1}" width="64" height="80"></label>`).join("");
  $("tagGroups").innerHTML = TAGS.map(([field, label]) => {
    const axis = field === "occasions" ? "occasion" : field === "moods" ? "mood" : "who";
    return `<fieldset class="s-tags"><legend class="label">${label}</legend>${quizOptions(axis).map((o) => `<label><input type="checkbox" name="${field}" value="${o.value}"${(b[field] as string[]).includes(o.value) ? " checked" : ""}> ${esc(o.label)}</label>`).join("")}<p class="err" hidden></p></fieldset>`;
  }).join("");
  $("hide").textContent = b.hidden ? "Pokaż w kreatorze" : "Ukryj w kreatorze";
  $("edErr").hidden = true;
}

function renderRanges() {
  $("ranges").innerHTML = (Object.keys(AXIS_LABEL) as (keyof StudioWeights)[]).map((k) =>
    `<div class="s-range"><label for="w-${k}">${AXIS_LABEL[k]}</label><input id="w-${k}" type="range" min="0" max="${WEIGHT_MAX}" step="1" value="${weights[k]}" data-w="${k}"><output for="w-${k}">${weights[k]}</output></div>`).join("");
}

function renderPreview() {
  const s = studio!;
  $("sample").innerHTML = (["who", "occasion", "mood", "budget"] as const).map((axis) =>
    `<label><span class="sr-only">${AXIS_LABEL[axis]}</span><select data-sample="${axis}">${quizOptions(axis).map((o) => `<option value="${o.value}"${sample[axis] === o.value ? " selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>`).join("");
  const visible: EngineBouquet[] = s.bouquets.filter((b) => !b.hidden).map((b) => ({ ...b, alt: "" }) as unknown as EngineBouquet);
  const ranked = rank(visible, sample, toEngine(weights));
  const top = ranked[0];
  $<HTMLImageElement>("pvImg").src = top ? `/img/${top.bouquet.image}.webp` : "";
  $("pvName").textContent = top ? `${top.bouquet.name} · ${top.bouquet.price} zł` : "Brak widocznych bukietów";
  $("rank").innerHTML = ranked.slice(0, 3).map((r) => `<li><span>${esc(r.bouquet.name)}</span><b>${r.score} pkt</b></li>`).join("");
}

// ---------- Actions ----------
function readForm() {
  const checked = (name: string) => [...document.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)].map((i) => i.value);
  return {
    name: $<HTMLInputElement>("fName").value, price: Number($<HTMLInputElement>("fPrice").value),
    description: $<HTMLTextAreaElement>("fDesc").value, image: document.querySelector<HTMLInputElement>('input[name="img"]:checked')?.value ?? "",
    who: checked("who"), occasions: checked("occasions"), moods: checked("moods"),
  };
}
function showErrors(errors: Record<string, string>) {
  const map: Record<string, HTMLElement | null> = { name: $("fName").parentElement, price: $("fPrice").parentElement };
  for (const [field, msg] of Object.entries(errors)) {
    const box = map[field] ?? document.querySelector(`input[name="${field}"]`)?.closest("fieldset") ?? null;
    const p = box?.querySelector<HTMLElement>(".err");
    if (p) { p.textContent = msg; p.hidden = false; }
  }
  $("edErr").textContent = "Popraw zaznaczone pola."; $("edErr").hidden = false;
}

async function save(e: Event) {
  e.preventDefault();
  if (!key || !selected) return;
  document.querySelectorAll<HTMLElement>("#editor .err").forEach((p) => { p.hidden = true; });
  const r = await api<{ errors?: Record<string, string>; error?: string }>(key, `/studio/bouquets/${selected}`, { method: "PUT", body: JSON.stringify(readForm()) });
  if (r.status === 422 && r.body.errors) { showErrors(r.body.errors); return; }
  if (r.status !== 200) { toast(r.body.error ?? "Nie udało się zapisać."); return; }
  toast("Zapisano bukiet."); await load();
}
async function add() {
  if (!key || !studio) return;
  const base = studio.bouquets.find((b) => b.id === selected) ?? studio.bouquets[0];
  const body = { name: "Nowy bukiet", price: 199, description: "", image: GALLERY[0] ?? "", who: base?.who ?? ["mama"], occasions: base?.occasions ?? ["bez"], moods: base?.moods ?? ["radosny"] };
  const r = await api<{ id?: string; error?: string }>(key, "/studio/bouquets", { method: "POST", body: JSON.stringify(body) });
  if (r.status === 403) { toast(r.body.error ?? "Limit planu."); return; }
  if (r.status !== 201 || !r.body.id) { toast(r.body.error ?? "Nie udało się dodać bukietu."); return; }
  selected = r.body.id; toast("Dodano bukiet. Uzupełnij nazwę i cenę."); await load();
}
async function toggleHidden() {
  const b = studio?.bouquets.find((x) => x.id === selected);
  if (!key || !b) return;
  await api(key, `/studio/bouquets/${b.id}/visibility`, { method: "PATCH", body: JSON.stringify({ hidden: !b.hidden }) });
  await load();
}
async function remove() {
  if (!key || !selected || !studio) return;
  if (studio.bouquets.length <= 1) { toast("Zostaw co najmniej jeden bukiet."); return; }
  await api(key, `/studio/bouquets/${selected}`, { method: "DELETE" });
  selected = ""; toast("Usunięto bukiet."); await load();
}
async function saveWeights(e: Event) {
  e.preventDefault();
  if (!key) return;
  const r = await api<{ error?: string }>(key, "/studio/weights", { method: "PUT", body: JSON.stringify(weights) });
  $("wSaved").textContent = r.status === 200 ? "Zapisano wagi. Widżet używa ich od razu." : (r.body.error ?? "Nie udało się zapisać wag.");
  if (r.status === 200) await load();
}
type Stats = { days: number; starts: number; finishes: number; completion: number; top: { bouquet: string; wins: number }[] };
async function loadStats() {
  if (!key) return;
  const box = $("stats");
  const r = await api<Stats & { code?: string; error?: string }>(key, "/studio/stats");
  if (r.status === 403) {
    box.innerHTML = `<p>Statystyki są w planie Pro. Zbieramy je już teraz, więc po przejściu na Pro zobaczysz także dane sprzed zmiany planu.</p><button class="btn" type="button" data-billing="checkout">Wypróbuj Pro przez 14 dni</button>`;
    return;
  }
  if (r.status !== 200) { box.innerHTML = `<p class="hint">Nie udało się wczytać statystyk.</p>`; return; }
  const s = r.body;
  const max = Math.max(1, ...s.top.map((t) => t.wins));
  box.innerHTML = `<dl class="s-kpis"><div><dt>Rozpoczęte</dt><dd>${s.starts}</dd></div><div><dt>Ukończone</dt><dd>${s.finishes}</dd></div><div><dt>Ukończenia</dt><dd>${s.completion}%</dd></div></dl>
    <h3 class="s-h3">Najczęściej polecane</h3>${s.top.length ? `<ol class="s-bars">${s.top.map((t) => `<li><span>${esc(t.bouquet)}</span><span class="s-meter" style="--w:${Math.round((t.wins / max) * 100)}%"><i></i></span><b>${t.wins}</b></li>`).join("")}</ol>` : `<p class="hint">Jeszcze nikt nie ukończył quizu. Przejdź go na stronie testowej, a wynik pojawi się tutaj.</p>`}`;
}

async function billing(kind: "checkout" | "portal") {
  if (!key) return;
  const r = await api<{ url?: string; error?: string }>(key, `/studio/billing/${kind}`, { method: "POST" });
  if (r.status === 200 && r.body.url) { location.href = r.body.url; return; }
  toast(r.body.error ?? "Płatności testowe są chwilowo niedostępne.");
}
async function mark(step: Step) { if (key) { await api(key, "/studio/onboarding", { method: "POST", body: JSON.stringify({ step }) }); await load(); } }
async function copy(text: string, done: string) {
  try { await navigator.clipboard.writeText(text); toast(done); } catch { toast("Zaznacz tekst i skopiuj go ręcznie."); }
}

document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const pick = t.closest<HTMLElement>("[data-pick]");
  if (pick) { selected = pick.dataset.pick ?? ""; renderBouquets(); return; }
  const tb = t.closest<HTMLElement>("[data-tab]");
  if (tb) { tab = tb.dataset.tab as typeof tab; render(); return; }
  const bill = t.closest<HTMLElement>("[data-billing]");
  if (bill) { void billing(bill.dataset.billing as "checkout" | "portal"); return; }
  const st = t.closest<HTMLElement>("[data-step]");
  if (st) {
    const step = st.dataset.step as Step;
    if (step === "plan") { void mark("plan"); return; }
    view = "workshop"; tab = step === "bouquets" ? "bouquets" : step === "weights" ? "weights" : "widget"; render(); return;
  }
});
$("toWorkshop").addEventListener("click", () => { view = "workshop"; render(); });
$("toSteps").addEventListener("click", () => { view = "steps"; render(); });
$("editor").addEventListener("submit", (e) => void save(e));
$("add").addEventListener("click", () => void add());
$("hide").addEventListener("click", () => void toggleHidden());
$("remove").addEventListener("click", () => void remove());
$("weightsForm").addEventListener("submit", (e) => void saveWeights(e));
$("copyKey").addEventListener("click", () => void copy($<HTMLInputElement>("keyLink").value, "Skopiowano link do pracowni."));
$("copySnippet").addEventListener("click", async () => { await copy($("snippet").textContent ?? "", "Skopiowano kod widżetu."); await mark("widget"); });
document.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset.w) { weights = { ...weights, [t.dataset.w]: Number(t.value) }; (t.nextElementSibling as HTMLOutputElement).value = t.value; renderPreview(); }
});
document.addEventListener("change", (e) => {
  const t = e.target as HTMLSelectElement;
  if (t.dataset.sample) { (sample as Record<string, string>)[t.dataset.sample] = t.value; renderPreview(); }
});

// Back from Stripe Checkout: the plan changes only when the signed webhook arrives, so poll briefly.
const planReturn = new URLSearchParams(location.search).get("plan");
if (planReturn) history.replaceState(null, "", location.pathname);
async function waitForPro(attempt = 0): Promise<void> {
  await load();
  if (studio?.plan === "pro") { toast("Plan Pro jest aktywny. Pierwsze 14 dni za darmo."); return; }
  if (attempt < 10) window.setTimeout(() => void waitForPro(attempt + 1), 2000);
  else toast("Czekamy na potwierdzenie płatności testowej. Odśwież stronę za chwilę.");
}
if (planReturn === "ok") void waitForPro();
else void load().then(() => {
  if (planReturn === "anulowany") toast("Płatność przerwana. Zostajesz przy planie darmowym.");
  if (studio?.launched) { view = "workshop"; render(); }
});
