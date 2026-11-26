import { defineConfig } from "vitest/config";

// „cloudflare:workers” istnieje tylko w środowisku Workers; w testach podmieniamy go zaślepką (tests/stubs).
export default defineConfig({
  resolve: { alias: { "cloudflare:workers": new URL("./tests/stubs/cloudflare-workers.ts", import.meta.url).pathname } },
  test: { include: ["src/**/*.test.ts", "tests/**/*.test.ts"] },
});
