# ADR 0001: Dobrana Studio (K4): wielodostępny SaaS na Workers + D1, widżet w Shadow DOM, Stripe Billing

- Status: proponowane (bramka 2; stack zatwierdzony przez autora 2026-11-28, wariant A)
- Kontekst: K4 zamienia kreator z K1 w produkt dla wielu kwiaciarni: pracownia, bukiety, wagi dopasowania, widżet na cudzej stronie, abonament. Brief: `../BRIEF.md`. Makiety: `../variants/` (wybór autora: B „warsztat z podglądem” jako panel + C „kroki uruchomienia” jako pierwszy ekran).

## 1. Stack
Cloudflare Workers + Hono + D1 + Astro (panel), jak K2/K3; silnik dopasowania z K1 (`src/lib/matcher.ts`) importowany bez zmian. Osobny Worker `dobrana-studio` i osobna baza D1 (izolacja od zamówień K2, niezależne wdrożenia).

## 2. Wielodostępność (multi-tenant)
| Opcja | Plusy | Minusy |
|---|---|---|
| **Jedna baza, kolumna `studio_id` w każdej tabeli, dostęp tylko przez repozytorium wymagające `studioId`** (rekomendacja) | prosto, jedna migracja, tanio; limit 10 baz D1 nie zagrożony | błąd w zapytaniu mógłby ujawnić dane innej pracowni → testy izolacji obowiązkowe |
| Baza D1 na pracownię | pełna izolacja | limit 10 baz w planie darmowym; migracje N razy |
| Durable Object (SQLite) na pracownię | izolacja i skala | trudniejsze raporty i sprzątanie, więcej kodu |

## 3. Dostęp w demo
Klucz pracowni (128 bitów, losowy) pokazany raz w linku i zapamiętany w przeglądarce; **w bazie tylko skrót SHA-256** (wyciek bazy nie daje dostępu). Panel wysyła klucz w nagłówku, nie w adresie zapytań API. Pracownie demo usuwane po 7 dniach przez Cron Trigger. Limit zakładania pracowni na IP. W produkcji: logowanie linkiem e-mail lub passkey (opis w UI).

## 4. Widżet
`<script src=".../w.js" data-studio="<publiczny id>">` renderuje kreator w **Shadow DOM** (style strony florysty nie psują widżetu i odwrotnie), dopasowuje wysokość, działa z klawiaturą i czytnikiem. Konfiguracja pracowni z publicznego endpointu tylko do odczytu (`GET /w/:publicId`), cache na brzegu z krótkim TTL; publiczny id ≠ klucz pracowni. CORS tylko dla odczytu; zapisów z widżetu brak (poza anonimowymi zdarzeniami statystyk z limitem). Rozmiar ≤ 30 kB gzip.

## 5. Abonament
Stripe Billing w trybie testowym: Checkout w trybie `subscription` (plan Pro 49 zł/mies., 14 dni próbnych), Customer Portal do zmiany i anulowania, webhooki (`customer.subscription.*`, `invoice.paid`) aktualizują `plan` pracowni; idempotencja jak w K2 (`webhook_events`), metadane `app=dobrana-studio`. Limity planu (8 bukietów w darmowym, znak „Dobrana”, statystyki tylko w Pro) sprawdzane **na serwerze**.

## 6. Statystyki
Anonimowe zdarzenia z widżetu (start, koniec, zwycięski bukiet), bez cookies i danych osobowych, agregowane dziennie; limit zdarzeń na IP i pracownię.

## Konsekwencje
- Testy izolacji: pracownia A nie odczyta, nie zmieni ani nie usunie danych pracowni B (każdy endpoint).
- Nowe zasoby Cloudflare (Worker, D1, domena `dobrana-studio.lukaszzychal.dev`, Cron Trigger) i produkt/cena w Stripe test tworzone za zgodą autora.
- Wspólne wzorce z A5 (Lumi Cloud, Laravel): wielodostępność, plany i webhooki opisane tak, żeby dało się je porównać.

## Autorstwo
- Autor decyduje: limity planów, ceny, domyślne wagi, treść informacji w UI.
- AI może wygenerować: Worker, repozytorium z `studioId`, widżet, panel, testy, dokumentację.
