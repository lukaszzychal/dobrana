# Brief: Dobrana: zamówienia i dostawa (K2)

> Etap 2 ścieżki K „od wizytówki po SaaS” (fikcyjna kwiaciarnia Dobrana, Warszawa). Marka, metafora, paleta i fonty jak w K1 (`../DESIGN.md`); nowej metafory nie wybieramy. Decyzje autora z 2026-11-22: stack Hono + Cloudflare Workers + D1 (ADR 0001), płatność Stripe w trybie testowym (ADR 0002).

## Cel
Pokazać, jak wizytówka z kreatorem (K1) rośnie w sprzedaż: klient wybiera bukiet, adres i godzinę dostawy, płaci (tylko tryb testowy) i widzi status zamówienia. Dla portfolio: backend na brzegu sieci (TypeScript, Workers, D1), poprawna obsługa płatności (webhook, podpis, idempotencja) i reguły dostawy pokryte testami.

## Odbiorca
Osoba, która nie zna się na kwiatach i chce wysłać bukiet bliskiej osobie w Warszawie, najczęściej z telefonu i na ostatnią chwilę.

## Zakres MVP
1. **Koszyk:** bukiet z kolekcji K1 (te same dane `bouquets.json`) lub wynik kreatora; ilość; bilecik (tekst z kreatora do poprawienia).
2. **Dostawa:** strefy po kodzie pocztowym (Warszawa: 3 strefy z ceną; poza strefami brak zamówienia: demo pokazuje tylko dostawę, odbioru osobistego nie ma (decyzja autora 2026-11-24, wariant A)), okna dostawy co 2 godziny w godzinach pracy, **„zamów do 14:00, dostarczymy dziś”**, limit zamówień na okno, niedziela zamknięte.
3. **Płatność:** Stripe Checkout w trybie testowym (karta, BLIK, Przelewy24 jako metody testowe); webhook z weryfikacją podpisu ustawia status „opłacone”; idempotencja.
4. **Potwierdzenie i status:** strona potwierdzenia i strona statusu zamówienia pod niezgadywalnym linkiem (przygotowanie pod K3, panel florysty na żywo).
5. **Wszędzie baner demo:** fikcyjna firma, płatności testowe, nic nie zostanie dostarczone.

## Poza zakresem (MVP)
Konta klientów, panel florysty (K3), prawdziwe płatności i wysyłka maili do klientów, faktury, stany magazynowe, kody rabatowe, wiele miast.

## Treści
Bukiety, ceny, opisy i zdjęcia z K1 (dane fikcyjne, zdjęcia z Pexels, `../docs/CREDITS.md`). Strefy, ceny dostawy i godziny: przykładowe, oznaczone jako demo. Teksty interfejsu pisze agent (3 opcje + rekomendacja przy nagłówkach), autor wybiera.

## Metryki sukcesu
- Testy jednostkowe reguł dostawy (strefy, odcięcie 14:00, limity okien, strefa czasowa Europe/Warsaw) i koszyka; testy API (Hono) z lokalną D1; E2E (Playwright) pełnej ścieżki z testową płatnością Stripe.
- Lighthouse mobile ≥ 95 (strony koszyka i zamówienia), WCAG 2.2 AA, cele dotykowe ≥ 44 px, mobile-first (390 px).
- Przepływ Maestro na iPhone SE, dużym iPhonie i Androidzie (`tests/mobile/`).
- Bezpieczeństwo: weryfikacja podpisu webhooka, ceny liczone po stronie serwera (nie z przeglądarki), Turnstile lub limit prób przy tworzeniu zamówienia, brak sekretów w repozytorium, CSP.
- Indeksowanie wyłączone (`noindex`), jak wszystkie demo.

## Ryzyka i pytania otwarte
- **Konto Stripe** zakłada autor; agent dostaje tylko klucze testowe przez lokalny plik `.dev.vars` (nigdy w czacie ani w repo). BLIK i Przelewy24 w trybie testowym zależą od kraju konta i waluty PLN: do sprawdzenia po założeniu konta.
- **Wyścig o ostatnie miejsce w oknie dostawy** (D1): rezerwacja miejsca warunkowym zapisem w transakcji; test współbieżności.
- **Zasoby Cloudflare** (Worker, baza D1, domena `dobrana-zamowienia.lukaszzychal.dev`): tworzone tylko za zgodą autora.
- Strefa czasowa i święta (np. Dzień Matki): w MVP tylko niedziele; święta później.
