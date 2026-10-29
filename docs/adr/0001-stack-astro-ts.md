# 0001. Stack strony K1: Astro + TypeScript, kreator bez frameworka

- Status: accepted (wybór autora 2026-10-29; zatwierdzone na bramce 2, 2026-10-29)
- Data: 2026-10-29

## Kontekst
K1 to statyczny landing z kreatorem bukietu: bez bazy, panelu i płatności (BRIEF.md). Cele: Lighthouse mobile ≥ 95, WCAG AA, mobile-first, `noindex` na demie, hosting Cloudflare Pages. Makieta (`docs/variants/hybrid/index.html`) działa w czystym JavaScripcie. Kreator ma w przyszłości stać się widżetem dla wielu kwiaciarni (K4), więc logika musi być oddzielona od widoku.

## Decyzja
- **Astro** (statyczny build) + **TypeScript** w trybie ścisłym.
- Kreator jako mała wyspa w czystym TS/DOM (bez React/Svelte). Silnik reguł w osobnym module (`src/lib/`, patrz ADR 0002), widok w osobnym pliku.
- Zdjęcia przez `astro:assets` (AVIF/WebP, wymiary jawne), fonty lokalnie (Fontsource: Newsreader, Hanken Grotesk), bez CDN i bez zewnętrznych skryptów.
- Testy: Vitest dla modułów TS, testy buildu (`node --test`) jak w Lumi A1 v2; Lighthouse przez `make perf`.
- Stylowanie: ~~Tailwind v4~~ **czysty CSS z tokenami** z `DESIGN.md` (zmiana względem domyślnego wyboru agenta, 2026-10-29: zatwierdzona makieta była w czystym CSS i przeniosła się 1:1; mniej zależności i mniejszy build).
- Wdrożenie: Cloudflare Pages (Direct Upload), subdomena w schemacie płaskim; dopiero za zgodą autora (etap 8).

## Konsekwencje
- Najmniej JavaScriptu na mobile; makieta przenosi się niemal 1:1.
- Widok kreatora (kroki, fokus, `aria-live`) piszemy ręcznie i testujemy; brak wygody frameworka.
- Silnik niezależny od widoku: łatwa podmiana UI i ponowne użycie w K4.

## Rozważane alternatywy
1. Astro + Svelte 5 (wyspa): mniej kodu widoku i druga technologia w portfolio, ale dodatkowe kilkanaście KB JS i zależność dla jednego komponentu.
2. Next.js (React): mocny na rynku i gotowy pod K2, ale ciężki dla statycznego landingu i trudniejszy do utrzymania w Lighthouse ≥ 95.

## Autorstwo
- Pisze autor osobiście: nic w tym ADR (to decyzja o narzędziach); logika flagowa jest w ADR 0002.
- AI może wygenerować: szkielet projektu, układ i CSS, widok kreatora, testy, dokumentację.

## Własnymi słowami (do uzupełnienia przez autora; przygotowanie do rozmowy)
-

## Zmiany w trakcie implementacji (2026-10-29)
- **Czysty CSS zamiast Tailwinda** (patrz wyżej).
- **Fonty przycięte lokalnie** (Newsreader z osią optyczną i Hanken Grotesk, licencja OFL 1.1, bez zastrzeżonej nazwy) do znaków używanych na stronie: ok. 110 KB zamiast ok. 330 KB z pakietów Fontsource; skrypt `scripts/subset-fonts.sh`. Powód: Lighthouse mobile 94 → 99 (LCP 3,1 s → 2,2 s).
