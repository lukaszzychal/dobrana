# Brief: Dobrana (K1)

> Etap 1 flow, 2026-10-29. Koncepcja A wybrana przez autora; nazwa **robocza** (fikcyjna marka, dostępność nazwy do sprawdzenia przed jakąkolwiek publikacją). Materiały: `docs/references/` (prompt, analiza, zrzuty), `docs/CREDITS.md` (zdjęcia).

## Cel i odbiorca
**Cel (biznesowy):** pokazać stronę-doradcę dla fikcyjnej kwiaciarni z dostawą: klient nie zna się na kwiatach, odpowiada na kilka pytań i dostaje trafiony bukiet oraz gotową podpowiedź na bilecik. Landing nastawiony na konwersję (zapytanie/zamówienie), nie katalog. Cel portfolio: pokazać kreator jako zalążek produktu (ścieżka K: od wizytówki po SaaS).

**Odbiorcy (persony fikcyjne, do testu 3 sekund):**
- **Kuba, 32 lata:** kupuje kwiaty dla partnerki, nie zna nazw ani cen, ogląda na telefonie w drodze. Potrzebuje decyzji w minutę.
- **Ania, 45 lat:** kwiaty na podziękowanie dla nauczycielki. Zależy jej na cenie, terminie i na tym, co napisać na bilecie.
- **Marek, 58 lat:** rocznica ślubu. Chce, żeby wyszło elegancko i bez pomyłki.

## Metafora (jedno zdanie)
„Wchodzisz bez pomysłu, florystka zadaje cztery pytania i kładzie Ci w rękach właściwy bukiet.”
Z koncepcji B przejmujemy jeden detal: gotowa podpowiedź na bilecik jako zapamiętywalny element końcówki kreatora.

**Kierunek (do rozwinięcia w etapie 2, 3 warianty wizualne i tak powstaną w `/stitch-site`):** kość słoniowa + głęboka butelkowa zieleń, akcent czerwony mak (inna paleta niż Lumi); szeryf z charakterem w nagłówkach + neutralny grotesk (fonty lokalne, OFL); jeden efekt-bohater: kreator jako rozmowa (pytania wchodzą po kolei, obok żywy podgląd bukietu); pozostałe sekcje statyczne; ostre kontrasty i mało kart, żeby nie wyglądać jak szablon.

## Zakres
**MVP (K1):**
- Landing wg promptu autora, 10 sekcji: hero, popularne bukiety, „Nie wiesz, jakie kwiaty wybrać?”, kreator, okazje, dlaczego my, jak to działa, opinie, końcowe CTA, stopka (kontakt, FAQ, linki).
- Kreator: 4 kroki (dla kogo, okazja, nastrój, budżet), **żywy podgląd rekomendacji** już po pierwszych odpowiedziach, wynik: bukiet + cena „od” + podpowiedź na bilecik + przycisk zamówienia.
- Zamówienie = przygotowana wiadomość (WhatsApp/e-mail) z bukietem, życzeniem i danymi dostawy; bez płatności.
- Bukiety w pliku JSON (8–10 pozycji, własne nazwy i ceny przykładowe), reguły dopasowania jako czysty moduł TypeScript z testami.
- Tylko polski. Mobile-first (390 px najpierw). Dostępny z klawiatury, wynik kreatora w `aria-live`, pełny zamiennik przy `prefers-reduced-motion`.
- Bez JavaScriptu: widać pełną listę bukietów i link do kontaktu (kreator jest ulepszeniem).

**Później (ścieżka K):** K2 zamówienia i dostawa (sloty, strefy, płatność sandbox), K3 panel florysty, K4 kreator jako produkt dla wielu kwiaciarni.

**Poza zakresem K1:** baza danych, panel administracyjny, konta użytkowników, płatności, prawdziwe obietnice dostawy, wersja angielska, kopiowanie marki i układu z zrzutów („Pąk”).

## Treści
| Element | Status |
|---|---|
| Nazwa „Dobrana” | robocza, fikcyjna; sprawdzić zajętość przed publikacją |
| Zdjęcia | są: 34 z Pexels (`assets/photos/`), źródła w `docs/CREDITS.md`; hero jasne wybrane w etapie 2: `bouquet-lush-garden` (`crops/hero-bright-*`), zapasowe `bouquet-roses-lilac-wrap`; ciemne zdjęcia hero nie są używane w koncepcji A |
| Bukiety (8–10: nazwa, opis, cena „od”, nastrój, okazja, budżet) | do napisania przez agenta, zastępnik demo |
| Teksty (nagłówki, CTA, FAQ, „jak to działa”) | do napisania przez agenta w 3 opcjach z rekomendacją; autor wybiera |
| Opinie klientów | zastępnik demo, oznaczone jako przykładowe, bez zmyślonych statystyk |
| Dane firmy (adres Warszawa, godziny, strefa dostawy, telefon, WhatsApp) | zastępnik demo; obietnica „zamów do godziny X” oznaczona jako fikcyjna |
| Logo/znak | prosty wordmark z typografii, do zaprojektowania w etapie 2 |

