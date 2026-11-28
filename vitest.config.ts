import { defineConfig } from "vitest/config";

// Unit tests of TS modules live in src/lib; build tests (node:test) are in tests/.
export default defineConfig({ test: { include: ["src/**/*.test.ts"] } });
