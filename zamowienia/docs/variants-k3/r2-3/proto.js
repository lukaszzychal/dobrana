// Klikalny prototyp makiety R2-3 (nie produkcja): przesuwanie własnego zamówienia, arkusz, wspólny stan Kolejka/Tablica.
(() => {
  const STEPS = [
    { key: "paid", label: "Opłacone", action: "Zacznij układać" },
    { key: "prep", label: "Układane", action: "Wydaj kurierowi" },
    { key: "way", label: "W drodze", action: "Oznacz jako dostarczone" },
    { key: "done", label: "Dostarczone", action: null },
  ];
  const KEY = "k3-proto-step";
  let i = 0;
  try { i = Number(sessionStorage.getItem(KEY)) || 0; } catch {}
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const sheet = $("#sheet"), scrim = $("#scrim");
  let lastFocus = null;

  function render(announce) {
    const s = STEPS[i];
    $$("[data-act]").forEach((b) => {
      b.textContent = s.action ?? "Dostarczone ✓";
      b.disabled = !s.action;
    });
    $$("[data-mst]").forEach((el) => { el.textContent = s.label; el.className = `st ${s.key}`; });
    // Cofnięcie o jeden etap (poprawka pomyłki); na serwerze też tylko o jeden krok i z zapisem czasu.
    $$("[data-undo]").forEach((b) => { b.hidden = i === 0; if (i > 0) b.textContent = `← Cofnij do „${STEPS[i - 1].label}”`; });
    $$(".steps li").forEach((li, n) => li.classList.toggle("on", n <= i));
    // Tablica: karta „Twoje zamówienie” w kolumnie swojego statusu, liczniki kolumn.
    const mine = $("#mineCard");
    const col = $(`.col[data-st="${s.key}"] .list`);
    if (mine && col && mine.parentElement !== col) col.prepend(mine);
    $$(".col").forEach((c) => { const n = c.querySelector("h2 span"); if (n) n.textContent = String(c.querySelectorAll(".list > *").length); });
    if (announce) $("#live").textContent = `Twoje zamówienie: ${s.label}.`;
    try { sessionStorage.setItem(KEY, String(i)); } catch {}
  }
  function advance() { if (i < STEPS.length - 1) { i += 1; render(true); } }
  function open() { lastFocus = document.activeElement; sheet.hidden = false; scrim.hidden = false; $("#close").focus(); }
  function close() { sheet.hidden = true; scrim.hidden = true; lastFocus?.focus(); }

  $$("[data-act]").forEach((b) => b.addEventListener("click", advance));
  $$("[data-undo]").forEach((b) => b.addEventListener("click", () => { if (i > 0) { i -= 1; render(true); } }));
  $$("[data-open]").forEach((b) => b.addEventListener("click", open));
  $("#close").addEventListener("click", close);
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) close(); });
  $("#reset")?.addEventListener("click", () => { i = 0; render(true); });
  render(false);
  if (location.hash === "#arkusz") open();
})();
