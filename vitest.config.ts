import path from "node:path";

import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
    },
  },
  test: {
    include: [
      "src/**/*.test.{ts,tsx}",
      "add-on/**/*.test.ts",
    ],
    globalSetup: "src/test-support/global-setup.ts",
    maxWorkers: 3,
    testTimeout: 15_000,
    hookTimeout: 30_000,
  },
});
