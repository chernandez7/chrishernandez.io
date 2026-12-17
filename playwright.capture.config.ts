import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "screenshots.spec.ts",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:43972",
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: "en-US",
    timezoneId: "UTC",
    contextOptions: { reducedMotion: "reduce" },
    colorScheme: "dark",
    javaScriptEnabled: false,
  },
  webServer: {
    command: "node scripts/serve-export.mjs 43972",
    port: 43972,
    reuseExistingServer: false,
    timeout: 15000,
  },
});
