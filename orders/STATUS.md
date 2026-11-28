# STATUS: Dobrana: zamówienia i dostawa (K2)

> Prowadzony przez `/run-flow`. Źródło prawdy o postępie; nowa sesja wznawia od tego pliku (`/run-flow K2`).

- Aktualny etap: 5 (implementacja), po bramce 2
- Ostatnia aktualizacja: 2026-11-22

## Bramki (decyzje autora)
| Bramka | Stan | Data | Decyzja / uwagi |
|---|---|---|---|
| 1 Kierunek (warianty) | oczekuje | | |
| 2 Makiety + ADR | oczekuje | | |
| 3 Jakość (audyt, test 3 s, ręczny element) | oczekuje | | |
| 4 Publikacja | oczekuje | | |

## Etapy
| Etap | Stan | Artefakty / dowody |
|---|---|---|
| 0 Start | | |
| 1 Brief | | |
| 2 System designu + referencje | | |
| 3 Warianty | | |
| 4 Architektura + makiety | | |
| 5 Implementacja | | |
| 6 Materiały | | |
| 7 Audyt | | |
| 8 Wdrożenie | | |
| 9 Opakowanie | | |
| 10 Retro | | |

## Decyzje
-

## Otwarte pytania / blokery
-

## Ostatni audyt
-

## 2026-11-22
Szkielet K2, `BRIEF.md`, ADR 0001 (Hono + Workers + D1) i 0002 (Stripe test) zaakceptowane przez autora. Dalej: makiety ekranów koszyka, dostawy i potwierdzenia (warianty do wyboru, mobile-first, styl K1) i bramka 2; równolegle autor zakłada konto Stripe (tryb testowy).

## 2026-11-23: makiety i bramka 2
- Runda 1: A jedna strona, B kroki, C dwie kolumny i bilecik; wybór autora: „hybryda, czyli B na telefonie i bilecik z C na komputerze”.
- Runda 2: R2-1 standard, R2-2 dostawa najpierw, R2-3 dwa kroki; wybór autora: **R2-2 „dostawa najpierw”**, z polami odbiorcy (krok 2) i kupującego (krok 3); „podoba mi się. krok kolejny.”
- Ruch: „zrób rekomendację” = zanikanie.
- **Bramka 2 zaliczona**: makieta `docs/variants/r2-2/` + ADR 0001 (Hono + Workers + D1) i 0002 (Stripe test).
- Dalej, plaster 1: reguły dostawy (strefy po kodzie, odcięcie 14:00 w strefie Europe/Warsaw, okna co 2 h, limit miejsc, niedziela) jako czyste funkcje z testami Vitest; potem schemat D1 i API Hono.

## 2026-11-23: plastry 1 i 2
- **Plaster 1** (`src/domain/`): strefy po kodzie (demo: 00-02 strefa 1, 03-04 strefa 2), czas Warszawy ze zmianą czasu, odcięcie 14:00, okna co 2 h z 120 min na ułożenie bukietu, limit 4 miejsc i „ostatnie miejsca” od 2, niedziela zamknięta, walidacja okna na serwerze, suma w groszach. 14 testów.
- **Plaster 2**: migracja D1 (`migrations/0001_init.sql`: zamówienia, pozycje, zajętość okien), API Hono (`src/app.ts`): `GET /api/zone`, `/api/days`, `/api/slots`, `POST /api/orders` (walidacja pól, cena z katalogu K1 na serwerze, atomowa rezerwacja miejsca w oknie), `GET /api/orders/:token` (status bez telefonów i adresu). 8 testów API na lokalnej D1, w tym wyścig o ostatnie miejsce. Worker buduje się (`wrangler deploy --dry-run`: 21 KB gzip). Nic nie utworzono na koncie Cloudflare.
- Dalej, plaster 3: płatność Stripe (sesja Checkout w trybie testowym, webhook z podpisem i idempotencją) — wymaga konta Stripe autora i kluczy testowych w `.dev.vars`; plaster 4: front (makieta R2-2 podpięta do API).

