# Brief: Dobrana: panel florysty na żywo (K3)

> Etap 3 ścieżki K „od wizytówki po SaaS” (fikcyjna kwiaciarnia Dobrana, Warszawa). Marka, metafora, paleta i fonty jak w K1 (`../DESIGN.md`) i K2; nowej metafory nie wybieramy. Decyzje autora z 2026-11-24: **tryb pokazowy**, **Durable Objects + WebSocket**, adres **`dobrana-panel.lukaszzychal.dev`** (ADR 0003). Kod w tym samym Workerze co K2 (`projects/kwiaciarnia/zamowienia`).

## Cel
Pokazać drugą stronę zamówienia: florysta widzi kolejkę na dziś i jutro, przesuwa zamówienia przez kolejne statusy, a klient widzi zmianę na swojej stronie statusu od razu, bez odświeżania. Dla portfolio: czas rzeczywisty na brzegu sieci (Durable Objects, WebSocket z hibernacją), spójny stan między dwoma ekranami, bezpieczne przejścia statusów po stronie serwera.

## Odbiorcy
1. **Florysta** (persona): pracuje w pracowni z telefonem lub tabletem opartym o wazon, ręce często zajęte. Potrzebuje: co jest najpilniejsze (najbliższe okno), co jest w bukiecie, treść bileciku, czy to niespodzianka, jeden duży przycisk „dalej”.
2. **Odwiedzający demo** (rekruter, klient agencji): w 1–2 minuty ma zobaczyć, że zamówienie złożone w K2 pojawia się w panelu i że kliknięcie w panelu zmienia status u klienta.

## Tryb pokazowy (decyzja autora)
- Panel pokazuje **kilka zamówień przykładowych** (fikcyjne imiona i adresy), których statusy **przesuwają się same** w zależności od czasu, bez zapisu w bazie; nie trzeba ich resetować i nikt ich nie zepsuje.
- Odwiedzający, który złożył i opłacił zamówienie testowe w K2, dostaje na stronie statusu link „Zobacz to zamówienie w panelu florysty”. Panel otwarty z tym linkiem pokazuje **jego zamówienie wśród przykładowych** i pozwala przesuwać **tylko jego** (uprawnienie = niezgadywalny token zamówienia).
- Zamówień innych odwiedzających panel **nie pokazuje** (to ich dane, nawet zmyślone).
- Bez linku panel działa jako podgląd: same przykładowe zamówienia i podpowiedź, jak dodać własne (złożyć zamówienie testowe w K2).

## Zakres MVP
1. **Kolejka:** zamówienia z dziś i jutra pogrupowane po oknach dostawy (10–12, 12–14…), najbliższe okno na górze; karta zamówienia: bukiet i ilość, bilecik, odbiorca i adres, uwagi dla kuriera, „Niespodzianka”, numer zamówienia.
1a. **Dwa widoki tych samych danych (decyzja autora 2026-11-25):** „Kolejka” (domyślny; po oknach dostawy, makieta R2-3 z dolnym paskiem „Twoje zamówienie” i arkuszem-bilecikiem) oraz „Tablica” (kanban po statusach: Do ułożenia / Układane / W drodze / Dostarczone). Wspólne karty, pasek i arkusz; przełącznik zapamiętuje wybór na urządzeniu; zmiana na żywo trafia do obu widoków.
2. **Przejścia statusów:** Opłacone → W przygotowaniu → W drodze → Dostarczone; o jeden krok do przodu albo **o jeden krok wstecz** (poprawka pomyłki, decyzja autora 2026-11-26), sprawdzane na serwerze; zapis czasu i kierunku każdej zmiany; klient widzi aktualny stan.
2b. **Ruch (decyzja autora 2026-11-26, wariant 4 „Połączenie”):** nowe zamówienie wjeżdża jak karteczka (lekki obrót, 0,55 s); w Tablicy zmiana statusu przesuwa kartę do następnej kolumny (FLIP, 0,42 s); w Kolejce mała pieczątka z nazwą etapu na krawędzi karty (0,75 s, bez zasłaniania tekstu); arkusz z prawej na komputerze, z dołu na telefonie (0,32 s); wszystko wyłączone przy `prefers-reduced-motion`. Wzór: `docs/variants-k3/r2-3/proto.js`, `?ruch=polaczenie`.
2a. **Arkusz zamówienia dla florysty:** „Co ułożyć” (zdjęcie, nazwa bukietu, ilość, skład z `src/data/recipes.json` – dane demo, rozmiar, opakowanie), „Bilecik do napisania”, „Dostawa” (numer, odbiorca i telefon, adres z mieszkaniem, uwagi dla kuriera, niespodzianka, okno i godzina wyjazdu).
3. **Na żywo:** nowe opłacone zamówienie (webhook Stripe) pojawia się w panelu bez odświeżania; zmiana statusu w panelu pojawia się u klienta na stronie statusu K2 bez odświeżania; przy zerwanym połączeniu automatyczne wznowienie i dociągnięcie stanu.
4. **Strona statusu K2:** zamiast jednorazowego odpytywania subskrypcja zmian; link do panelu w trybie pokazowym.
5. **Mobile-first:** układ od 360 px, cele dotykowe ≥ 44 px, jeden główny przycisk na kartę; widok tabletu poziomo (kolumny okien).
6. **Baner demo** jak w K1 i K2 oraz krótka ściąga „jak przetestować panel”.

