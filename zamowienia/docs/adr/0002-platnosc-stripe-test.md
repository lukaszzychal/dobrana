# ADR 0002: Płatność w K2: Stripe Checkout w trybie testowym

- Status: zaakceptowane (decyzja autora 2026-11-22)
- Kontekst: zasada flow: płatności tylko w sandboxie, oznaczone jako demo. Rynek PL wymaga BLIK i Przelewy24.

## Opcje
| Opcja | Plusy | Minusy |
|---|---|---|
| **Stripe Checkout, tryb testowy** (rekomendacja) | karta, BLIK i Przelewy24 jako metody testowe; hostowana strona płatności (mniejszy zakres PCI); dobra dokumentacja i webhooki | konto zakłada autor; dostępność BLIK/P24 zależy od kraju konta i PLN |
| Przelewy24 sandbox | polska bramka bezpośrednio | rejestracja konta sandbox, wolniejsza integracja |
| Symulacja płatności | bez konta | najmniej realistyczna dla portfolio |

## Decyzja
**Stripe Checkout w trybie testowym.** Słowa autora: wybór opcji „Stripe w trybie testowym (Recommended)”.

## Konsekwencje
- Zamówienie powstaje po stronie Workera ze statusem „oczekuje na płatność”; sesja Checkout z kwotą policzoną na serwerze; webhook `checkout.session.completed` z weryfikacją podpisu i idempotencją ustawia „opłacone”.
- Klucze: tylko testowe (`sk_test_`, `whsec_`), lokalnie w `.dev.vars` (gitignore), na Cloudflare jako sekrety Workera ustawiane przez autora lub za jego zgodą. Nigdy w czacie ani w repozytorium.
- Na każdej stronie baner: płatności testowe, nic nie zostanie pobrane ani dostarczone.
