import { expect, test } from "@playwright/test";

test("the living field starts from a responsive print and captures the exact frame on pause", async ({ page }) => {
  const modules: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/art/") && path.endsWith(".mjs")) modules.push(path);
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const frame = page.locator("#field-window");
  const poster = frame.locator("picture img");
  const canvas = frame.locator("canvas");
  const print = frame.locator("#field-print");
  await expect(poster).toBeVisible();
  await expect(frame.getByRole("button")).toHaveCount(0);
  expect(await poster.evaluate(el => new URL((el as HTMLImageElement).currentSrc).pathname)).toBe(
    (page.viewportSize()?.width ?? 1280) <= 440 ? "/art/field-still-phone.webp" : "/art/field-still.webp"
  );
  const latest = page.getByRole("link", { name: /^Latest writing:/ });
  await expect(latest).toHaveAttribute("href", /^\/writing\/[^/]+\/$/);
  expect((await latest.boundingBox())!.y).toBeGreaterThanOrEqual((await frame.boundingBox())!.y + (await frame.boundingBox())!.height);
  expect(modules).toEqual([]);

  const geometry = await frame.boundingBox();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(canvas).toBeVisible();
  const pause = frame.getByRole("button", { name: "Pause artwork" });
  const play = frame.getByRole("button", { name: "Play artwork" });
  await pause.press("Enter");
  await expect(frame).toHaveAttribute("data-tape", "brake");
  await expect(print).toBeVisible();
  await expect(canvas).toBeHidden();
  expect(await frame.boundingBox()).toEqual(geometry);
  expect(await print.evaluate(el => (el as HTMLImageElement).currentSrc === document.querySelector("canvas")!.toDataURL())).toBe(true);
  await play.press("Space");
  await expect(frame).toHaveAttribute("data-tape", "lock");
  await expect(canvas).toBeVisible();
  await expect(print).toBeHidden();
  expect(modules.some(path => path.includes("/studies/"))).toBe(false);

  await pause.press("Enter");
  modules.length = 0;
  await page.reload();
  await expect(play).toBeVisible();
  await expect(poster).toBeVisible();
  await expect(canvas).toBeHidden();
  expect(modules).toEqual([]);
});

test("plates suspend outside the viewport, keep their own pause, and reset to the print for reduced motion", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", request => requests.push(new URL(request.url()).pathname));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/");
  const first = page.locator('figure[data-plate="tissue"]');
  const last = page.locator('figure[data-plate="loyola"]');
  const svg = first.getByRole("img");
  const opening = await svg.innerHTML();
  expect(opening).toContain("<path");
  expect(await first.locator("button").getAttribute("aria-controls")).toBe(await svg.getAttribute("id"));
  expect(requests.filter(src => src.startsWith("/art/"))).toEqual([]);
  await first.scrollIntoViewIfNeeded();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(first).toHaveAttribute("data-playing", "");
  await expect.poll(async () => await svg.innerHTML() === opening).toBe(false);
  expect(requests).not.toContain("/art/studies/loyola.mjs");
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveAttribute("data-playing", "");
  await expect(first).not.toHaveAttribute("data-playing", "");

  await last.getByRole("button", { name: /^Pause / }).press("Space");
  await expect(last.getByRole("button", { name: /^Play / })).toBeVisible();
  const paused = await last.getByRole("img").innerHTML();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveAttribute("data-playing", "");
  await last.scrollIntoViewIfNeeded();
  await expect(last).not.toHaveAttribute("data-playing", "");
  expect(await last.getByRole("img").innerHTML()).toBe(paused);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(last.getByRole("button")).toHaveCount(0);
  await expect.poll(async () => await svg.innerHTML() === opening).toBe(true);
  expect(requests.some(src => src.startsWith("/art/field/"))).toBe(false);
});

test("signal faults keep the real link usable and leave clean lettering with reduced motion", async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const word = page.locator(".spec-head .signal-type");
  await expect(page.locator("#field-canvas")).toBeVisible();
  await word.hover();
  await expect(word).toHaveAttribute("data-fault", /^(rain|typo)$/);
  await expect(word).toHaveText("systems");
  const writing = page.getByRole("link", { name: "Writing & Talks", exact: true });
  const target = await writing.boundingBox();
  await page.getByRole("link", { name: "Work", exact: true }).focus();
  await page.keyboard.press(browserName === "webkit" ? "Alt+Tab" : "Tab");
  await expect(writing).toBeFocused();
  await expect(writing.locator("[data-echo]")).toBeVisible();
  expect(await writing.boundingBox()).toEqual(target);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(word.locator(".signal-error")).toBeHidden();
  await expect(word).toHaveText("systems");
  await expect(writing.locator("[data-echo]")).toBeHidden();
  await writing.press("Enter");
  await expect(page).toHaveURL(/\/writing\/$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the field, its writing link, and an interior engraving remain usable", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: /Nineteen equal circles/ })).toBeVisible();
    await expect(page.locator("#field-status")).toBeVisible();
    await expect(page.locator(".spec-head .signal-error")).toBeHidden();
    await expect(page.getByRole("button", { name: "Pause artwork" })).toHaveCount(0);
    await page.getByRole("link", { name: /^Latest writing:/ }).click();
    await expect(page).toHaveURL(/\/writing\/[^/]+\/$/);
    await expect(page.locator(".post-plate svg path").first()).toBeAttached();
    await expect(page.locator(".post-plate button:visible")).toHaveCount(0);
  });
});
