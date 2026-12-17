import { expect, test } from "@playwright/test";

test("individual figures in an article album share one keyboard carousel", async ({
  page,
}) => {
  await page.goto("/writing/hello-world/");
  const second = page.locator("[data-photo-gallery] a.photo-open").nth(1);
  await second.click();
  const dialog = page.getByRole("dialog", { name: "Enlarged photo" });
  await expect(dialog.getByRole("status")).toContainText("2 / 3");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("status")).toContainText("3 / 3");
  await page.keyboard.press("Escape");
  await expect(second).toBeFocused();
});

test("compact Home keeps the latest article and footer in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 256 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: /^Latest writing:/ }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollHeight),
  ).toBeLessThanOrEqual(257);
});

test("read the newest article directly, navigate back, and search the archive", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("link", { name: /^Latest writing:/ }).click();
  await expect(page).toHaveURL(/\/writing\/nerv\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("NERV");
  await page.reload();
  await page
    .getByRole("link", { name: /back to writing/i })
    .first()
    .click();
  await expect(page).toHaveURL(/\/writing\/$/);
  const search = page.getByRole("searchbox");
  await search.fill("antimeridian");
  await expect(page.locator("#writing-results")).toContainText(/date line/i);
  await search.fill("zzqqxxnothere");
  await expect(page.getByRole("status").first()).toContainText(/no|0/i);
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(search).toHaveValue("");
  expect(errors).toEqual([]);
});

test("certifications disclose on demand; carousel returns focus to the selected photo", async ({
  page,
}) => {
  await page.goto("/work/");
  const group = page.locator("details").filter({
    has: page.getByRole("heading", { name: "Certifications", exact: true }),
  });
  const summary = group.locator("summary");
  await expect(summary).toHaveText("Certifications");
  await expect(group).not.toHaveAttribute("open", "");
  const credential = group.getByRole("link", {
    name: "AWS Certified Cloud Practitioner",
  });
  await expect(credential).toBeHidden();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(credential).toBeVisible();
  await expect(credential).toHaveAttribute(
    "href",
    /7f3bc92d.*linked_in_profile$/,
  );
  await page.keyboard.press("Enter");
  await expect(credential).toBeHidden();
  const photos = page.locator(".skate-photos a.photo-open");
  await photos.nth(1).click();
  const dialog = page.getByRole("dialog", { name: "Enlarged photo" });
  await expect(dialog.getByRole("status")).toContainText("2 / 3");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("status")).toContainText("3 / 3");
  await dialog.getByRole("button", { name: "Previous image" }).click();
  await expect(dialog.getByRole("status")).toContainText("2 / 3");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(photos.nth(1)).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({
    javaScriptEnabled: false,
    contextOptions: { reducedMotion: "reduce" },
  });
  test("direct pages render without horizontal overflow; missing pages return 404", async ({
    page,
  }, testInfo) => {
    for (const path of [
      "/",
      "/about/",
      "/work/",
      "/writing/",
      "/writing/hermes/",
      "/lodge/",
      "/contact/",
    ]) {
      expect((await page.goto(path))?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        path,
      ).toBe(true);
      if (path === "/lodge/" && testInfo.project.name === "desktop")
        expect(
          await page.evaluate(
            () => document.documentElement.scrollHeight <= innerHeight + 1,
          ),
        ).toBe(true);
      if (path === "/work/") {
        const summary = page
          .locator("summary")
          .filter({ hasText: /^Certifications$/ });
        await summary.scrollIntoViewIfNeeded();
        if (testInfo.project.use.hasTouch) await summary.tap();
        else await summary.click();
        await expect(
          page.getByRole("link", { name: /Cloud Practitioner/ }),
        ).toBeVisible();
      }
    }
    for (const path of ["/writing/not-published/", "/wip/"]) {
      expect((await page.goto(path))?.status()).toBe(404);
      await expect(
        page.getByRole("heading", { name: "Page not found." }),
      ).toBeVisible();
    }
  });
});

test("legacy links resolve to the permanent route; internal navigation is keyboard reachable", async ({
  page,
  browserName,
}) => {
  await page.goto("/#hermes");
  await expect(page).toHaveURL(/\/writing\/hermes\/$/);
  await page.goto("/lodge/");
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(
    page.getByRole("link", { name: "Skip to content" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/lodge\/#main$/);
});