## Propozycje nagłówka hero (robocze; 3 opcje, rekomendacja: **2**)
1. „Cztery pytania i bukiet gotowy.” (konkretne, ale mało emocji)
2. „Nie musisz znać się na kwiatach. Wystarczy, że kogoś lubisz.” (ludzkie, wprost uzasadnia kreator, podoba mi się, że nikogo nie pouczą)
3. „Kwiaty, które trafiają w sedno.” (bezpieczne, ale generyczne)

Rekomendowałem 2 i autor ją wybrał (2026-10-29). **Korekta:** po obejrzeniu zrzutów (klatka 18) pierwsze zdanie „Nie musisz znać się na kwiatach.” jest praktycznie identyczne z nagłówkiem hero w referencji („Nie musisz znać się na kwiatach. Wystarczy, że znasz tę osobę.”). Mój wcześniejszy opis („nie powtarza haseł z zrzutów”) był błędny. **Rozstrzygnięte (bramka 1, 2026-10-29): autor zostawia wybrany nagłówek** (świadomie, mimo podobieństwa pierwszego zdania do referencji). Alternatywy zachowane na wypadek zmiany zdania:
- a) „Wystarczy, że kogoś lubisz.” + podtytuł „Resztę dobierzemy my: cztery pytania i bukiet gotowy.” (zachowuje najlepszą połowę, bez zdania z referencji)
- b) „Nie znasz się na kwiatach? Wystarczy, że kogoś lubisz.” (ten sam sens, inna konstrukcja, nadal blisko referencji)
- c) „Kogoś lubisz? Resztę wybierzemy my.” (krótsze, inny rytm)

## Metryki sukcesu
- Lighthouse ≥ 95 (Performance, Accessibility, Best Practices, SEO; SEO < 100 tylko przez `noindex`), mobile najpierw.
- WCAG 2.1/2.2 AA; pola dotykowe ≥ 44 px; kontrast tekstu na zdjęciach ≥ 4,5:1 (mierzony).
- Kreator: do wyniku w ≤ 4 krokach i ≤ 60 s; w pełni obsługiwany klawiaturą; testy jednostkowe reguł dopasowania (każdy bukiet osiągalny, brak pustego wyniku).
- Test 3 sekund z drugą osobą: wie, co to za firma i jak dostać bukiet.
- Waga strony na mobile: zdjęcia AVIF/WebP, bez bibliotek React; efekty w CSS/vanilla.

## Decyzje przekrojowe
- Mobile-first (390 px). Indeksowanie wyłączone na demie (`ALLOW_INDEXING=false`, `noindex`); SEO/GEO/AI-SEO przygotowane za flagą, niekoniecznie wdrożone.
- Analityka (PostHog/GA) tylko za flagą, wyłączona na demie.
- Zdjęcia z Pexels z wpisem w `docs/CREDITS.md`; bez marek i bez sugerowania poparcia przez osoby ze zdjęć.
- Inspiracje (Magic UI, Motion Primitives) tylko jako pomysły; nie instalujemy Taste Skill.

## Ryzyka i pytania otwarte
- **Podobieństwo do „Pąk”:** zrzuty są punktem wyjścia, ale paleta, nazwa, teksty i układ muszą być własne (sprawdzić w `/slop-audit` i w teście porównawczym ze zrzutami).
- **Ciepły „rzemieślniczy” szablon** może wyglądać znajomo: odpowiedzią są ostra typografia, mało kart i jeden wyraźny efekt.
- **Logika rekomendacji** to rdzeń: reguły opisać w ADR; autor akceptuje je (część „human decides”), agent pisze kod i testy.
- Dopasowanie jasnych zdjęć do koncepcji A (hero) i spójność kolorystyczna zdjęć ze stocków.
- Kurier na zdjęciu `process-courier` to rozpoznawalna osoba: tylko w neutralnym kontekście, z oznaczeniem demo.
- Do ustalenia (nieblokujące): miasto (przyjęto Warszawę), godzina graniczna dostawy (fikcyjna).

## Następny krok
Etap 2: referencje i system designu (`DESIGN.md`) z `top-design` i `frontend-design`; analiza zrzutów z `docs/references/` (pozostałe 37 klatek), potem etap 3: `/stitch-site` z ≥ 3 wariantami wizualnymi koncepcji A i bramka 1.
