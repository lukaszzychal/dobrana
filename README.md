# Dobrana (kwiaciarnia): „kwiaciarnia, która dobiera bukiet”

Fikcyjna kwiaciarnia z dostawą w Warszawie: landing z **kreatorem bukietu** (4 pytania, żywy podgląd, podpowiedź na bilecik, gotowa wiadomość do zamówienia). Ścieżka K z `docs/PLAN-REALIZACJI.md` (K1). Strona demonstracyjna: dane, ceny i opinie są przykładowe, indeksowanie wyłączone.

## Uruchomienie
```
npm install
npm run dev                        # tryb deweloperski
npm run build && npm run preview   # build produkcyjny (zmienne: szablon w pliku z przykładem)
make lint                          # astro check
make test                          # Vitest (silnik, kroki, wiadomość) + testy buildu
```
Node ≥ 22.13. Wdrożenie: `docs/DEPLOY.md` (tylko za zgodą autora).

## Stack i decyzje
Astro (statyczny) + TypeScript ścisły, czysty CSS z tokenami, kreator bez frameworka; ADR w `docs/adr/` (0001 stack, 0002 dopasowanie, 0003 zamówienie jako wiadomość). Fonty przycięte do używanych znaków (`scripts/subset-fonts.sh`), zdjęcia Pexels (`docs/CREDITS.md`).

## Struktura
- `src/lib/`: silnik dopasowania (`matcher.ts`), kroki (`quiz.ts`), zamówienie (`order.ts`), podpowiedzi (`notes.ts`) + testy.
- `src/data/bouquets.json`: bukiety i tagi (wagi i tagi zatwierdza autor, ADR 0002).
- `src/scripts/quiz.ts`: sterownik kreatora (DOM).
- `docs/`: brief, design, referencje, warianty i makieta (`docs/variants/hybrid/`), audyty.

## Stan
Etapy 0–4 i 5 (implementacja) gotowe; audyt wstępny w `docs/audit/audit-2026-10-29.md`. Czeka bramka 3 (autor). Szczegóły: `STATUS.md`.
