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
    .getByRole("link", { name: "Back to writing", exact: true })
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

test("other engineering roles expand as text records and collapse by keyboard", async ({ page }) => {
  await page.goto("/work/");
  const summary = page.locator("summary").filter({ hasText: /^Other engineering roles$/ });
  const group = page.locator("details").filter({ has: summary });
  const role = group.getByRole("heading", { name: "The Authentic Company" });
  await expect(role).toBeHidden();
  await summary.press("Enter");
  await expect(role).toBeVisible();
  await expect(group.getByRole("list", { name: "Tandlr skills" })).toBeVisible();
  await expect(group.locator("img, picture, [role=img], .photo-open")).toHaveCount(0);
  await summary.press("Enter");
  await expect(role).toBeHidden();
  await expect(summary).toBeFocused();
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

test("the two Lodge project previews open as one keyboard gallery", async ({ page }) => {
  await page.goto("/lodge/");
  const second = page.getByRole("link", { name: /^Enlarge: GHMasons/ });
  await second.click();
  const dialog = page.getByRole("dialog", { name: "Enlarged photo" });
  await expect(dialog.getByRole("img", { name: /^GHMasons/ })).toBeVisible();
  await expect(dialog.getByRole("status")).toContainText("2 / 2");
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("img", { name: /^MILodges/ })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(dialog.getByRole("status")).toContainText("2 / 2");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(second).toBeFocused();
});

test("Lodge talk titles open their descriptions on the interactive site", async ({ page }) => {
  for (const title of ["Recovering the Lost Keys of Freemasonry", "The Alchemical Keys to Masonic Ritual"]) {
    await page.goto("/lodge/");
    await page.getByRole("link", { name: title, exact: true }).click();
    await expect(page.locator("dt").filter({ hasText: title })).toBeInViewport();
    await expect(page.getByRole("link", { name: "Arrange a visit" })).toBeVisible();
  }
});

test.describe("without JavaScript", () => {
  test.use({
    javaScriptEnabled: false,
    contextOptions: { reducedMotion: "reduce" },
  });
  test("Lodge features both sites and deep-links into the presentation register", async ({ page }) => {
    await page.goto("/writing/");
    const talks = page.locator("details").filter({ hasText: "Available Masonic presentations" });
    const visit = talks.getByRole("link", { name: "Arrange a visit" });
    await expect(talks).not.toHaveAttribute("open", "");
    await expect(visit).toBeHidden();

    await page.goto("/lodge/");
    const sites = page.getByRole("region", { name: "On my workbench" });
    for (const [name, url] of [["MILodges.com", "https://milodges.com/"], ["GHMasons.com", "https://ghmasons.com/"]]) {
      const link = sites.getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", url);
    }
    await page.getByRole("link", { name: "Masonic presentations", exact: true }).press("Enter");
    await expect(page).toHaveURL(/\/lodge\/#masonic-presentations$/);
    await page.getByRole("link", { name: "Talk descriptions and booking" }).press("Enter");
    await expect(page).toHaveURL(/\/writing\/#masonic-presentations$/);
    await expect(talks).toHaveAttribute("open", "");
    await expect(visit).toBeInViewport();
    await talks.locator("summary").press("Enter");
    await expect(visit).toBeHidden();
  });
  test("the Writing subscription link opens the RSS feed by keyboard", async ({ page }) => {
    await page.goto("/writing/");
    const feed = page.getByRole("link", { name: "Subscribe via RSS" });
    await expect(feed).toBeVisible();
    const [response] = await Promise.all([
      page.waitForResponse((response) => new URL(response.url()).pathname === "/feed.xml"),
      feed.press("Enter"),
    ]);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('<rss version="2.0"');
    await expect(page).toHaveURL(/\/feed\.xml$/);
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
      "/writing/hello-world/",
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
      if (path === "/writing/hermes/" || path === "/writing/hello-world/") {
        const back = page.getByRole("main").getByRole("link", { name: "Back to writing", exact: true });
        await expect(back).toHaveCount(2);
        for (const link of await back.all()) await expect(link).toHaveAttribute("href", "/writing/");
      }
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
