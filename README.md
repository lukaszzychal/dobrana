# Dobrana — from a business card to SaaS

[![CI](https://github.com/lukaszzychal/dobrana/actions/workflows/ci.yml/badge.svg)](https://github.com/lukaszzychal/dobrana/actions/workflows/ci.yml)

A fictional Warsaw flower shop built in stages, from a static landing page to a small SaaS. Each stage is a live demo on its own subdomain. All data, prices and people are fictional, payments run in Stripe **test mode**, and search indexing is off.

**Hub:** https://dobrana.lukaszzychal.dev (Polish, with an English version)

| Stage | What it shows | Live | Stack |
|---|---|---|---|
| K1 | Landing page with a **bouquet builder**: 4 questions, live recommendation, card-note suggestions, ready-made order message | [dobrana-wizytowka](https://dobrana-wizytowka.lukaszzychal.dev/) | Astro, TypeScript, pure matching engine tested with Vitest |
| K2 | **Orders with timed delivery**: postcode zones, 2-hour slots with capacity, "order by 2 pm", Stripe Checkout (card, BLIK), status page | [dobrana-zamowienia](https://dobrana-zamowienia.lukaszzychal.dev/) | Hono on Cloudflare Workers, D1 (SQLite), Stripe |
| K3 | **Live florist dashboard**: queue and board views, one-step status changes with undo, customer status page updated in real time | [dobrana-panel](https://dobrana-panel.lukaszzychal.dev/) | Durable Objects + WebSocket (hibernation) |
| K4 | **The builder as a product (SaaS)**: demo studio in one click, bouquets and matching weights with a live preview, embeddable quiz widget (Shadow DOM, ~3 kB), Pro plan with a trial, anonymous stats | [dobrana-studio](https://dobrana-studio.lukaszzychal.dev/) | Workers, D1, Stripe Billing (test), multi-tenant |

## Try it in two minutes

1. Open [dobrana-zamowienia](https://dobrana-zamowienia.lukaszzychal.dev/), pick a bouquet, enter postcode `02-583` and choose a free slot.
2. Pay with the test card `4242 4242 4242 4242` (any future date, CVC `123`) or BLIK `123456`.
3. On the status page open the florist dashboard link: move the order there and watch the status page change live. The confirmation e-mail preview is shown on the status page (nothing is sent).

## Engineering highlights

- **Pure domain core, adapters at the edges.** Matching, delivery rules, status transitions and sample orders are pure functions with unit tests; HTTP, D1, Stripe and Durable Objects are injected ports (`orders/src/env.ts`).
- **Correct under concurrency.** Slot reservation is one conditional SQL update; a status change and its history row go in one D1 batch (`INSERT … WHERE changes() = 1`), so double clicks give one transition and stale clicks get `409` with the current state.
- **Payments done properly.** Amounts are computed only on the server; the Stripe webhook verifies the signature on the raw body, is idempotent (`webhook_events`) and ignores events from other apps sharing the sandbox (`metadata.app`).
- **Real time without a server.** One Durable Object per order sends changes only to that order's tabs; polling stays as a fallback.
- **Security.** Unguessable order tokens instead of accounts (showcase mode), per-IP rate limits on public writes, strict CSP (`script-src 'self'`), no secrets in the repository (history scanned with gitleaks).
- **Quality gates.** WCAG 2.2 AA checks (axe, keyboard, reduced motion), Lighthouse ≥ 95 on mobile, CI with type checks, tests, build, dependency audit and a secrets scan.
- **Single source of truth.** Status labels, board columns, token format and "my orders" rules live in `orders/src/domain/` and are imported by both the Worker and the browser scripts.

## Architecture (K2 + K3)

```mermaid
flowchart LR
  C[Customer browser] -->|HTTPS| W[Worker: Hono API + static assets]
  F[Florist dashboard] -->|HTTPS + WebSocket| W
  W --> D[(D1: orders, slots, history, webhook events)]
  W -->|Checkout session| S[Stripe test mode]
  S -->|signed webhook| W
  W -->|notify| O[Durable Object per order]
  O -->|WebSocket| C
  O -->|WebSocket| F
```

## Repository layout

| Path | Contents |
|---|---|
| `src/`, `tests/` | K1 landing page and bouquet builder (`src/lib/matcher.ts` is the matching engine) |
| `orders/` | K2 + K3 Worker: `src/domain` (pure rules), `src/routes` (one file per subdomain: ordering, payments, dashboard, live), `src/db/orders.ts` (all SQL), `web/` (Astro front), `migrations/` |
| `saas/` | K4 Studio Worker: `src/domain` (access key, plans, weights, stats), `src/db/studios.ts` (every query scoped by `studio_id`), `src/routes` (studio, widget, billing), `widget/w.ts` (embeddable quiz), `web/` (panel) |
| `hub/` | Hub page linking the stages (PL + EN) |
| `docs/`, `orders/docs/` | Briefs, design system, ADRs, audits, design variants (Polish) |

Architecture decisions: [K1 ADRs](docs/adr/) and [K2/K3 ADRs](orders/docs/adr/) (Workers + D1, Stripe test mode, Durable Objects). Code review: [orders/docs/audit/code-review-2026-11-27.md](orders/docs/audit/code-review-2026-11-27.md).

## Run locally

Node ≥ 22.

```bash
npm ci && npm test                          # K1: unit and build tests
cd orders && npm ci && make lint test   # K2 + K3: types and tests
npm run dev                                 # Worker + local D1 (copy .dev.vars.example to .dev.vars, Stripe test keys)
cd ../hub && npm ci && make test
```

## Development

Designed and built by Łukasz Zychal. AI tools (Claude Code) were used as a coding assistant for boilerplate, tests and reviews; the architecture, domain rules and trade-offs are my decisions and are recorded in the ADRs. Project notes are in Polish; code, comments and commits are in English.

## Licence

Code: MIT ([LICENSE](LICENSE)). Photos: Pexels License ([docs/CREDITS.md](docs/CREDITS.md)). Fonts: SIL OFL 1.1.
