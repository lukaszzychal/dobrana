// Stub of the "cloudflare:workers" module for Vitest (Node): only what src/live.ts uses.
export class DurableObject<E = unknown> {
  constructor(public ctx: DurableObjectState, public env: E) {}
}
