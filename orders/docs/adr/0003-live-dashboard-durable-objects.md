# 0003. Panel florysty na żywo: Durable Objects + WebSocket, tryb pokazowy, osobna domena

- Status: accepted
- Data: 2026-11-24

## Kontekst
K3 dodaje panel florysty, który przesuwa zamówienia z K2 przez statusy, i stronę statusu klienta, która widzi zmiany bez odświeżania. K2 działa na Cloudflare Workers (Hono) z bazą D1. Demo jest publiczne, więc trzeba rozstrzygnąć, kto może zmieniać statusy, jak przesyłać zmiany na żywo i pod jakim adresem działa panel. Plan realizacji wymieniał „SSE/Mercure lub Livewire” do decyzji.

## Decyzja (autor, 2026-11-24)
1. **Mechanizm na żywo: Durable Objects + WebSocket** (API z hibernacją) w tym samym Workerze co K2. Jeden obiekt „tablica zamówień” trzyma połączenia panelu i stron statusu, rozsyła zmiany; źródłem prawdy pozostaje D1. Webhook Stripe po opłaceniu powiadamia obiekt, a ten panel.
2. **Dostęp: tryb pokazowy.** Zamówienia przykładowe są wyliczane z czasu (bez zapisu, bez resetu). Własne zamówienie odwiedzającego widać i można przesuwać wyłącznie z jego niezgadywalnym tokenem z K2. Zamówień innych odwiedzających panel nie pokazuje.
3. **Adres: `dobrana-panel.lukaszzychal.dev`**, druga domena własna tego samego Workera; Worker rozróżnia domenę po nagłówku `Host` (zasada `<marka>-<etap>` z `docs/DOMAINS-AND-LINKING.md`).

## Konsekwencje
- Bez nowego serwera i hostingu; wspólna baza i kod z K2; mieści się w darmowym planie (WebSocket z hibernacją, Durable Objects na SQLite).
- Przejścia statusów tylko na serwerze, warunkowym `UPDATE … WHERE status = ?` (jedno przejście przy dwóch kliknięciach), z zapisem czasu.
- Strona statusu K2 przechodzi z odpytywania na subskrypcję (z odpytywaniem jako zapasem przy braku WebSocket).
- Trzeba dodać migrację D1 (czasy zmian statusów), klasę Durable Object i migrację obiektu w `wrangler.jsonc`, drugą domenę (za zgodą autora).
- Tryb pokazowy nie jest prawdziwą autoryzacją florysty: w produkcji panel za Cloudflare Access lub kontami z rolami (poza zakresem K3, opisane w briefie).

## Zmiana po przeglądzie kodu (2026-11-27)
Zamiast jednego obiektu „tablica” dla wszystkich połączeń: **jeden Durable Object na zamówienie** (`idFromName("zamowienie:<token>")`). Usuwa wspólne wąskie gardło i pojedynczy punkt awarii połączeń na żywo, a odbiorcami zmiany są z definicji tylko karty tego zamówienia. Tag tokenu na połączeniu zostaje jako druga zapora. Zmiana statusu i wpis do historii idą w jednej transakcji D1 (`batch` z `changes()`). Szczegóły: `docs/audit/code-review-2026-11-27.md`.

## Rozważane alternatywy
1. **SSE z Workera:** prostsze, jednokierunkowe, ale krótkie połączenia na Workers wymagają ciągłego odnawiania i słabiej skalują się przy wielu odbiorcach.
2. **Laravel + Reverb na VPS:** zgodne z pierwotnym planem i pokazuje PHP, ale drugi backend, hosting na serwerze demo i więcej utrzymania przy tym samym efekcie.
3. **Panel otwarty z resetem / panel za hasłem demo:** odrzucone na rzecz trybu pokazowego (brak wzajemnego przeszkadzania, brak dodatkowego kroku logowania).
4. **Ścieżka `/panel/` w domenie K2:** odrzucone (zasada jednego adresu na etap).

## Autorstwo
- Pisze autor osobiście: reguła przejść statusów (dozwolone kroki) i harmonogram zamówień przykładowych, jeśli zechce; agent przygotuje testy.
- AI może wygenerować: klasę Durable Object, trasy API, front panelu, testy, dokumentację.

## Własnymi słowami (opcjonalne: tylko w projektach pokazywanych rekruterowi; do uzupełnienia przez autora)
-
