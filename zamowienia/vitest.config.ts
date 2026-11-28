import { defineConfig } from "vitest/config";

// "cloudflare:workers" exists only in the Workers runtime; tests replace it with a stub (tests/stubs).
export default defineConfig({
  resolve: { alias: { "cloudflare:workers": new URL("./tests/stubs/cloudflare-workers.ts", import.meta.url).pathname } },
  test: { include: ["src/**/*.test.ts", "tests/**/*.test.ts"] },
});
