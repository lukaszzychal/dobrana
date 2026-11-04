# Wdrożenie: Dobrana K1 na Cloudflare Pages

Stan (2026-10-29): **wdrożone na `https://dobrana-wizytowka.pages.dev`** (projekt założony przez API za zgodą autora, pliki wgrał autor przez `make deploy`). Domena własna `https://dobrana-wizytowka.lukaszzychal.dev` dodana 2026-10-29 (projekt Pages + CNAME proxied w strefie `lukaszzychal.dev`, status `active`, HTTP 200, `noindex`). Wdrożenie wymaga zgody autora; `wrangler login` i `make deploy` uruchamia autor (jak przy Lumi). `wrangler login` został już wykonany 2026-10-29.

## Docelowa konfiguracja (propozycja)
| Element | Wartość |
|---|---|
| Projekt Pages | `dobrana-wizytowka` (Direct Upload, bez Gita) |
| Adres | `https://dobrana-wizytowka.pages.dev` na start; docelowo `https://dobrana-wizytowka.lukaszzychal.dev` (`dobrana.lukaszzychal.dev` zostaje wolne na hub ścieżki K) |
| Build | `ALLOW_INDEXING=false SITE_URL=https://dobrana-wizytowka.lukaszzychal.dev npm run build` → `dist/` |
| Indeksowanie | **wyłączone** (meta `noindex`, `robots.txt` Disallow, nagłówek `X-Robots-Tag` w `public/_headers`) |
| Nagłówki | `public/_headers` (CSP `script-src 'self'`, HSTS itd.); CSP nie była testowana na żywo (podgląd Astro nie stosuje `_headers`): sprawdzić po wdrożeniu |

## Kroki
1. **Utworzenie projektu Pages** (zgoda autora): `POST /accounts/<ID>/pages/projects` z `{ "name": "dobrana-kwiaciarnia", "production_branch": "main" }` (API przez MCP).
   **Uwaga (2026-10-29):** `npx wrangler pages project create ...` uruchomione **w katalogu projektu** (wrangler 4.155) przejmuje „autokonfigurację”: dopisuje adapter `@astrojs/cloudflare` do `astro.config.mjs`, zależność `wrangler`, skrypty `deploy`/`preview`, plik `wrangler.jsonc` i `public/.assetsignore`, po czym próbuje budować jako Workers i kończy się błędem wersji Node. **Nie uruchamiaj tej komendy w repozytorium.** Jeśli musisz użyć wranglera do utworzenia projektu: z neutralnego katalogu (`cd /tmp`) i z flagą `--force`. Jeśli autokonfiguracja już zadziała: `git restore` zmienionych plików (`.gitignore`, `astro.config.mjs`, `package.json`, `package-lock.json`, `tsconfig.json`), usuń `wrangler.jsonc` i `public/.assetsignore`, wykonaj `npm ci` i `npm test`.
2. **Wgranie plików** (robi autor): `make deploy` (build + `npx wrangler pages deploy dist --project-name dobrana-wizytowka --branch main`). Ta komenda wgrywa gotowy katalog `dist/` i nie zmienia projektu.
3. **Domena własna** (osobna zgoda): `POST /accounts/<ID>/pages/projects/dobrana-kwiaciarnia/domains` z `{ "name": "dobrana-wizytowka.lukaszzychal.dev" }`.
4. **DNS** (osobna zgoda): `CNAME dobrana-kwiaciarnia → dobrana-wizytowka.pages.dev` (proxied) w strefie `lukaszzychal.dev`. Nie dotyka głównej domeny, `www`, poczty ani `lumi-wizytowka`.

## Po wdrożeniu (weryfikacja)
- `curl -sI https://dobrana-wizytowka.pages.dev/`: 200 i nagłówki z `_headers`.
- Przeglądarka: pełne ścieżki kreatora (ręczny kreator, okazja z listy, wybór bukietu), kopiowanie wiadomości, menu mobilne, konsola bez błędów CSP.
- securityheaders.com / Mozilla Observatory (cel A/A+), PageSpeed Insights mobile (cel ≥ 95), `make perf URL=...`.

## Wycofanie
Usunięcie rekordu CNAME i projektu Pages; inne projekty i poczta nie są dotknięte.

## Weryfikacja na żywo (2026-10-29)
- HTTP 200, 404 dla nieistniejącej ścieżki, `/polityka-prywatnosci/` 200, `robots.txt` Disallow.
- Nagłówki z `_headers` działają: CSP (`script-src 'self'`), HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex, nofollow`; meta `noindex` w HTML.
- Kreator na żywo: wszystkie ścieżki przechodzą, 0 błędów konsoli (CSP niczego nie blokuje).
- Lighthouse mobile na żywo: 100 / 100 / 100 / SEO 66 (tylko przez `noindex`), LCP 1,7 s, CLS 0,01, TBT 0.
- Raport: `docs/audit/lighthouse-live-mobile.report.json` (poza repo).

## Zmiana nazw i hub (2026-11-04)
Adres K1 był niezgodny z zasadami (`docs/DOMAINS-AND-LINKING.md`: podprojekt = `<marka>-<etap>`). Zmieniono na **`dobrana-wizytowka`** (etap 1 = wizytówka, jak `lumi-wizytowka`; `kreator` zostaje dla K4). Stary projekt Pages `dobrana-kwiaciarnia`, jego domena i CNAME **usunięte** (za zgodą autora); stary adres nie działa.
- K1: Pages `dobrana-wizytowka`, `https://dobrana-wizytowka.lukaszzychal.dev/`; w stopce link do huba (`hubUrl` w `src/config.ts`, test w `tests/build.test.mjs`).
- Hub: `projects/kwiaciarnia/hub` (Astro, PL), Pages `dobrana-hub`, `https://dobrana.lukaszzychal.dev/`; K1 „Gotowe” z linkiem, K2-K4 „W planie” bez linków. Wdrożenie: `make deploy` w `hub/`.
