# STATUS: Dobrana (kwiaciarnia, K1)

> Prowadzony przez `/run-flow`. Źródło prawdy o postępie; nowa sesja wznawia od tego pliku (`/run-flow K1`).

- Aktualny etap: **5 (implementacja) gotowa, 7 (audyt wstępny) zrobiony, 8 (wdrożenie) przygotowane; czeka BRAMKA 3 (autor)**; raport: `docs/audit/audit-2026-10-29.md`
- Ostatnia aktualizacja: 2026-10-29

## Bramki (decyzje autora)
| Bramka | Stan | Data | Decyzja / uwagi |
|---|---|---|---|
| 1 Kierunek (warianty) | **zaliczona** | 2026-10-29 | autor zatwierdził hybrydę (makieta `docs/variants/hybrid/`, „podoba mi się wygląd”) i zostawił nagłówek „Nie musisz znać się na kwiatach. Wystarczy, że kogoś lubisz.” mimo podobieństwa pierwszego zdania do referencji |
| 2 Makiety + ADR | **zaliczona** | 2026-10-29 | autor zatwierdził ADR 0001–0003 i makietę (stronę HTML `docs/variants/hybrid/index.html`) |
| 3 Jakość (audyt, test 3 s, ręczny element) | **czeka na autora** | | audyt wstępny zielony (Lighthouse mobile 99/100/100, testy 31+6); autor: obejrzeć stronę na telefonie i desktopie, sprawdzić ścieżki kreatora, test 3 sekund z drugą osobą, zatwierdzić wagi i tagi (ADR 0002) oraz teksty |
| 4 Publikacja | oczekuje | | |

## Etapy
| Etap | Stan | Artefakty / dowody |
|---|---|---|
| 0 Start | gotowe | szkielet z `template/`, materiały w `docs/references/`, 34 zdjęcia i `docs/CREDITS.md` |
| 1 Brief | gotowe | `BRIEF.md`: koncepcja A „Dobrana” (wybór autora 2026-10-29), tylko PL |
| 2 System designu + referencje | gotowe | `DESIGN.md`, `.stitch/DESIGN.md`, `.stitch/SITE.md`, `docs/references/analysis.md` (47 klatek), jasne hero `bouquet-lush-garden` |
| 3 Warianty | gotowe (desktop; mobile obejrzany tylko dla V2) | projekt Stitch `projects/7628097229055369980`; 3 ekrany desktop + 1 dodatkowy; `docs/variants/README.md` |
| 4 Architektura + makiety | gotowe | `docs/adr/0001–0003` (wybory autora 2026-10-29, wszystkie zgodne z rekomendacją), makieta `docs/variants/hybrid/` |
| 5 Implementacja | gotowe | Astro + TS, `src/lib/` (silnik, kroki, zamówienie, podpowiedzi), `src/scripts/quiz.ts`, 31 testów jednostkowych + 6 buildu |
| 6 Materiały | częściowo | 34 zdjęcia Pexels (`docs/CREDITS.md`); teksty to szkice zatwierdzone wizualnie |
| 7 Audyt | wstępny gotowy | `docs/audit/audit-2026-10-29.md`; brak jeszcze `/slop-audit` i drugiej opinii modelu |
| 8 Wdrożenie | przygotowane | `docs/DEPLOY.md`, `make deploy` (nie uruchomione; wymaga zgody autora) |
| 9 Opakowanie | | |
| 10 Retro | | |

## Decyzje
-

## Otwarte pytania / blokery
-

## Ostatni audyt
-

## Decyzje (2026-10-29)
- Koncepcja A „Dobrana”, tylko PL (autor). Hero: jasne `bouquet-lush-garden` (autor zlecił wybór agentowi).
- Nagłówek hero wybrany przez autora: „Nie musisz znać się na kwiatach. Wystarczy, że kogoś lubisz.” **Uwaga:** pierwsze zdanie jest prawie identyczne z hero w referencji „Pąk”; propozycje poprawki w `BRIEF.md` (rekomendacja: „Wystarczy, że kogoś lubisz.”), do rozstrzygnięcia przy bramce 1.

## Otwarte pytania / blokery
- **Stitch (2026-10-29):** generacja działa, ale ekrany pojawiają się w `list_screens` po kilku minutach, mimo komunikatu „The operation timed out” (nie ponawiać; sprawdzać listę). Pobieranie HTML przez `download_file` działa, zrzuty PNG przekraczają 16 MB.
- Mobile obejrzany tylko dla V2 (podgląd Mobile 390 w Stitchu); dla wybranego wariantu zweryfikować mobile przed portowaniem.
- Wersja 4. wariantu („Dobrana — Landing Page”) z krótkiego promptu nie była oceniana.

