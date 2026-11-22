# Dobrana: zamówienia i dostawa

> Demo projektu K2 z portfolio „Od wizytówki do SaaS”. Dane i marka są fikcyjne.

![CI](https://img.shields.io/badge/CI-pending-lightgrey)

## Cel
Drugi etap ścieżki K: klient kupuje bukiet z dostawą na konkretną godzinę, płaci (tylko tryb testowy) i dostaje potwierdzenie ze statusem zamówienia.

## Live demo
- Adres: jeszcze brak (docelowo https://dobrana-zamowienia.lukaszzychal.dev/)
- Konto demo: brak (bez kont klientów w MVP) (dane z seedera)

## Stack
Astro (statyczny front, styl K1) + Hono na Cloudflare Workers (API) + D1 (SQLite) + Stripe Checkout w trybie testowym; TypeScript ścisły, Vitest, Playwright (ADR 0001, 0002)

## Architektura
```mermaid
flowchart LR
  A[Użytkownik] --> B[Aplikacja] --> C[(Baza)]
```

## Uruchomienie
```bash
cp .env.example .env
make up
```

## Jakość
Lighthouse ≥ 95, WCAG AA, nagłówki A/A+; wyniki w `docs/audit/`. Decyzje: `docs/adr/`.

## Zrzuty i wideo
(po makietach)

## Licencja
Zobacz `LICENSE`.