## 2026-11-23: plaster 3 (Stripe)
- Stripe skonfigurowany globalnie (CLI, wtyczka Claude Code, agy, Antigravity IDE); MCP zalogowany na **LuzCode sandbox** (tylko tryb testowy). Plan planera: `docs/STRIPE-PLAN.md`.
- Kod: `src/payments.ts` (sesja Checkout, weryfikacja podpisu), `POST /api/stripe/webhook` (idempotentny, zwalnia okno przy wygaśnięciu i nieudanej płatności), migracja `0002_webhook_events.sql`, `.dev.vars.example`. 29 testów zielonych (w tym prawdziwa weryfikacja podpisu SDK Stripe). Poprawiony błąd: numer zamówienia miał tylko 4 losowe znaki (ryzyko duplikatów), teraz 6.
- Dalej: klucz testowy w `.dev.vars` (autor), włączenie BLIK i Przelewy24 w sandboxie (za zgodą), test end-to-end z kartą testową przez `stripe listen`; plaster 4: front (makieta R2-2 podpięta do API).
- **Test end-to-end na prawdziwym sandboxie Stripe (2026-11-23): przeszedł.** Lokalnie `wrangler dev` + `stripe listen`; zamówienie DB-1124-CFA69F (Mała Wiosna 249 zł + dostawa 15 zł = 264 zł) opłacone przez autora kartą testową 4242 na stronie Stripe; webhook `checkout.session.completed` doręczony (200), zamówienie `paid`. Strona Stripe: kwota i pozycje poprawne, e-mail wypełniony, metody: BLIK, karta, Klarna (BLIK włączony domyślnie; Przelewy24 niewidoczne). Automat nie wypełnia pól karty w ramkach Stripe, więc płatność testowa ręczna.
- **Wygasanie na prawdziwym Stripe (2026-11-23): przeszło.** 4 nieopłacone sesje testowe wygasły po 30 min; `checkout.session.expired` doręczone (200), zamówienia `cancelled`, okno 2026-11-24 10–12 wróciło z 4 do 0 zajętych; opłacone zamówienie bez zmian.

## 2026-11-23: plaster 4 (front)
- Front Astro w `web/` (budowany do `dist/`), serwowany przez tego samego Workera jako zasoby statyczne; API pod `/api/*` (`run_worker_first`). Strony: `/` (wybór bukietu, dopóki K1 tu nie linkuje), `/zamowienie/nowe/?bukiet=<id>` (makieta R2-2: dostawa → odbiorca i bilecik → dane i płatność, bilecik na komputerze, ruch: zanikanie), `/zamowienie/?t=<token>` (status, odpytywanie po powrocie z płatności).
- Błędy pól z serwera trafiają do właściwego kroku i pola; 409 (okno zajęte) odświeża godziny. Nagłówki: CSP `script-src 'self'`, `noindex`.
- Testy: 34 (domena 14, API i Stripe 15, build frontu 5); `astro check` i `tsc` czyste. E2E (`tests/e2e/front.e2e.mjs`, telefon 390 px, prawdziwy sandbox): strefa, dni, okna, walidacja, przekierowanie na `checkout.stripe.com`, status opłaconego zamówienia; bez poziomego przewijania.
- Poprawione po testach: siatka rozpychała stronę na telefonie (`min-width:0`), układ zgody na regulamin.
- Dalej: Maestro (iOS SE, duży iPhone, Android), Lighthouse, `/slop-audit`, link „Zamów” z K1, wdrożenie (za zgodą: Worker, D1, domena `dobrana-zamowienia.lukaszzychal.dev`, sekrety, webhook w Stripe), hub (K2 „Gotowe”).

