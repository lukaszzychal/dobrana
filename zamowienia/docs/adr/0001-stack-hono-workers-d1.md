# ADR 0001: Stack K2: Astro + Hono na Cloudflare Workers + D1

- Status: zaakceptowane (decyzja autora 2026-11-22)
- Kontekst: K2 dodaje do K1 koszyk, reguły dostawy i płatność testową, więc potrzebny jest backend i baza. Klasa wg `docs/STACK-DECISION.md`: K4 (sprzedaż) z logiką specyficzną. Filtr różnorodności (5b): WooCommerce jest w A3, Laravel w A5, a Symfony + Mercure realizuje prawie ten sam zakres w B2-B3 (zamówienia i panel kuchni restauracji).

## Opcje
| Opcja | Plusy | Minusy |
|---|---|---|
| **Hono + Cloudflare Workers + D1** (rekomendacja) | TypeScript na brzegu sieci, bez serwera i kosztów stałych; ten sam Cloudflare i domena co K1; wspólny kod z kreatorem K1 (`bouquets.json`, typy); K3 (panel na żywo) przez Durable Objects; nowa technologia w portfolio | nie PHP; D1 (SQLite) ma limity rozmiaru i zapytań; zależność od Cloudflare |
| Laravel + Livewire na VPS 6 | PHP (rynek pracy), panel w Filament | Laravel już w A5; utrzymanie serwera |
| Symfony + Turbo na VPS 6 | PHP | powtarza zakres B2-B3, mała wartość dla portfolio |

## Decyzja
**Hono na Cloudflare Workers + D1**, front statyczny w Astro w stylu K1 serwowany przez Worker (statyczne zasoby), API pod `/api/*`. Słowa autora: wybór opcji „Hono + Cloudflare Workers + D1 (Recommended)”.

## Konsekwencje
- Ceny i dostępność okien liczone wyłącznie po stronie Workera; front tylko wyświetla.
- Migracje D1 w repozytorium (`migrations/`), lokalna baza przez Wrangler; testy API na lokalnej D1 (Vitest + `@cloudflare/vitest-pool-workers`).
- Zasoby Cloudflare (Worker, D1, domena) tworzone za zgodą autora; nigdy `wrangler pages project create` w repo (zasada 12 w `docs/AI-FLOW.md`).
- K3 (panel florysty na żywo) zbudowany na tym samym Workerze z Durable Objects.
