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