## 2026-11-24: gałąź i Lighthouse
- **Gałąź:** 11 commitów K2 było przez pomyłkę na `lumi-a2-rezerwacje` (inna sesja przełączyła repozytorium). Decyzja autora: osobna gałąź. K2 rozwijana teraz w worktree `../Portfolio360-k2` na gałęzi **`kwiaciarnia-k2`** (od `main`, commity przeniesione cherry-pickiem, pliki identyczne).
- **Zależność buildu:** front K2 importuje `projects/kwiaciarnia/src/data/bouquets.json`, a bundler czyta przy tym `tsconfig` K1, więc build K2 wymaga zainstalowanych zależności K1 (`npm ci` w `projects/kwiaciarnia`). Uwzględnić w CI.
- **Lighthouse mobile (lokalnie):** ekran zamówienia 100/100/100 (LCP 1,5 s, CLS 0,017 po zarezerwowaniu miejsca na dni i godziny; wcześniej CLS 0,086), strona wyboru bukietu 100/100/100. SEO 63–66 tylko przez `noindex`.
- **Maestro (2026-11-24):** `tests/mobile/k2-android.yaml` (+ `k2-steps.yaml`, `close-kb.yaml`): pełny przepływ dotykiem na Androidzie (Chrome, `10.0.2.2:8787`) do strony płatności Stripe (sandbox) przechodzi; walidacja pustego pola ulicy zadziałała (błąd przy polu, brak przejścia dalej). Na iPhonie SE test wyłapał **prawdziwy błąd: karta wychodziła poza ekran** (pasek dni rozpychał siatkę karty) — poprawione (`.card>*{min-width:0}`), potwierdzone zrzutem. Pełny przepływ na iOS niewykonalny w Maestro: klawiatury numerycznej w Safari nie da się zamknąć (`hideKeyboard`, „OK”, Enter, dotknięcie strony) — ograniczenie narzędzia, nie strony. Uwagi do testów: Maestro na Androidzie nie wpisuje polskich znaków; `hideKeyboard` w Chrome otwiera panel historii.
- **Po slop-audit (2026-11-24):** status okna `too_soon` („nie zdążymy”) zamiast mylącego „minęło”; marka Dobrany na stronie płatności przez `branding_settings` sesji (bez zmian w koncie); element ręczny: bilecik; Przelewy24/Klarna bez zmian. Zostaje: test 3 s (autor), link „Zamów” z K1, wdrożenie (za zgodą), PR na koniec.
- **Wejście z K1 (2026-11-24):** K1 linkuje do `/zamowienie/nowe/?bukiet=<id>` (karta) i `...&bilecik=<treść>` (wynik kreatora); K2 wpisuje treść bileciku z adresu (do 200 znaków). Sprawdzone lokalnie (K1 z `ORDERS_URL=http://127.0.0.1:8787`).

## 2026-11-24: WDROŻONE (za zgodą autora)
- **https://dobrana-zamowienia.lukaszzychal.dev** — Worker `dobrana-zamowienia` (front + API), domena własna (custom domain Workera), `noindex`, CSP.
- Baza D1 `dobrana-zamowienia` (`99fbe2de-00e7-46e5-968f-a5631825185e`, region weur) z migracjami 0001–0002.
- Sekrety Workera: `STRIPE_SECRET_KEY` (klucz testowy sandboxa), `STRIPE_WEBHOOK_SECRET`; zmienna `PUBLIC_URL`.
- Webhook Stripe (sandbox LuzCode): `we_1UfKhuBNl4nrTwDciLgsXCJP`, adres `/api/stripe/webhook`, zdarzenia: completed, async_payment_succeeded, async_payment_failed, expired.
- **Test na produkcji:** zamówienie DB-1125-802790 (Słoneczna 149 zł + dostawa 15 zł) opłacone przez autora **BLIK-iem** w sandboxie; webhook doszedł, status „Opłacone”.
- Wdrożenie kolejnych wersji: `npm run build && npx wrangler deploy` w tym katalogu (za zgodą autora).