## 2026-10-29: wdrożenie demo
Strona wdrożona na https://dobrana-kwiaciarnia.pages.dev (noindex). Weryfikacja na żywo przeszła (nagłówki, kreator bez błędów CSP, Lighthouse mobile 100/100/100). Zostaje: bramka 3 na prawdziwym telefonie (adres wyżej), test 3 sekund, zatwierdzenie wag i tagów, decyzja o domenie własnej.
Domena własna dodana: https://dobrana-kwiaciarnia.lukaszzychal.dev (CNAME + domena w projekcie Pages, aktywna).

## 2026-10-29: bramka 3 zatwierdzona przez autora
Autor zatwierdził: sprawdzenie na telefonie, test 3 sekund, wagi i tagi dopasowania (8 bukietów, ADR 0002) oraz „jeden ręczny element”. Następny etap: 8 (pakowanie, retro) i decyzja o publikacji (bramka 4, push i wdrożenie tylko z wyraźną zgodą).

## 2026-11-04: nazwy i hub
K1 przeniesione na `https://dobrana-wizytowka.lukaszzychal.dev/` (stary `dobrana-kwiaciarnia` usunięty), hub `https://dobrana.lukaszzychal.dev/` wdrożony (`projects/kwiaciarnia/hub`). Link K1 -> hub w stopce, hub -> K1 w etapie 01. Zostaje: karta `dobrana` w `data/business-demos.ts` na stronie autora (demoUrl = hub), iPhone 16 Pro i Android w testach mobilnych.

## 2026-11-04: testy mobilne domknięte (iOS), Android niewykonalny lokalnie
- iPhone SE i iPhone 16 Pro (Safari, Maestro, `tests/mobile/kreator-ios.yaml` i `kreator-ios-duzy.yaml`): pełny przepływ kreatora przechodzi.
- Znaleziony i naprawiony problem: na 16 Pro piąta opcja kroku „nastrój” była całkowicie schowana pod przyklejonym paskiem „Wstecz / Dalej”. Krótkie opcje (<= 16 znaków) są teraz w dwóch kolumnach na telefonach; etykiety budżetu mają twardą spację przed „zł”.
- Android: emulator `Medium_Phone_API_35` nie startuje (`No initial system image for this configuration!`, brak kompletnego obrazu systemu arm64). Wymaga pobrania obrazu (kilka GB) przez `sdkmanager`; niewykonane bez zgody autora.

## 2026-11-04 (wieczór): Android
- Obraz systemu `android-35 google_apis_playstore arm64-v8a` był niekompletny (brak `system.img` i innych); usunięty i pobrany od nowa (`sdkmanager`). Emulator `Medium_Phone_API_35` startuje, ma Chrome.
- K1 wdrożony z poprawką dwóch kolumn (200, `noindex`).
- Przepływ `tests/mobile/kreator-android.yaml` (Chrome, adres na żywo, obsługa ekranów startowych Chrome: „Use without an account”, „Got it”): przechodzi kroki 1-2 (hero, „Dla kogo”, „Jaka to okazja”); krok 3 przerwany, bo Chrome zaznaczył tekst przycisku „Dalej” (pasek Copy/Share). Dodano `user-select:none` na `.btn`, `.opt span` i `.qnav button`; **wymaga wdrożenia i ponownego uruchomienia testu Androida**.
- Obserwacja: dwie kolumny działają też w kroku „okazja” (etykiety krótkie), na Androidzie wyglądają dobrze.
- **2026-11-04: Android domknięty.** K1 z `user-select:none` wdrożony (200); `tests/mobile/kreator-android.yaml` (Chrome, emulator `Medium_Phone_API_35`, adres na żywo) przechodzi cały przepływ do wyniku. Testy mobilne: iPhone SE, iPhone 16 Pro i Android: wszystkie zielone.

## 2026-11-09: poprawki wyglądu i hub EN
- K1: z sekcji usunięto etykiety nad nagłówkami (zostają w hero i kreatorze), kadr miniatury „Urodziny” ustawiony na kartkę i gerbery; test pilnuje, by wzór nie wrócił. Testy 31 + 9.
- Hub: wersja EN `/en/` (słownik PL/EN, przełącznik języka, K1 „Polish only”), testy 5/5. Wdrożone: K1, hub PL i EN (200, `noindex`).
- Karta EN na stronie autora prowadzi do `/en/` (commit lokalny w repo strony autora, push robi autor).
- Decyzje autora: K2 na później; indeksowania nie włączać.

## 2026-11-24: link do K2 (zamówienie z dostawą)
- Przy każdym bukiecie kolekcji link „Zamów z dostawą →”, a w wyniku kreatora główny przycisk „Zamów z dostawą” (bukiet i treść bileciku przechodzą do K2 w adresie). Adres K2: `ordersUrl` w `src/config.ts` (`ORDERS_URL`, domyślnie `https://dobrana-zamowienia.lukaszzychal.dev`). Test buildu sprawdza linki.
- **Nie wdrażać K1 z tą zmianą przed wdrożeniem K2** (inaczej link prowadzi donikąd).
- `tsconfig.json` K1 wyklucza podprojekty `zamowienia/` i `hub/` (miały własne konfiguracje; `astro check` K1 zgłaszał ich błędy).
