import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

for (const [name, path] of [
  ["home", "/"],
  ["work", "/work/"],
  ["lodge", "/lodge/"],
  ["home-mobile", "/"],
]) {
  test(`capture ${name}`, async ({ page }) => {
    if (name === "home-mobile")
      await page.setViewportSize({ width: 390, height: 844 });
    await page.clock.setFixedTime(new Date("2026-01-01T12:00:00Z"));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images]
          .filter(
            (img) =>
              img.currentSrc &&
              img.getBoundingClientRect().top < innerHeight &&
              img.getBoundingClientRect().height > 0,
          )
          .map((i) => i.decode()),
      );
    });
    await mkdir("docs/screenshots", { recursive: true });
    await page.screenshot({
      path: `docs/screenshots/${name}.jpg`,
      quality: 84,
      animations: "disabled",
    });
  });
}
