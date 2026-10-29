import { defineConfig } from "vitest/config";

// Testy jednostkowe modułów TS leżą w src/lib; testy buildu (node:test) są w tests/.
export default defineConfig({ test: { include: ["src/**/*.test.ts"] } });
