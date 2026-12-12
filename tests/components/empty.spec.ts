import { expect, test, type Locator } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

function documentBounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height];
  });
}

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`recovers missing and filtered evidence in ${scenario.mode} ${scenario.dir}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: modeCookie, value: scenario.mode, url: baseURL },
      { name: directionCookie, value: scenario.dir, url: baseURL },
    ]);
    await page.setViewportSize({ width: scenario.width, height: 900 });
    await page.emulateMedia({ reducedMotion: scenario.motion });
    await page.goto("/components/empty");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const preview = page.getByRole("region", { name: "Live preview" });
    const register = preview.getByRole("region", { name: "Evidence register" });
    const search = register.getByRole("searchbox", { name: "Search evidence" });
    const status = register.getByRole("status");
    const results = register.getByRole("list", { name: "Evidence on file" });
    const importAction = register.getByRole("button", { name: "Import 2 inbox records" });
    const clear = register.getByRole("button", { name: "Clear search" });
    const noMatches = register.getByRole("heading", { name: "No matching evidence" });
    const nav = page.getByRole("navigation", { name: "Adjacent components" });
    const measure = () => Promise.all([register, search, status, nav].map(documentBounds));

    await expect(page.locator("html")).toHaveClass(new RegExp(scenario.mode));
    await expect(register).toHaveCSS("direction", scenario.dir);
    await expect(register.getByRole("heading", { name: "No evidence on file" })).toBeVisible();
    await expect(status).toHaveText("0 evidence records");
    await expect(results).toHaveCount(0);
    await expect(clear).toHaveCount(0);
    await expect(search).toBeDisabled();

    await page.getByRole("link", { name: "All components" }).focus();
    await page.keyboard.press("Tab");
    await expect(importAction).toBeFocused();
    await expect(importAction).toHaveCSS("box-shadow", /0px 0px 0px 3px/);
    const before = await measure();
    const scroll = await page.evaluate(() => [scrollX, scrollY]);
    expect(await register.evaluate((el) => el.scrollWidth)).toBe(await register.evaluate((el) => el.clientWidth));

    await page.keyboard.press("Enter");
    await expect(search).toBeFocused();
    await expect(search).toHaveCSS("outline-width", "2px");
    await expect(status).toHaveText("2 evidence records");
    await expect(importAction).toHaveCount(0);
    await expect(results.getByRole("listitem")).toHaveText([
      /Executed lease renewal notice.*EV-014/,
      /Landlord receipt acknowledgment.*EV-015/,
    ]);
    expect(await measure()).toEqual(before);

    const firstRow = results.getByRole("listitem").first();
    const [icon, text] = await Promise.all([
      firstRow.locator("svg").boundingBox(),
      firstRow.getByText("Executed lease renewal notice").boundingBox(),
    ]);
    expect(icon!.x > text!.x).toBe(scenario.dir === "rtl");
    await expect(firstRow.getByText("EV-014")).toHaveCSS("direction", "ltr");

    await search.fill("ev-015");
    await expect(results.getByRole("listitem")).toHaveText([/Landlord receipt acknowledgment/]);
    await expect(status).toHaveText("1 of 2 evidence records");
    expect(await measure()).toEqual(before);

    const filteredHeader = register.locator('[data-slot="empty-header"]').filter({ hasText: "No matching evidence" });
    if (scenario.motion === "no-preference") {
      await filteredHeader.evaluate((header) => {
        header.addEventListener("animationstart", () => {
          const [entrance] = header.getAnimations();
          entrance.pause();
          entrance.currentTime = 70;
        }, { once: true });
      });
    }

    await search.fill("insurance");
    await expect(noMatches).toBeVisible();
    await expect(status).toHaveText("0 of 2 evidence records");
    await expect(search).toBeFocused();
    await expect(results).toHaveCount(0);
    if (scenario.motion === "no-preference") {
      await expect(filteredHeader).toHaveCSS("animation-duration", "0.22s");
      await expect(filteredHeader).toHaveCSS("animation-timing-function", "cubic-bezier(0.2, 0.7, 0.3, 1)");
      await expect.poll(() => filteredHeader.evaluate((el) => el.getAnimations()[0]?.playState)).toBe("paused");
      expect(await filteredHeader.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThan(1);
      await expect(filteredHeader).not.toHaveCSS("translate", "none");
    } else {
      await expect(filteredHeader).toHaveCSS("animation-name", "none");
      await expect(filteredHeader).toHaveCSS("opacity", "1");
    }
    expect(await measure()).toEqual(before);

    await page.keyboard.press("Tab");
    await expect(clear).toBeFocused();
    await page.keyboard.press("Space");
    await expect(search).toBeFocused();
    await expect(search).toHaveValue("");
    await expect(status).toHaveText("2 evidence records");
    await expect(noMatches).toHaveCount(0);
    await expect(results.getByRole("listitem")).toHaveCount(2);
    expect(await measure()).toEqual(before);
    await results.evaluate(async (list) => {
      await Promise.all(list.getAnimations({ subtree: true }).map((animation) => animation.finished));
    });
    expect(await measure()).toEqual(before);
    expect(await page.evaluate(() => [scrollX, scrollY])).toEqual(scroll);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width);

    await page.keyboard.press("Tab");
    await expect(nav.getByRole("link").first()).toBeFocused();
  });
}
