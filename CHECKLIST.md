# CHECKLIST: Dobrana (kwiaciarnia, K1)

> Źródło wzorców: Portfolio360 `docs/source/artifact-portfolio-demo-plan.md`. `/new-project` dokleja tu listę konkretnego projektu.

## Standard jakości strony
- [ ] Lighthouse: Performance, Accessibility, Best Practices, SEO ≥ 95
- [ ] SEO: title, meta description, H1–H3, alt, sitemap.xml, robots.txt, schema.org
- [x] Mobile od 360 px, menu mobilne, duże cele kliknięcia (zmierzone: 390 px, wszystkie cele ≥ 44 px; menu mobilne: brak, nawigacja ukryta, CTA w nagłówku)
- [ ] Baner cookies zgodny z RODO (analityka po zgodzie, równorzędne „Odrzuć”)
- [x] Polityka prywatności i klauzula przy formularzach (przykładowe, fikcyjna firma) (polityka przykładowa; formularzy brak)
- [ ] Nagłówki bezpieczeństwa (HTTPS, HSTS, CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), A/A+
- [x] Obrazki WebP/AVIF, lazy loading, minimalny JS (AVIF + WebP, JS ok. 4 KB)
- [ ] Formularze: walidacja po obu stronach, honeypot lub Turnstile
- [x] 404 i favicon

## Szybkość i scoring (szczegóły i narzędzia: Portfolio360 `docs/PERF-TESTING.md`)
- [ ] Lighthouse (DevTools, Mobile, incognito, build produkcyjny, mediana z 3 uruchomień): 4 kategorie ≥ 95; raport w `docs/audit/`
- [ ] Core Web Vitals w labie: LCP < 2,5 s, CLS < 0,1, TBT < 200 ms (proxy INP); TTFB < 0,8 s
- [ ] Chrome DevTools: Performance/Network (Slow 4G, CPU 4×), Coverage; brak nieużywanego JS/CSS, brak render-blocking
- [ ] Budżet wagi: pierwsze załadowanie mobile ≤ ~1 MB, JS ≤ ~100 KB (sprawdza `lighthouserc.json`)
- [ ] Lighthouse CI w pipeline (`make perf-ci`), próg jako bramka
- [ ] Po wdrożeniu: PageSpeed Insights (lab + CrUX, gdy jest ruch) i WebPageTest; zrzuty do case study
- [ ] Nagłówki: securityheaders.com / Mozilla Observatory A/A+, SSL Labs A
- [ ] Walidacja: W3C Validator, Rich Results Test / Schema Validator bez błędów

## Mobile-first
- [x] Projekt i kod od 360–390 px w górę; makiety i zrzuty najpierw mobilne
- [ ] Najważniejsze informacje i akcja (zadzwoń / umów) w pierwszym ekranie mobile
- [x] Cele dotykowe ≥ 44 px; stały pasek akcji w zasięgu kciuka (cele ≥ 44 px; stały pasek akcji: nie dotyczy, CTA w nagłówku i kreator)
- [x] `srcset`/`sizes`; Lighthouse i CWV w trybie mobilnym ≥ 95 / zielone (Lighthouse mobile 99/100/100, SEO 66 przez noindex)
- [ ] Test na prawdziwym telefonie lub emulacji z throttlingiem

## SEO, GEO i SEO dla AI (szczegóły: Portfolio360 `docs/SEO-GEO.md`)
Podział: **przygotowane** = kod, dane strukturalne i testy lokalne gotowe, włączane flagą; **wdrożone** = opcjonalnie, po decyzji autora (indeksowanie na demo domyślnie WYŁĄCZONE, `ALLOW_INDEXING=false`). Odhaczamy „przygotowane”; „wdrożone” tylko gdy autor zdecyduje.
- [ ] SEO techniczne: title/description/H1, canonical, sitemap, robots, hreflang, Core Web Vitals zielone, treść w HTML bez JS, OG/Twitter Card
- [x] Decyzja o indeksowaniu zapisana w README (`ALLOW_INDEXING`; demo z fikcyjnymi danymi domyślnie noindex) (`.env.example`, DEPLOY.md)
- [ ] GEO lokalne (strony lokalnych firm): spójne NAP, JSON-LD właściwego typu, `openingHoursSpecification`, `geo`, strony usług, przewodnik GMB
- [ ] GEO/AI: odpowiedź najpierw, FAQ + `FAQPage`, `Organization`/`Person` + `sameAs`, autor i daty, semantyczny HTML
- [x] `robots.txt`: świadoma decyzja o crawlerach AI (wyszukiwanie/cytowanie vs trening); opcjonalnie `llms.txt`
- [ ] Rich Results Test / Schema Validator bez błędów; brak fikcyjnych ocen w danych strukturalnych
- [ ] Pomiar widoczności w AI (miesięcznie, 5–10 pytań) zapisany w `docs/audit/`

## Standard dostępności (WCAG 2.1/2.2 AA)
- [ ] Alt, kontrast ≥ 4,5:1 (UI 3:1), informacja nie tylko kolorem, 200% zoom i 320 px bez poziomego scrolla
- [ ] Pełna obsługa klawiaturą, widoczny fokus, „Przejdź do treści”, brak pułapek, cele ≥ 24×24 px
- [x] `prefers-reduced-motion`, karuzele do zatrzymania (zamiana zdjęcia i przewijanie bez animacji; karuzel brak)
- [x] `lang`, etykiety pól, czytelne błędy, spójna nawigacja
- [ ] Semantyczny HTML, ARIA tylko gdy konieczna, test z czytnikiem ekranu
- [ ] axe w CI, ręczny przebieg ścieżki klawiaturą, deklaracja dostępności

## Standard prezentacji
- [ ] Live demo pod własnym adresem + baner „demo”
- [ ] Konto demo z seederami (dane na stronie projektu)
- [ ] README: cel, stack, diagram, zrzuty, `docker compose up`
- [ ] GIF/wideo 30–60 s
- [ ] Case study na hubie (problem → rozwiązanie → efekt)
- [ ] Wpis Medium/LinkedIn
- [ ] Monitor w Uptime Kuma

## Flow AI (bramki)
- [ ] Bramka 1: kierunek (metafora, referencje, `DESIGN.md`)
- [ ] Bramka 2: makieta + ADR
- [ ] Bramka 3: audyt zielony, test 3 sekund, ręczny element
- [ ] Bramka 4: publikacja
- [ ] Retrospektywa i aktualizacja `PLAN-REALIZACJI.md`

## Lista projektu
-
