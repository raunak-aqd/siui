import { expect, test, type Locator } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

const longTitle = "Renewal notice and proof of delivery to the landlord’s registered office";

function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height];
  });
}

for (const scenario of [
  { width: 1440, mode: "light", dir: "ltr", motion: "no-preference" },
  { width: 320, mode: "dark", dir: "rtl", motion: "reduce" },
] as const) {
  test(`reviews and bundles evidence in ${scenario.mode} ${scenario.dir}`, async ({ page, context, baseURL }) => {
    await context.addCookies([
      { name: modeCookie, value: scenario.mode, url: baseURL },
      { name: directionCookie, value: scenario.dir, url: baseURL },
    ]);
    await page.setViewportSize({ width: scenario.width, height: 900 });
    await page.emulateMedia({ reducedMotion: scenario.motion });
    await page.goto("/components/item");
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const preview = page.getByRole("region", { name: "Live preview" });
    const list = preview.getByRole("list", { name: "Evidence on file" });
    const rows = list.getByRole("listitem");
    const row = rows.filter({ hasText: longTitle });
    const excerpt = row.getByRole("button", { name: `Excerpt for ${longTitle}` });
    const include = row.getByRole("button", { name: `Include ${longTitle} in bundle` });
    const status = preview.getByRole("status");
    const nextExcerpt = rows.last().getByRole("button", { name: /Excerpt for/ });
    const nav = page.getByRole("navigation", { name: "Adjacent components" });
    const anchors = [status, list, row, excerpt, include, nextExcerpt, nav];
    const measure = () => Promise.all(anchors.map(bounds));

    await expect(page.locator("html")).toHaveAttribute("dir", scenario.dir);
    await expect(page.locator("html")).toHaveClass(new RegExp(scenario.mode));
    await expect(rows).toHaveCount(3);
    await expect(status).toHaveText("1 of 3 in filing bundle");
    await expect(rows.first().getByRole("button", { name: /Include/, pressed: true })).toBeVisible();
    const titleLayout = await row.getByText(longTitle, { exact: true }).evaluate((title) => {
      const record = title.closest('[data-slot="item"]')!;
      const media = record.querySelector('[data-slot="item-media"]')!;
      const { left, right } = title.getBoundingClientRect();
      const { left: rowLeft, right: rowRight } = record.getBoundingClientRect();
      const text = document.createRange();
      text.selectNodeContents(title);
      return {
        fits: left >= rowLeft && right <= rowRight,
        lines: text.getClientRects().length,
        mediaAtRight: media.getBoundingClientRect().left > left,
      };
    });
    expect(titleLayout.fits).toBe(true);
    expect(titleLayout.mediaAtRight).toBe(scenario.dir === "rtl");
    if (scenario.width === 320) expect(titleLayout.lines).toBeGreaterThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(scenario.width);

    const resting = await measure();
    const assertSteady = async () => {
      const current = await measure();
      current.forEach((rect, index) => rect.forEach((value, axis) => {
        expect(Math.abs(value - resting[index]![axis]!)).toBeLessThanOrEqual(0.5);
      }));
    };

    await rows.first().getByRole("button", { name: /Include/ }).focus();
    await page.keyboard.press("Tab");
    await expect(excerpt).toBeFocused();
    await expect(excerpt).toHaveCSS("outline-style", "solid");
    await expect(excerpt).toHaveCSS("outline-width", "2px");

    const dialog = page.getByRole("dialog", { name: longTitle });
    await page.keyboard.press("Enter");
    await expect(excerpt).toHaveAttribute("aria-expanded", "true");
    await expect(dialog).toHaveAccessibleDescription(/Delivery accepted at the landlord’s registered office/);
    await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
    await dialog.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished));
    });
    const triggerBox = (await excerpt.boundingBox())!;
    const dialogBox = (await dialog.boundingBox())!;
    expect(dialogBox.x).toBeGreaterThanOrEqual(11);
    expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(scenario.width - 11);
    const sideGap = Math.min(
      Math.abs(dialogBox.y + dialogBox.height - triggerBox.y),
      Math.abs(triggerBox.y + triggerBox.height - dialogBox.y),
    );
    expect(Math.abs(sideGap - 8)).toBeLessThanOrEqual(1);
    await assertSteady();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(excerpt).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(include).toBeFocused();
    await expect(include).toHaveCSS("outline-width", "2px");

    // Hold the real animation at an intermediate frame to check state and geometry together.
    await status.evaluate((element) => {
      element.addEventListener("animationstart", (event) => {
        const animation = (event.target as HTMLElement).getAnimations()[0];
        animation.pause();
        animation.currentTime = 80;
      }, { once: true });
    });
    await page.keyboard.press("Space");
    await expect(include).toHaveAttribute("aria-pressed", "true");
    await expect(status).toHaveText("2 of 3 in filing bundle");
    const digit = status.locator("[data-updated]");
    if (scenario.motion === "reduce") {
      await expect(digit).toHaveCSS("animation-name", "none");
      await expect(digit).toHaveCSS("translate", "none");
    } else {
      await expect(digit).toHaveCSS("animation-duration", "0.22s");
      await expect.poll(() => digit.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeLessThan(1);
    }
    await expect(include).toBeFocused();
    await assertSteady();

    // Reverse before the held feedback settles, then leave the row by keyboard.
    await page.keyboard.press("Enter");
    await expect(include).toHaveAttribute("aria-pressed", "false");
    await expect(status).toHaveText("1 of 3 in filing bundle");
    await digit.evaluate(async (element) => {
      await Promise.all(element.getAnimations().map((animation) => animation.finished));
    });
    await assertSteady();
    await page.keyboard.press("Tab");
    await expect(nextExcerpt).toBeFocused();
  });
}
