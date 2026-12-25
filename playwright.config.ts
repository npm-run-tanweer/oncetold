import { defineConfig } from "@playwright/test";

import {
  applicationUrl,
  serviceSettings,
} from "./end-to-end-tests/support/service";

/**
 * Runs the finished build, with a database of its own. Run
 * "bun run build" first.
 */
export default defineConfig({
  testDir: "end-to-end-tests",
  testMatch: "**/*.test.ts",
  fullyParallel: true,
  workers: 2,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: "list",
  globalTeardown:
    "./end-to-end-tests/support/stop-database.ts",
  use: {
    baseURL: applicationUrl,
    // Windows comes with this one. Name another one with
    // BROWSER_CHANNEL, for example "chrome".
    channel: process.env.BROWSER_CHANNEL ?? "msedge",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "bun run start",
    url: `${applicationUrl}/api/health`,
    env: serviceSettings,
    timeout: 120_000,
  },
});
