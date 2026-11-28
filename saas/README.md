# Dobrana Studio (K4)

Multi-tenant SaaS version of the bouquet builder: florists manage their bouquets and matching weights, embed the quiz widget on their own site and subscribe to a plan (Stripe test mode). Brief and decisions (Polish): `BRIEF.md`, `docs/adr/0001-multi-tenant-studio-on-workers.md`.

Status: slice 6 (audits: WCAG 0 axe violations, Lighthouse 99–100, security, code review; report in docs/audit). Slice 5 (anonymous widget statistics, Pro stats tab). Slice 4 (Stripe Billing test mode: Pro trial, Customer Portal, webhook-driven plan; free plan caps the widget at 8). Slice 3 (embeddable widget `w.js` in a Shadow DOM, public read-only endpoint, sample florist page `/przyklad/`). Slice 2: panel with launch checklist, workshop, live preview, weights. Slice 1: studios, access key, bouquets, plan limit, tenant isolation, daily cleanup. Not deployed yet.

- `src/domain`: access key (only the SHA-256 hash is stored), plans, bouquet validation (tag values and gallery come from K1).
- `src/db/studios.ts`: every tenant-owned query is scoped by `studio_id`.
- `src/routes/studio.ts`: `POST /api/studios`, `GET /api/studio`, bouquet CRUD under `/api/studio/bouquets` (key in the `X-Studio-Key` header).
- `src/worker.ts`: HTTP API + Cron Trigger cleanup of expired demo studios.

```bash
npm ci && make lint test     # types and tests (local D1)
npx wrangler d1 migrations apply dobrana-studio --local && npm run dev   # http://127.0.0.1:8789
```
