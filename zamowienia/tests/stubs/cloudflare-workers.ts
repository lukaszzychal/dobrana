// Zaślepka modułu „cloudflare:workers” dla Vitest (Node): tylko to, czego używa src/live.ts.
export class DurableObject<E = unknown> {
  constructor(public ctx: DurableObjectState, public env: E) {}
}
