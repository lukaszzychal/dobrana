# Slop audit K1 (Dobrana), 2026-10-29

Build produkcyjny, zrzuty 390 i 1440 px w `docs/audit/shots/` (poza gitem). Kryteria: `DESIGN.md` („Zakazy”), `docs/source/artifact-jak-nie-wygladac-jak-ai.md`. Nic w kodzie nie zmieniano; ocena końcowa i „jeden element zrobiony ręcznie” należą do autora.

## Wnioski ogólne
Strona jest czysta wizualnie (jedna dominanta, jeden akcent, brak gradientów, emoji i szklanych efektów, własne fonty, prawdziwe zdjęcia z Pexels, nie generowane). Ryzyko „wyglądu AI” siedzi głównie w **tekstach i powtarzalnych wzorcach**, nie w kolorze czy układzie. Najważniejsze: jedna sekcja kopiuje strukturę z referencji, a wzór „etykieta + nagłówek z kursywnym akcentem” powtarza się sześć razy.

## Znaleziska (element → dlaczego wygląda jak AI → zamiennik)
| # | Priorytet | Element (dowód) | Dlaczego to widać | Zamiennik |
|---|---|---|---|---|
| 1 | **P1** | Sekcja „Nie wiesz, jakie kwiaty wybrać?”: trzy wiersze „Zamiast zgadywania: cztery proste pytania / Zamiast setek zdjęć: jeden trafiony bukiet / Zamiast pustego bileciku: gotowa podpowiedź” (`src/components/Home.astro:106-108`; zrzut `dobrana-d2.png`) | **Prawie dosłowna kopia konstrukcji z referencji „Pąk”** (klatka 21: „Zamiast zgadywania: cztery proste pytania…”). Wprowadził ją błąd agenta: te frazy trafiły do promptu Stitcha z analizy, mimo zapisu w `DESIGN.md`, że nie kopiujemy haseł. Do tego to „wyliczanka po trzy” | Przepisać własnymi słowami, bez „Zamiast…”. Trzy propozycje poniżej, rekomendacja A |
| 2 | P2 | Kursywny czerwony akcent w ostatnim słowie nagłówków: hero „lubisz”, „rano”, „To normalne.”, „okazję”, „szablonów”, „rąk”, „dwie minuty” (7 miejsc; `Home.astro:44,70,104,116,143,164,173`) | Charakterystyczny wzór szablonów Stitcha/AI: każdy H2 ma ten sam „akcent”; osłabia efekt w hero | Kursywa tylko w hero i w nagłówku kreatora; pozostałe H2 zwykłym krojem |
| 3 | P2 | Powtarzalna formuła sekcji: etykieta wersalikami + serif H2 + jednozdaniowy opis po prawej (6 razy; zrzuty `d2`, `d3`, `d4`) | „Mechaniczna etykietomania”; wszystkie sekcje mają ten sam rytm nagłówka | Usunąć etykietę i opis w 2–3 sekcjach (np. „Nasze zasady”, „Okazje”), jedną sekcję zacząć od innego wejścia (cytat, liczba, zdjęcie) |
| 4 | P2 | Jednakowe odstępy między sekcjami: `.sec` 72 px mobile / 112 px desktop wszędzie (`src/styles/global.css:33-34`) | „Identyczne odstępy” z tabeli oznak | Zróżnicować: gęstsza sekcja zasad (80), kreator (128), końcowe CTA (160) |
| 5 | P3 | Wyliczanki: 3 punkty „01–03”, 4 zasady (podobnej długości), 4 kroki | Akapity tej samej długości, reguła trzech | Zasady jako 2 krótkie zdania zamiast 4 równych kafelków; kroki zostają (to proces) |
| 6 | P3 | Opinie: „Jan K.”, „Aleksandra M.”, „Michał W.” + „opinia przykładowa” | Wzorzec „imię i inicjał” wygląda na wymyślone (oznaczone uczciwie jako przykład) | Podpisy rolą zamiast imion („klient, bukiet na urodziny”); długości opinii zróżnicować |
| 7 | P3 | Zdjęcia okazji: pięć pionowych pasków, obiekt zawsze w środku; „Urodziny” mocno magentowe, spoza palety (zrzut `dobrana-d3.png`) | Jednolita kompozycja i jeden kolor wybijający się z palety | Zmienić kadry (obiekt z boku w 1–2 paskach); zdjęcie Urodzin cieplejsze lub stonowane korekcją |
| 8 | info | Układ hero „tekst lewo, pionowe zdjęcie prawo” oraz pierwsze zdanie nagłówka pokrywają się z referencją | Znane i zaakceptowane przez autora (bramka 1) | Bez zmian; zachować odrębność reszty (paleta, tekst, kreator) |

