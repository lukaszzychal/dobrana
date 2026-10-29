# DESIGN: Dobrana (kwiaciarnia, K1)

> Etap 2, 2026-10-29. Koncepcja A „Dobrana” (wybór autora). Zasady `top-design` zastosowane tam, gdzie nie kolidują z naszymi (nasze wygrywają: mobile-first, dostępność, wydajność, własne zakazy). Kursor własny: nie (wymaga zgody autora).

## Kierunek
- **Metafora:** „Wchodzisz bez pomysłu, florystka zadaje cztery pytania i kładzie Ci w rękach właściwy bukiet.”
- **Esencja marki (jedno słowo):** *dobór* (dobrane, trafione).
- **Napięcie wizualne:** ciepły, ludzki papier i zieleń kontra ostra, duża typografia i dużo pustego miejsca.
- **Moment-wizytówka (signature moment):** kreator jako rozmowa: pytanie wchodzi, obok zdjęcie bukietu zmienia się z każdą odpowiedzią, a na końcu „kartka” z gotowym życzeniem. To jedyny efekt-bohater; reszta strony jest statyczna.
- **Referencje (ludzkie, widziane):** zrzuty z filmu o „Pąk” (`docs/references/`), obejrzane wszystkie 47 klatek (11 w pełnej rozdzielczości, reszta w miniaturach; drobny tekst na miniaturach mógł mi umknąć). Co bierzemy: żywy podgląd rekomendacji, kolejność sekcji z promptu, panel zamówienia z podsumowaniem, obietnica z godziną dostawy, rating z opinią. Czego **nie** bierzemy: nazwy, haseł, nazw bukietów, ciemnego motywu jako domyślnego, przycisków-pigułek, zdjęcia wstawionego w linię nagłówka, układu hero „tekst po lewej + zdjęcie z mniejszą nakładką”.

## Tokeny
**Kolory (jedna dominanta + jeden akcent; wartości policzone):**
| Token | Hex | Użycie | Kontrast |
|---|---|---|---|
| `ivory` | `#f4efe6` | tło strony (kość słoniowa, nie czysta biel) | |
| `paper` | `#ebe4d6` | tło sekcji naprzemiennych, kafle | |
| `ink` | `#17211c` | tekst główny | 14,4:1 na `ivory` |
| `green` | `#1f3a2e` | dominanta: nagłówki, tło stopki/sekcji kreatora, tekst na jasnym | 10,8:1 na `ivory` |
| `mid` | `#4a5a4f` | tekst pomocniczy | 6,4:1 na `ivory` |
| `poppy-dk` | `#a82f1c` | akcent: przyciski główne, linki, drobny tekst | 5,9:1 na `ivory`; biały tekst na nim 5,9:1 |
| `poppy` | `#c13a24` | akcent dekoracyjny, duże elementy (nie tekst do 18 px) | 4,7:1 na `ivory` |
Bez czystej bieli i czerni, bez gradientów. Akcent tylko na głównym CTA, jednym słowie w nagłówku i podsumowaniu kreatora.

**Typografia (fonty lokalne, OFL):** nagłówki **Newsreader** (szeryf z charakterem, wariantowy, kursywa w jednym słowie nagłówka), tekst **Hanken Grotesk**. Różni się od Lumi (EB Garamond + DM Sans).
- Skala (mobile → desktop): display 44/48 → `clamp` do 112/104; h2 32/38 → 56/60; h3 22/28; tekst 17/26 (≥ 16 px); etykiety 12–13 px wersaliki tylko w 1–2 miejscach.
- Kontrast skali display : tekst ok. 6:1 na desktopie; w nagłówkach ujemny tracking (−0,02 em), `text-wrap: balance`, ręczne łamanie w hero.
- Wiersz tekstu 45–70 znaków.

