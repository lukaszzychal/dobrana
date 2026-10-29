# Analiza: prompt i zrzuty (2026-10-29)

Zakres: prompt z `prompt-original.md` oraz **wszystkie 47 zrzutów** (11 w pełnej rozdzielczości: 01, 06, 11, 16, 18, 21, 26, 31, 36, 41, 47; reszta w miniaturach, więc drobny tekst mógł mi umknąć). Klatki 1–16: powstawanie promptu w asystencie (struktura strony, pomysł „quizu”, lista zasobów), 17–40: gotowa strona „Pąk” (ciemna), 41–42: Magic UI i Motion Primitives, 43–47: jasny wariant `?wariant=c`.

## 1. Co widać na zrzutach (obserwacje)
- **Marka „Pąk”**, hasło „kwiaty, które dobierzemy za Ciebie”. Ciemna paleta (prawie czarna zieleń/bakłażan), kremowy tekst, jeden ciepły akcent (czerwono-pomarańczowy przycisk). Druga wersja (`?wariant=c`): jasna, różowo-burgundowa, pływający pasek nawigacji.
- **Typografia:** ciasny, ciężki grotesk w nagłówkach, duże rozmiary; w nagłówku sekcji kreatora **zdjęcie wstawione w linię tekstu** („Nie wiesz, [zdjęcie] jakie kwiaty wybrać?”).
- **Hero:** pełnoekranowa ciemna fotografia bukietu, obietnica z konkretem („Zamów do 14:00, a bukiet dotrze przed wieczorem”), dwa CTA (główny wypełniony, drugi obrys).
- **Kreator:** karta z postępem jako chipy (Ukochana osoba / Rocznica / Nastrój / Budżet), pytanie z opcjami i **żywy podgląd rekomendacji obok** („Po 2 z 4 pytań najlepiej pasuje: Wyznanie, od 249 zł”) ze zdjęciem, które zmienia się z odpowiedziami.
- **Sekcja „Nie wiesz…”:** lista „Zamiast ~~zgadywania~~: cztery proste pytania / Zamiast ~~setek zdjęć~~: jeden trafiony bukiet / Zamiast ~~pustego bileciku~~: gotowa podpowiedź, co napisać”.
- **Okazje:** poziomy „akordeon” wysokich pasków zdjęć; aktywny rozwija się i pokazuje trzy bukiety z nazwami i cenami „od … zł”.
- **Ruch:** elementy wchodzą z rozmyciem (blur-in) przy przewijaniu.
- **Kontekst filmu:** ten sam prompt, skill uruchamiany w Claude (Opus 5.5), potem przegląd stron z promptu, a w kartach przeglądarki także analityka (GA, PostHog), hosting i reklamy.

### Dodatkowe obserwacje z klatek 17–47
- **Hero alternatywne (klatka 18):** nagłówek „Nie musisz znać się na kwiatach.” + „Wystarczy, że znasz tę osobę.”, tekst po lewej, wysokie zdjęcie bukietu w dłoni po prawej z mniejszą nakładką. **Ten nagłówek pokrywa się z naszym wyborem**, patrz korekta w `BRIEF.md`.
- **Szczegół bukietu („Mamy to.”, kl. 24):** duże zdjęcie, nazwa, cena „od”, lista cech, dwa przyciski, polecane obok.
- **Panel zamówienia (kl. 27–30):** wysuwany z prawej: wielkość (3 opcje), data i godzina dostawy, bilecik, dane, podsumowanie kosztów, potwierdzenie „Dziękujemy”.
- **Dowód społeczny (kl. 35, 37):** duża ocena (4,5 / 4,9) z liczbą opinii i cytatem, poniżej rząd krótkich opinii.
- **„Jak to działa” (kl. 33):** kafel z godziną graniczną („do 14:00”) na akcentowym kolorze, zdjęcia florystki przy pracy.
- **Jasny wariant (kl. 43–47):** pływający zaokrąglony pasek nawigacji, hero „Ty wybierasz osobę. My dobieramy kwiaty.”, kolekcje z filtrami-chipami (Wszystkie, Romantyczne, Delikatne, Naturalne, Eleganckie, Radosne).
- **Narzędzia (kl. 41–42):** Magic UI (biblioteka React/Tailwind), Motion Primitives (ciemna strona z animowanymi komponentami).