## 2026-11-24: K3 (panel florysty na żywo) rozpoczęty
- Gałąź `kwiaciarnia-k3` w worktree `../Portfolio360-kwiaciarnia` (od `main` 1d252f5).
- Decyzje autora: tryb pokazowy, Durable Objects + WebSocket, adres `dobrana-panel.lukaszzychal.dev` → `BRIEF-K3.md`, `docs/adr/0003-live-dashboard-durable-objects.md`.
- Następny krok: makiety panelu (≥ 3 warianty, telefon i tablet) i strony statusu z aktualizacją na żywo; potem plastry (migracja, przejścia statusów, Durable Object, front).
- 2026-11-25: makieta wybrana przez autora: **R2-3** (kolejka po oknach + dolny pasek „Twoje zamówienie” z arkuszem-bilecikiem). Propozycja do potwierdzenia: przełącznik widoku „Kolejka” (domyślny) / „Tablica” (kanban z rundy 1, te same karty i ten sam pasek).
- 2026-11-25: opis płatności i metadane `app` w Stripe wdrożone (wersja Workera 0172e709).
- 2026-11-26: ruch wybrany przez autora: **wariant 4 „Połączenie”** (karteczka dla nowego zamówienia, przejazd karty w Tablicy, mała pieczątka w Kolejce, arkusz z boku/z dołu). Makieta + prototyp: `docs/variants-k3/r2-3/` (`?ruch=polaczenie`). Następnie: bramka 2 (zatwierdzenie makiety i ADR 0003 przez autora), potem plastry budowy.
- 2026-11-26: **bramka 2 zaliczona** (autor: „zatwierdzam”). Budowa K3 w 6 plastrach + routing domen, wszystko na gałęzi `kwiaciarnia-k3`:
  1. reguła przejść statusów (`src/domain/status.ts`) i historia zmian (migracja 0003 `order_events`);
  2. API panelu: `GET /api/panel/orders/:token`, `POST /api/panel/orders/:token/status` (zapis warunkowy, 409 przy nieaktualnym kliknięciu);
  3. Durable Object `Board` + WebSocket `/api/live` (hibernacja), powiadomienia po opłaceniu i zmianie statusu;
  4. zamówienia przykładowe z czasu (`src/domain/samples.ts`) i `/api/panel/board`;
  5. front panelu `/panel/` (Kolejka/Tablica, pasek, arkusz, cofanie, ruch „Połączenie”);
  6. strona statusu na żywo (godziny etapów, „Przed chwilą…”, link do panelu);
  7. Worker pod dwiema domenami (`/` na `dobrana-panel` = panel).
- Testy: 61 (Vitest). E2E na `wrangler dev`: klik w panelu zmienia stronę klienta bez odświeżania, dwie karty panelu zsynchronizowane. Lighthouse mobile lokalnie: panel 100/100/100 (CLS 0,004), status 100/100/100 (CLS 0).
- Do wdrożenia (za zgodą autora): migracja D1 0003 na produkcji, Durable Object (migracja v1), domena `dobrana-panel.lukaszzychal.dev`, deploy Workera; potem hub K3 „Gotowe”, karta autora, PR.
- 2026-11-27: przegląd kodu wdrożony (Worker 90fd6da8), PR #4 scalony; poprawka linku „Złóż zamówienie testowe” w panelu (Worker 8e39b890).
- 2026-11-28 (decyzje autora po testach): **podgląd e-maila (wariant B)**: na stronie statusu po opłaceniu „Tak wyglądałby e-mail do klienta” (`src/domain/email.ts`, nic nie wysyłamy), poprawione teksty, które obiecywały wysyłkę. **Kilka zamówień z jednej przeglądarki (wariant A)**: strona statusu i panel pamiętają tokeny (najwyżej 5, `src/domain/mine.ts`), link do panelu przekazuje wszystkie, `/api/panel/board?t=a,b` zwraca listę, każde zamówienie ma własne połączenie na żywo, w pasku przełącznik „1/2 ›”, florysta sam wybiera, które przesuwa. Testy 68, E2E lokalnie OK (2 zamówienia, przełączanie, status na żywo tylko przesuniętego, druga karta panelu dostaje nowe zamówienie).