**Odstępy i siatka:** 12 kolumn na desktopie, 4 na mobile; asymetria (tekst 7 kolumn, zdjęcie 5 kolumn z wyjściem poza margines); rytm: gęsta sekcja, potem duży oddech; bukiety w układzie redakcyjnym (1 duży + 2 mniejsze, nierówne), na mobile poziomy przewijany pas z `scroll-snap`.
**Zaokrąglenia:** tokeny `2 px` (pola, zdjęcia), `4 px` (przyciski, karty); **bez pigułek i `rounded-2xl`**.
**Ruch:** krzywa `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) dla wejść, `cubic-bezier(0.87, 0, 0.13, 1)` dla przejść między krokami kreatora; czasy 200 / 400 / 700 ms; tylko `transform` i `opacity`; hero: linie nagłówka wsuwają się z przesunięciem (tekst widoczny od razu, LCP nie czeka); kreator: kroki wchodzą po kolei i zmieniają zdjęcie krzyżowym wygaszeniem. Przy `prefers-reduced-motion`: zero ruchu, ten sam układ i treść. Bez przechwytywania przewijania.

## Zdjęcia
Wyłącznie jasne, ciepłe, naturalne światło: bukiety w papierze, dłonie, florystka przy pracy; hero `bouquet-lush-garden` (`assets/photos/crops/hero-bright-*`). Ciemne zdjęcia hero z `assets/` nie są używane. Jednolita obróbka: tylko kadrowanie. Źródła: `docs/CREDITS.md`. Kontrast tekstu na zdjęciach ≥ 4,5:1 mierzony (ciemny pas pod tekstem lub tekst poza zdjęciem).

## Zakazy (anty-AI-slop; wspólne + projektowe)
- Bez gradientów fiolet–niebieski i bez glassmorphism
- Bez wyśrodkowanego hero z hasłem + 2 przyciskami jako domyślnego układu
- Bez sekcji „3 karty z ikoną i krótkim tekstem”; bukiety nie w siatce 3 równych kart
- Bez Inter/Roboto/Poppins jako jedynego fontu
- Bez emoji w nagłówkach i przyciskach
- Bez prawdziwych marek i tekstów w obrazach
- Zaokrąglenia: tylko wartości z tokenów, bez pigułek
- Bez sztucznych logotypów klientów, opinii i liczb (przykładowe treści oznaczone jako demo); ocena gwiazdkowa tylko z wyraźnym „przykład”
- Bez słów: bezproblemowy, rewolucyjny, odblokuj, przenieś na wyższy poziom, innowacyjny, kompleksowy, w dzisiejszym dynamicznym świecie
- **Projektowe:** bez nazwy „Pąk”, haseł z zrzutów, ciemnego motywu domyślnego, zdjęcia w linii nagłówka, „akordeonu pasków” na mobile, „scroll to explore”, domyślnych easingów (`ease`, `linear`), podpisów-wypełniaczy pod cenami (jak w Lumi)

## Mobile-first (obowiązkowe)
- Projektuj i koduj od 360–390 px w górę; makiety i zrzuty najpierw mobilne, desktop jako rozszerzenie (Tailwind: style bazowe = mobile, warianty `sm:`/`md:`/`lg:`; bez `max-width` jako głównej strategii).
- Kolejność treści zgodna z mobilną: najważniejsze (co, gdzie, kiedy, jak się umówić) w pierwszym ekranie.
- Cele dotykowe ≥ 44 px (WCAG min. 24 px), stały pasek akcji (zadzwoń / napisz / umów) w zasięgu kciuka.
- Obrazy responsywne (`srcset`, `sizes`), mniejsze zasoby na mobile; Lighthouse i Core Web Vitals mierzone w trybie mobilnym.
- Test na prawdziwym telefonie (lub emulacji z throttlingiem) przed bramką 3.

## Proces decyzji (autor bez wyczucia estetycznego: „agent proponuje, autor wybiera”)
- Agent **nie pyta o gust**. Sam analizuje referencje (Awwwards, Land-book, CSS Nectar, Dribbble, Behance, siteInspire, Lapa.Ninja, Mobbin) i proponuje kierunek z uzasadnieniem.
- Autor wybiera spośród **min. 3 zrenderowanych wariantów** (mobilny + desktop). Opisy słowne to za mało.
- Ocenę estetyczną zastępują kryteria: kontrast, hierarchia, zakazy anty-slop, porównanie z referencjami, `/slop-audit`. Przy wahaniu wygrywa wariant z mniejszą liczbą elementów.
- Autor decyduje o sprawach strategicznych (metafora, marka, zakres, publikacja); detale (odcienie, kerning) dobiera agent i weryfikuje audytem.
- Agent zaznacza, co faktycznie obejrzał, a czego nie mógł (zablokowane domeny), i nie opisuje wyglądu stron, których nie widział.

## Narzędzia designu AI
Stitch (MCP) + `taste-design` / `stitch-loop` / `top-design` przez komendę `/stitch-site` (Portfolio360 `.claude/skills/stitch-site/`). Przy konflikcie z tym plikiem wygrywa ten plik (paleta, fonty, zakazy, mobile-first, dostępność).

## Dostępność (ma pierwszeństwo przed efektownością)
WCAG 2.1/2.2 AA: kontrast, fokus, klawiatura, alt, etykiety, `prefers-reduced-motion`.
