# K2 Dobrana: /slop-audit frontu zamówienia (2026-11-24)

Zakres: `/` (wybór bukietu), `/zamowienie/nowe/` (makieta R2-2: dostawa → odbiorca i bilecik → dane i płatność), `/zamowienie/?t=` (status), lokalny Worker `127.0.0.1:8787`. Zrzuty 390 i 1440 px: `docs/audit/shots/` (`start-*`, `krok1-*`), wcześniejsze kroki 2–3 i status: `docs/variants/shots/k2-front-*`. Zakazy: `projects/kwiaciarnia/DESIGN.md` (K2 dziedziczy markę K1). Tu tylko raport; zmiany w kodzie po decyzji autora.

## Pomiary
- Fonty: Newsreader (nagłówki) + Hanken Grotesk (tekst), samohostowane; bez Inter/Roboto/Poppins.
- Brak poziomego przewijania przy 390 i 1440 px (po poprawkach `min-width` z 23–24.11).
- Ruch: jedna krzywa marki `cubic-bezier(.16,1,.3,1)`, zero reguł z domyślnym `ease`/`linear` w CSS; `prefers-reduced-motion` wyłącza zanikanie i pasek postępu.
- Lighthouse mobile: zamówienie 100/100/100 (CLS 0,017), wybór bukietu 100/100/100.

## Znaleziska
| # | Waga | Element | Dlaczego to problem | Zamiana |
|---|---|---|---|---|
| 1 | P2 | Okno 14–16 opisane „minęło”, choć jest w przyszłości (wyłączone przez 2 h na ułożenie bukietu) — `krok1-390.png` | Tekst nieprawdziwy; klient myśli, że zegar strony się myli | Rozróżnić: „minęło” tylko dla okien, które się zaczęły; dla zbyt bliskich „za mało czasu na bukiet” (status `past` z API rozbić na `past` i `too_soon`) |
| 2 | P3 | Strona `/`: osiem identycznych kart w kolumnie, równy rytm — `start-390.png` | Szablonowa lista „katalogu”; w K1 kolekcja ma bohatera i różne wagi | Docelowo wejście tylko z K1 (przycisk „Zamów” z parametrem `?bukiet=`), a `/` jako skrót demo; ewentualnie pierwsza karta większa (bestseller), jak w K1 |
| 3 | P3 | Strona płatności Stripe ma domyślny wygląd (bez logo i koloru marki) | Przeskok z ciepłej Dobrany na neutralną stronę obniża spójność | Ustawienia marki w sandboxie Stripe (logo, kolor `#a82f1c`, nazwa „Dobrana (demo)”) — zmiana konta, tylko za zgodą |
| 4 | P3 | Kolejność cen: „Razem” w kroku 3 pod polami danych | Klient widzi kwotę dopiero po wpisaniu danych | Bez zmian rekomendowanych: kwota jest stale w pasku u góry i na bileciku (desktop) |

Nie znaleziono: gradientów fiolet–niebieski, szkła, emoji, sztucznych logotypów, opinii i liczb, zakazanych słów, pigułek, domyślnych krzywych.

## Porównanie z referencjami
Ludzkie sklepy kwiaciarskie z referencji K1 (`projects/kwiaciarnia/docs/references/`) mają przy zamówieniu ciaśniejsze, mniej „oddychające” formularze i więcej śladów ręki (zdjęcia z pracowni, odręczne dopiski). K2 jest czystszy i równiejszy niż one: ryzyko „za gładko” jest umiarkowane, łagodzi je bilecik z treścią kartki na żywo i ciepła paleta K1.

## Checklista przed publikacją
| Punkt | Stan | Dowód |
|---|---|---|
| Metafora widoczna w kolorach, fontach i ruchu | tak | paleta i fonty K1, bilecik, krzywa marki |
| Żaden element z listy zakazów | tak | sekcja „Nie znaleziono” |
| Font nagłówków nie domyślny, kontrast skali | tak | Newsreader 30–64 px vs tekst 15–17 px |
| Układ nie w całości wyśrodkowany, różny rytm | tak (formularz) / częściowo (`/`, znalezisko 2) | `krok1-1440.png`, `start-390.png` |
| Teksty z konkretami | tak, z wyjątkiem „minęło” (znalezisko 1) | „Zamów w ciągu 1 godz. 3 min”, ceny, strefy |
| Zdjęcia po kadrowaniu i korekcji | tak (miniatury z kadrów K1) | `public/img/*.webp` |
| Brak błędów AI w obrazach | tak (zdjęcia Pexels, nie generowane) | `projects/kwiaciarnia/docs/CREDITS.md` |
| Wspólna paleta i faktura | tak, poza stroną Stripe (znalezisko 3) | |
| Ruch z celem, własna krzywa, jeden efekt | tak | zanikanie kroków, decyzja autora 23.11 |
| Dźwięki | nie dotyczy | |
| Co najmniej jeden element zrobiony ręcznie | **do decyzji autora** | kandydat: bilecik (treść kartki na żywo) |
| Test 3 sekund u osoby z zewnątrz | **do zrobienia przez autora** | |

**Pytanie do autora:** czy ekran zamówienia przechodzi test 3 sekund (ktoś z zewnątrz od razu wie, że to zamówienie kwiatów z dostawą na godzinę)? I który element uznajesz za „zrobiony ręcznie”?

## Decyzje autora i poprawki (2026-11-24)
- **#1 „minęło” → poprawione** (decyzja: „tak popraw”): API rozróżnia `past` (okno już się zaczęło) i `too_soon` (w przyszłości, ale nie zdążymy: mniej niż 2 h na bukiet albo po 14:00); na stronie „minęło” / „nie zdążymy”. Testy domeny zaktualizowane (34 zielone). Na żywo o 14:39: 10–14 „minęło”, 16–18 „nie zdążymy”.
- **Element zrobiony ręcznie: bilecik** (decyzja autora) — treść kartki pisana na żywo na bileciku obok formularza.
- **#3 marka na stronie Stripe → zrobione tylko dla tej aplikacji** (decyzja: „tak, tylko jeśli dotyczy tej aplikacji, a nie ogólnie”): `branding_settings` w sesji Checkout (nazwa „Dobrana (demo)”, tło `#f4efe6`, przycisk `#a82f1c`, prostokątne obramowania, font `lora`); ustawienia konta Stripe bez zmian. Zrzut: `shots/stripe-marka-390.png`.
- **Przelewy24 i Klarna**: bez zmian (decyzja: „zostaw”).
- Otwarte: test 3 sekund u osoby z zewnątrz (autor).
