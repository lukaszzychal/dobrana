# K2: plan integracji Stripe (2026-11-23)

Źródło: narzędzie `stripe_implementation_planner` (wtyczka Stripe, konto **LuzCode sandbox**, `acct_1UeuSfBNl4nrTwDc`, tryb testowy; konto live nie jest podłączone). Ścieżka w drzewie decyzji: tylko Stripe → przeglądarka → towar fizyczny (bez Managed Payments) → bez faktur → bez Payment Links → **Stripe Checkout hostowany** (domyślny, najlepsza konwersja). Zasady planera: włączyć **Link** i **dynamiczne metody płatności** (bez `payment_method_types` w kodzie). Konto: kraj PL, waluta PLN, więc karta, BLIK i Przelewy24 dostępne w trybie testowym.

## Przepływ (zaimplementowany w plastrze 3)
1. `POST /api/orders`: walidacja, cena z katalogu K1, atomowa rezerwacja miejsca w oknie, zamówienie `pending_payment`, potem **sesja Checkout** (`mode=payment`, `locale=pl`, pozycje `price_data` w PLN + dostawa, `customer_email`, `client_reference_id` = id zamówienia, `metadata`, `expires_at` = teraz + 30 min, klucz idempotencji `checkout-<id>`). Odpowiedź z `checkoutUrl` (przekierowanie na stronę Stripe). Błąd Stripe: 502, zamówienie anulowane, miejsce oddane.
2. `POST /api/stripe/webhook`: weryfikacja podpisu na surowej treści (`constructEventAsync` + Web Crypto), każde zdarzenie najwyżej raz (`webhook_events`):
   - `checkout.session.completed` z `payment_status=paid` lub `async_payment_succeeded` → `paid`,
   - `completed` z `unpaid` (płatność z opóźnieniem) → czekamy,
   - `checkout.session.expired` lub `async_payment_failed` → `cancelled` i zwolnienie miejsca (tylko gdy nadal `pending_payment`).
3. Powrót klienta: `success_url` / `cancel_url` → `/zamowienie/?t=<token>&platnosc=ok|anulowana`; stan zawsze z API (`GET /api/orders/:token`), nigdy z samego adresu powrotu.

## Do zrobienia przed testem z prawdziwym sandboxem
- Klucz testowy sandboxa w `.dev.vars` (wpisuje autor; wzór `.dev.vars.example`).
- Włączyć BLIK i Przelewy24 w ustawieniach metod płatności sandboxa (za zgodą autora).
- Lokalnie: `stripe listen --forward-to localhost:8787/api/stripe/webhook` daje `whsec_…` do `.dev.vars`.
- Po wdrożeniu: endpoint webhooka w Stripe (zdarzenia: `checkout.session.completed`, `.async_payment_succeeded`, `.async_payment_failed`, `.expired`) i sekrety Workera (za zgodą autora).

## Później (tylko plan)
- **K4** (kreator jako SaaS dla florystów): Connect (floryści jako konta połączone, prowizja platformy) + Billing (abonament florysty).
- **A5** (SaaS sieci salonów): Billing (abonament na salon).
