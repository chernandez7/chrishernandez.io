import { defineConfig } from "@playwright/test";
import { exportServer } from "./playwright.config";

export default defineConfig({
  testDir: "./tests",
  testMatch: "screenshots.spec.ts",
  workers: 1,
  reporter: "list",
  use: {
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    locale: "en-US",
    timezoneId: "UTC",
    contextOptions: { reducedMotion: "reduce" },
    colorScheme: "dark",
    javaScriptEnabled: false,
  },
  webServer: exportServer,
});