## Poza zakresem (MVP)
Prawdziwe logowanie florysty (w produkcji: Cloudflare Access lub konta z rolami, zapisane w ADR 0003 jako dalszy krok), wielu florystów i przydział zamówień, kurierzy i trasy, powiadomienia SMS/e-mail, edycja zamówienia, zwroty, druk bileciku, raporty. K4 (kreator jako SaaS dla wielu kwiaciarni).

## Treści
Zamówienia przykładowe: fikcyjne imiona, ulice z Warszawy bez numerów domów, bukiety i bileciki z K1. Teksty interfejsu pisze agent (3 opcje + rekomendacja przy nagłówkach i ważnych etykietach).

## Metryki sukcesu
- Testy jednostkowe: przejścia statusów (o jeden krok do przodu lub wstecz, odrzucenie innych), harmonogram zamówień przykładowych (deterministyczny od czasu), grupowanie kolejki po oknach.
- Testy API z lokalną D1 i Durable Object: zmiana statusu z tokenem (200), bez tokenu lub cudzym (403/404), wyścig dwóch kliknięć (jedno przejście), rozgłoszenie zmiany do subskrybentów.
- E2E: zamówienie testowe → webhook → pojawia się w panelu → kliknięcie → strona statusu zmienia się bez odświeżania (dwie karty przeglądarki).
- Lighthouse mobile ≥ 95 (bez SEO, `noindex`), WCAG 2.2 AA (`/wcag-audit`, w tym komunikaty na żywo przez `aria-live`), `prefers-reduced-motion`.
- Mieści się w darmowym planie Cloudflare (WebSocket z hibernacją, Durable Objects na SQLite).

## Zasady przekrojowe
Mobile-first (390 px najpierw), `noindex` na demie (`ALLOW_INDEXING=false`), brak prawdziwych danych osobowych, płatności tylko w trybie testowym, wdrożenie i zmiany w Cloudflare/Stripe tylko za zgodą autora, push robi autor.

## Ryzyka i pytania otwarte
- Durable Objects na darmowym planie: limity żądań i czasu; sprawdzić przed wdrożeniem (hibernacja WebSocket ogranicza koszt).
- Dwie domeny na jednym Workerze: rozróżnienie po nagłówku `Host` (panel pod `/`, zamówienia jak dotąd); test, że panel nie wycieka pod domeną K2 i odwrotnie.
- Czy zamówienia przykładowe mają reagować na kliknięcia odwiedzającego (np. „cofną się” po minucie)? Propozycja: nie, ruszają się same; klikać można tylko własne.
