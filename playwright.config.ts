import { defineConfig, devices } from "@playwright/test";

export const exportServer = {
  command: "node scripts/serve-export.mjs 0",
  wait: { stdout: /Serving static export at (?<PLAYWRIGHT_TEST_BASE_URL>http:\/\/127\.0\.0\.1:\d+)/ },
  timeout: 15000,
};

export default defineConfig({
  testDir: "./tests",
  testMatch: "site.spec.ts",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  forbidOnly: true,
  reporter: "list",
  use: { trace: "retain-on-failure" },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
      },
    },
    { name: "mobile", use: { ...devices["iPhone 13"] } },
  ],
  webServer: exportServer,
});
