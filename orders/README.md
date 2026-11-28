# Dobrana K2 + K3: ordering, delivery and the live florist dashboard

Part of the [Dobrana](../README.md) project. Live: https://dobrana-zamowienia.lukaszzychal.dev/ (orders) and https://dobrana-panel.lukaszzychal.dev/ (dashboard). Fictional brand, Stripe test mode, indexing off.

- Stack: Astro front + Hono on Cloudflare Workers + D1 + Durable Objects + Stripe Checkout (test). ADRs in `docs/adr/`.
- Code: `src/domain` (pure rules with tests), `src/routes` (ordering, payments, dashboard, live), `src/db/orders.ts` (all SQL), `web/` (front), `migrations/`.
- Commands: `npm ci`, `make lint`, `make test`, `npm run dev` (needs `.dev.vars` with Stripe test keys, template: `.dev.vars.example`), deploy `npx wrangler deploy` (author only).
- Briefs and status (Polish): `BRIEF.md`, `BRIEF-K3.md`, `STATUS.md`; code review: `docs/audit/code-review-2026-11-27.md`.