## 2. Co z tego bierzemy (pomysły, nie kopie)
1. **Zasada „strona jako doradca”**: landing + kreator zamiast katalogu. Sedno promptu i dobre pozycjonowanie.
2. **Żywy podgląd rekomendacji w trakcie quizu**: najmocniejszy pomysł z zrzutów; dobrze działa na mobile (zdjęcie nad pytaniem).
3. **Gotowa podpowiedź na bilecik** jako element końcowy: realna wartość i okazja do własnego tekstu.
4. **Obietnica z konkretem w hero** (godzina graniczna dostawy): na demie oznaczona jako fikcyjna.
5. **Zdjęcie w linii nagłówka** jako jeden „efekt-bohater” (pasuje do naszej zasady jednego efektu).

## 3. Czego nie robimy
- Nie używamy nazwy „Pąk”, haseł („Ktoś ucieszy się jeszcze dziś”, „Na każdą okazję. I na żadną.”), nazw bukietów (Wyznanie, Cisza, Łąka, Drobiazg) ani układu 1:1. Własna nazwa i teksty powstają w etapie 1 (`/brief`: 3 propozycje, wybiera autor).
- Nie dublujemy ciemnej palety jako domyślnej: kierunek wizualny wybiera autor spośród ≥ 3 wariantów (etap 3, reguła „agent proponuje, autor wybiera”).
- Przyciski w kształcie pigułki są na zrzutach, ale prompt sam ostrzega przed „przesadnie zaokrąglonymi elementami”; u nas promienie małe, jak w `DESIGN.md` Lumi, dopóki wariant nie zdecyduje inaczej.
- Poziomy akordeon z paskami nie działa na wąskim ekranie: na mobile (360–390 px) układ pionowy lub przesuwany. Projektujemy od mobile.

## 4. Napięcia między promptem a naszymi regułami
| Prompt mówi | Nasze reguły | Rozstrzygnięcie |
|---|---|---|
| „Samodzielnie opracuj nazwę, nagłówki, teksty” | agent pisze 3 warianty z rekomendacją, autor wybiera | zgodne: agent pisze, autor wybiera lub poprawia (nie pisze sam) |
| „Taste Skill v2” | decyzja autora 2026-10-29: **nie instalować** | tylko idei (losowanie kierunków), bez instalacji |
| Magic UI, Motion Primitives (React) | stack Astro, cel Lighthouse mobile ≥ 95 | inspiracja; efekty portujemy do CSS/vanilla (`docs/INSPIRATION-TOOLS.md`) |
| Pexels lub Unsplash | Pexels sprawdzony; Unsplash nie | Pexels; licencję Unsplash sprawdzić osobno, jeśli będzie potrzebny |
| Analityka (GA, PostHog) | demo `noindex`, GA i PostHog tylko za flagą; PostHog odłożony | przygotować flagę, nie wdrażać; zgoda i polityka prywatności jeśli kiedyś |
| „Brak bazy, panelu, płatności” | zgodne | zakres K1; płatności tylko w ścieżce K2 jako sandbox |
| „Zamówienie = formularz/zapytanie” | zgodne | gotowa wiadomość (WhatsApp/e-mail) z koszykiem i bilecikiem |

## 5. Ryzyka i uwagi
- **Logika rekomendacji** (reguły dopasowania odpowiedzi do bukietów) to rdzeń produktu: opisać w ADR, napisać jako czysty moduł TS z testami (Vitest), uzgodnić z autorem, kto pisze reguły (część „human decides”).
- **Dostępność kreatora:** obsługa klawiaturą, `aria-live` dla wyniku, `prefers-reduced-motion` (zamiast blur-in statyczne pojawienie się).
- **Obietnice handlowe** (dostawa przed wieczorem, opinie): oznaczone jako przykładowe, bez zmyślonych statystyk.
- **Zdjęcia:** źródło i fotograf w `docs/CREDITS.md`; spójny ton kolorystyczny wymaga selekcji (nie wszystkie zdjęcia ze stocków pasują do jednej marki).
- **Zrzuty zawierają cudzą twarz i cudzą pracę:** repo prywatne, bez publikacji.

## 6. Następny krok
`/brief` dla ścieżki K (patrz `docs/PLAN-REALIZACJI.md`, sekcja 3b): 3 metafory, 3 nazwy robocze, zakres MVP (K1), potem `/stitch-site` z ≥ 3 wariantami wizualnymi.