### Propozycje zamiennika dla znaleziska 1 (rekomendacja: A)
- **A.** „Cztery pytania i minuta. / Bukiet, który pasuje do osoby, nie do katalogu. / Zdanie na bilecik do poprawienia.” (konkretnie, o produkcie)
- **B.** Zamiast listy jedno zdanie lidu pod nagłówkiem: „Powiedz nam, kogo lubisz i z jakiej okazji. Resztę wybierzemy my i zostawimy Ci tylko napisanie dwóch słów.”
- **C.** Pytania zamiast haseł: „Dla kogo? / Z jakiej okazji? / Jaki nastrój? / Ile?” jako szybki podgląd kreatora.

## Zgodność z zakazami (DESIGN.md)
| Zakaz | Wynik | Dowód |
|---|---|---|
| Gradienty fiolet–niebieski, glassmorphism | **OK** | jedyny gradient: kropka zaznaczonego radio (`global.css:120`); brak `backdrop-filter` |
| Wyśrodkowany hero z hasłem i 2 przyciskami | **OK** | hero asymetryczne; wyśrodkowane tylko końcowe CTA z 1 przyciskiem |
| „3 karty z ikoną” | **OK** | brak ikon i kart; bukiety w układzie 1 + 2 |
| Inter/Roboto/Poppins | **OK** | Newsreader + Hanken Grotesk |
| Emoji | **OK** | brak (skan źródeł) |
| Zaokrąglenia tylko z tokenów, bez pigułek | **OK** | 2 i 4 px |
| Sztuczne logotypy, opinie, liczby | **OK z uwagą** | opinie oznaczone „przykładowa”; brak ocen i statystyk (patrz #6) |
| Zakazane frazy | **OK** | 0 trafień |
| Nazwa/hasła/układ „Pąk” | **CZĘŚCIOWO** | nazwa, bukiety, paleta własne; #1 i #8 |

## Checklista przed publikacją
| Punkt | Wynik | Dowód / uwaga |
|---|---|---|
| Metafora widoczna w kolorach, fontach, ruchu | częściowo | paleta papier/zieleń/mak i serif: tak; ruch ograniczony do zamiany zdjęcia w podglądzie |
| Żaden zakaz nie przetrwał | OK z #1 | tabela wyżej |
| Font nagłówków nie domyślny, kontrast skali | OK | 98 px / 17 px (ok. 5,8:1) na desktopie; na mobile 42/17 (2,5:1), słabszy |
| Układ nie w całości wyśrodkowany, różny rytm | częściowo | asymetria tak; odstępy jednakowe (#4) |
| Teksty z konkretami, brzmią jak człowiek | **do poprawy** | #1, #3; część treści ogólna (nie wolno zmyślać liczb) |
| Zdjęcia po kadrowaniu i korekcji kolorów | częściowo | kadrowanie tak; brak korekcji kolorów (#7) |
| Brak błędów AI w zdjęciach | OK | prawdziwe zdjęcia; dłonie i napisy w porządku |
| Wspólna paleta i faktura assetów | częściowo | ciepłe zdjęcia dominują; wyróżniają się magenta (Urodziny) i czerwień róż |
| Ruch ma cel, własną krzywą i jeden efekt-bohater | OK | `--ease` (expo out) na wszystkich przejściach; efekt-bohater: podgląd w kreatorze; `prefers-reduced-motion` obsłużone |
| Dźwięk | nie dotyczy | |
| Co najmniej jeden element zrobiony ręcznie | **otwarte (autor)** | propozycja: napisz sam jedną podpowiedź na bilecik albo własne zdanie w opisie dla jednej okazji |
| Test 3 sekund u osoby z zewnątrz | **otwarte (autor)** | |

## Pytanie do autora
Czy po 3 sekundach ktoś wie, że to kwiaciarnia, która dobiera bukiet, i co kliknąć? Zrób test z drugą osobą (na telefonie), a „jeden element ręcznie” wybierz sam.

## Druga opinia modelu (Gemini 4 Argon przez `agy`), 2026-10-29
Dwie pierwsze próby przekroczyły 9 minut: blokował je wiszący proces `agy --hub` z przeglądarką Playwright (patrz `docs/SECOND-OPINION.md`). Po jego zatrzymaniu recenzja (mobile 390 i desktop 1440, bez klikania kreatora) przeszła. Wynik to dane: każde twierdzenie sprawdzono w kodzie przed zmianą.

| Uwaga Argona | Weryfikacja | Decyzja |
|---|---|---|
| Brak nawigacji na mobile (`nav.main` ukryte poniżej 1024 px) | **prawda** (to był mój przeoczony punkt listy kontrolnej) | **naprawione**: menu mobilne (`details`), zamyka się po wyborze, Escape i kliknięciu poza; test kotwic |
| Martwy link „FAQ” (kotwica na stopce) | **prawda** | **naprawione**: prawdziwa sekcja FAQ (5 pytań, tylko prawdziwe fakty o demie); test sprawdza, że każda kotwica ma cel |
| Sprzeczności w tekstach: „jedna minuta” vs „dwie minuty”; „zamów jednym kliknięciem” vs kreator | **prawda** | **naprawione**: „dwie minuty”, „wybierz bukiet, a przygotujemy wiadomość” |
| Opisy bukietów niezgodne ze zdjęciami (goździki, gerbery); „bez folii i błyszczących dodatków” vs satynowa wstążka | **prawda** | **naprawione**: opisy zgodne ze zdjęciami, zasada przeformułowana („Opakowanie z papieru: pakujemy w papier, bez folii”) |
| Zdjęcie „Czerwona Nitka” z biurowym, niebieskim tłem | **prawda** | **naprawione**: nowy bukiet „Koralowy Wieczór” (koralowe piwonie w czarnym papierze) |
| Hero pokazuje dżinsy i gumkę na nadgarstku | **prawda** | **naprawione**: kadr 1:1 z góry zdjęcia |
| Podgląd rekomendacji pod formularzem na telefonie (nie widać go przy odpowiadaniu) | **prawda** | **naprawione**: zwarty pasek podglądu nad kartą pytań na mobile |
| Etykieta „Na razie najlepiej pasuje” przed pierwszą odpowiedzią | **prawda** | **naprawione**: „Przykładowy bukiet” do czasu pierwszej odpowiedzi |
| Zdublowany licznik postępu (tekst + „1 / 4” + pasek) | **prawda** | **naprawione**: bez „1 / 4” |
| Powtarzalny wzór „etykieta + nagłówek z kursywą”; kursywa w 7 nagłówkach | **prawda** (zgodne z moim znaleziskiem #2/#3) | **częściowo**: kursywa tylko w hero i kreatorze; usunięto 2 etykiety (okazje, zasady); pozostałe 3 etykiety zostają |
| Konstrukcje „X zamiast Y / X, nie Y” | **prawda** | **naprawione** w opisach i zasadach; nagłówek „Kwiaty bez sztuczności, plastiku i szablonów” zostaje (element wybrany przez autora) |
| Kontrast przycisków nieaktywnych w kreatorze (2,3:1) | techniczna prawda, ale WCAG nie wymaga kontrastu dla nieaktywnych kontrolek | bez zmian |
| Przekrzywiona karta kreatora (`rotate(-1deg)`) i zdjęcie hero wychodzące poza margines | zamierzone elementy zatwierdzonej makiety | **bez zmian** (decyzja autora) |
| H1 98 px za duży; główne zdjęcie bukietu spycha cenę poza ekran | zamierzona skala zatwierdzonej makiety | bez zmian; do oceny autora na telefonie i desktopie |
| Brak progu cenowego i terminu dostawy w pierwszych 3 sekundach | zasadne, ale obietnica dostawy w demie jest fikcyjna | **do decyzji autora** (czy dodać „od 149 zł” w hero) |
| Zdjęcie „Urodziny” (poziome) przycięte do pionowego paska | zasadne, kadr nadal czytelny | bez zmian (drobiazg) |

Po zmianach: testy 31 jednostkowych + 7 buildu zielone; Lighthouse mobile 99/100/100, desktop 100/100/100 (SEO 66 przez `noindex`).
