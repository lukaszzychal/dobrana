# Przegląd kodu K2+K3 (2026-11-27)

Zakres: `projects/kwiaciarnia/zamowienia` (API Hono na Workers, D1, Durable Object, front Astro panelu i statusu), CI i konfiguracja. Kryteria autora: bezpieczeństwo, czytelność, SOLID, GRASP, KISS, DRY, CUPID, SSOT, SPOF, poddomeny, DevOps; **bez przesady (overengineering)**.

## Poprawione
| # | Obszar | Problem | Zmiana |
|---|---|---|---|
| 1 | Bezpieczeństwo | Brak limitu na `POST /api/orders`; każde zamówienie blokuje miejsce w oknie na 30 min (minimum Stripe), okno ma 4 miejsca: skrypt mógł zablokować wszystkie okna w publicznym demo | Wiązania Workers Rate Limiting: 5 zamówień/min i 60 zmian statusu/min na IP (`ORDER_LIMIT`, `STATUS_LIMIT`), 429 z komunikatem; test |
| 2 | Spójność danych | Zmiana statusu i wpis historii jako dwa osobne zapisy (status bez historii przy błędzie) | Jedna transakcja D1 (`batch` + `INSERT … WHERE changes() = 1`), także przy opłaceniu z webhooka |
| 3 | Bezpieczeństwo | Webhook sandboxa przyjmuje zdarzenia wszystkich demo | Jawne pomijanie zdarzeń z `metadata.app` innej aplikacji; test |
| 4 | SPOF | Jeden Durable Object na wszystkie połączenia | Jeden obiekt na zamówienie (ADR 0003, zmiana) |
| 5 | SRP / GRASP / czytelność | `app.ts` (258 linii) mieszał 4 poddomeny i SQL w handlerach | Trasy per poddomena: `routes/ordering.ts` (zamawianie), `routes/stripe.ts` (płatności), `routes/panel.ts` (realizacja), `routes/realtime.ts` (na żywo); SQL w jednym miejscu: `db/orders.ts`; `app.ts` tylko składa; typy i porty w `env.ts` |
| 6 | SSOT / DRY | Etapy i etykiety statusów w 4 miejscach, wzorzec tokenu w kilku, komunikaty przejść w handlerze | `src/domain/status.ts`: `FLOW`, `STATUS_LABEL` (florysta), `CUSTOMER_LABEL` (klient), `BOARD_COLUMN`, `TOKEN_RE`, `TRANSITION_MESSAGE`; panel i strona statusu importują ten moduł |
| 7 | Zapach kodu | Timer dymku przez `as unknown`, stała użyta przed definicją, magiczna liczba dni | Zmienna modułu, stałe nazwane (`DELIVERY_DAYS_SHOWN`), `orderNumber()` |
| 8 | Treść | Ściąga K2 mówiła, że status „zatrzyma się”, bo panel to dopiero K3 | Opis linku do panelu |
| 9 | DevOps | `ci.yml` w podfolderze nigdy nie działał (GitHub czyta tylko główne `.github/workflows`) i nie instalował zależności | `.github/workflows/kwiaciarnia.yml` (tylko przy zmianach w kwiaciarni): K1, K2+K3 (typy, testy, build, `npm audit`), hub |
| 10 | DevOps | Martwe cele `docker compose` w Makefile, niejawna zależność od `npm ci` w K1 | `make deps`; kontenerów brak i nie są potrzebne (Workers) |

## Dobrze (bez zmian)
- Porty i adaptery tam, gdzie się opłaca: zegar, id, płatności (Stripe) i powiadomienia wstrzykiwane w `Deps`; testy bez sieci.
- Domena jako czyste funkcje z testami (strefy, okna, kwoty, przejścia statusów, przykłady), deterministyczne (podany zegar).
- Atomowa rezerwacja okna, idempotentny webhook z weryfikacją podpisu, ceny tylko z serwera, `noindex`, CSP `script-src 'self'`, sekrety tylko w `wrangler secret` / `.dev.vars` (poza gitem), `npm audit`: 0 podatności.

## Świadomie NIE robione (przesada przy tej skali)
- Osobne warstwy serwisów/repozytoriów z interfejsami dla D1, DI kontener, CQRS/event sourcing: jedna tabela historii wystarcza.
- Kontenery / Kubernetes: Workers bez serwera, wdrożenie `wrangler deploy`.
- Automatyczne wdrożenie z CI: wdraża autor po zatwierdzeniu (zasada projektu).

## Do rozważenia później
- Token zamówienia jest w adresach (`?t=`): trafia do historii przeglądarki i logów Workers (`observability`). Akceptowalne w demo (dane fikcyjne); w produkcji: krótkotrwały token panelu lub logowanie florysty (Cloudflare Access).
- `style-src 'unsafe-inline'` w CSP (style w atrybutach): do usunięcia przy porządkach w makietach i stronach.
- Testy E2E przeglądarki (panel + status w dwóch kartach) jako skrypt w repo; dziś uruchamiane ręcznie z `/scratchpad`.
