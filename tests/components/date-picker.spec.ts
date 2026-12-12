import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

function picker(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const dialog = page.getByRole("dialog", { name: "Choose review date" });
  const grid = dialog.getByRole("grid");

  return {
    trigger: preview.getByRole("button", { name: /^Review date / }),
    hint: preview.getByText("Available weekdays", { exact: false }),
    status: preview.getByRole("status"),
    feedback: preview.locator('[data-current="true"]'),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
    dialog,
    grid,
    day: (isoDate: string) => grid.locator(`[data-day="${isoDate}"]`).getByRole("button"),
    next: dialog.getByRole("button", { name: "Go to the Next Month" }),
    previous: dialog.getByRole("button", { name: "Go to the Previous Month" }),
    clear: dialog.getByRole("button", { name: "Clear date" }),
  };
}

function geometry(...locators: Locator[]) {
  return Promise.all(locators.map((locator) => locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height];
  })));
}

function expectStable(actual: number[][], baseline: number[][]) {
  actual.forEach((rect, index) => rect.forEach((value, metric) => {
    expect(Math.abs(value - baseline[index][metric])).toBeLessThanOrEqual(1);
  }));
}

test("chooses and clears a weekday review date with the keyboard and preserves the surrounding layout", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/date-picker");
  const { trigger, hint, status, feedback, adjacent, dialog, grid, day, next, previous, clear } = picker(page);
  await expect(trigger).toHaveAccessibleName("Review date Choose a date");
  await expect(trigger).toHaveAccessibleDescription("Available weekdays, Jan 11–Feb 12, 2027.");
  await expect(status).toHaveText("No review date scheduled.");
  await page.evaluate(() => document.fonts.ready);
  const baseline = await geometry(trigger, hint, adjacent);

  await trigger.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(day("2027-01-11")).toBeFocused();
  await expect(day("2027-01-11")).toHaveCSS("outline-style", "solid");
  await expect(day("2027-01-10")).toBeDisabled();
  await expect(day("2027-01-16")).toBeDisabled();
  await expect(clear).toBeDisabled();
  await expect(dialog).toHaveCSS("transition-duration", "0.24s, 0.24s, 0.24s");
  await expect(dialog).toHaveCSS("opacity", "1");
  const popupBaseline = await geometry(previous, next, grid, clear);
  await next.click();
  await expect(grid).toHaveAccessibleName("February 2027");
  await expect(next).toBeFocused();
  await expect(day("2027-02-13")).toBeDisabled();
  expectStable(await geometry(previous, next, grid, clear), popupBaseline);
  await previous.click();
  await expect(grid).toHaveAccessibleName("January 2027");
  expectStable(await geometry(previous, next, grid, clear), popupBaseline);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await expect(status).toHaveText("No review date scheduled.");

  await trigger.press("Space");
  await expect(day("2027-01-11")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(day("2027-01-12")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toHaveAccessibleName("Review date Jan 12, 2027");
  await expect(status).toHaveText("Outside counsel review scheduled for Tuesday, January 12, 2027.");
  expectStable(await geometry(trigger, hint, adjacent), baseline);
  await expect(trigger).toBeFocused();
  await expect(dialog).toHaveCount(0);
  await expect(feedback).toHaveCSS("opacity", "1");
  expectStable(await geometry(trigger, hint, adjacent), baseline);

  await trigger.press("Enter");
  await expect(day("2027-01-12")).toBeFocused();
  await expect(grid.getByRole("gridcell", { selected: true })).toHaveAttribute("data-day", "2027-01-12");
  const reopenedDuringExit = await trigger.evaluate((element) => {
    const popup = document.getElementById(element.getAttribute("aria-controls")!)!;
    popup.querySelector<HTMLButtonElement>('[data-day="2027-01-13"] > button')!.click();
    return new Promise<boolean>((resolve) => requestAnimationFrame(() => {
      const exiting = popup.isConnected && popup.dataset.state === "closed";
      (element as HTMLButtonElement).click();
      resolve(exiting);
    }));
  });
  expect(reopenedDuringExit).toBe(true);
  await expect(day("2027-01-13")).toBeFocused();
  await expect(trigger).toHaveAccessibleName("Review date Jan 13, 2027");
  await page.keyboard.press("Tab");
  await expect(clear).toBeFocused();
  await page.keyboard.press("Space");
  await expect(trigger).toHaveAccessibleName("Review date Choose a date");
  await expect(status).toHaveText("No review date scheduled.");
  await expect(trigger).toBeFocused();
  await expect(dialog).toHaveCount(0);
  expectStable(await geometry(trigger, hint, adjacent), baseline);
});

test("anchors and mirrors the picker in narrow dark RTL with reduced motion", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ]);
  await page.goto("/components/date-picker");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const { trigger, hint, status, feedback, adjacent, dialog, day, next, previous, clear } = picker(page);
  await page.evaluate(() => document.fonts.ready);
  const baseline = await geometry(trigger, hint, adjacent);

  await trigger.click();
  await expect(day("2027-01-11")).toBeFocused();
  await expect(dialog).toHaveCSS("direction", "rtl");
  await expect(dialog).toHaveCSS("transition-property", "none");
  const triggerBox = (await trigger.boundingBox())!;
  await expect.poll(async () => {
    const box = (await dialog.boundingBox())!;
    return Math.abs(triggerBox.x + triggerBox.width - (box.x + box.width));
  }).toBeLessThanOrEqual(1);
  const dialogBox = (await dialog.boundingBox())!;
  expect(dialogBox.x).toBeGreaterThanOrEqual(12);
  expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(308);
  expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);
  await expect(next.locator("svg")).toHaveCSS("rotate", "180deg");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.keyboard.press("ArrowLeft");
  const focused = day("2027-01-12");
  await expect(focused).toBeFocused();
  expect((await focused.boundingBox())!.x).toBeLessThan((await day("2027-01-11").boundingBox())!.x);
  const { width, height } = (await focused.boundingBox())!;
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
  await page.keyboard.press("Space");
  await expect(trigger).toHaveAccessibleName("Review date Jan 12, 2027");
  await expect(trigger).toBeFocused();
  await expect(feedback).toHaveCSS("transition-property", "none");
  await expect(feedback).toHaveCSS("translate", "none");
  expectStable(await geometry(trigger, hint, adjacent), baseline);

  await trigger.press("Enter");
  await expect(day("2027-01-12")).toBeFocused();
  const { violations } = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .include('[data-slot="popover-content"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
  await clear.click();
  await expect(trigger).toBeFocused();
  await expect(dialog).toHaveCount(0);
  await expect(status).toHaveText("No review date scheduled.");
  expectStable(await geometry(trigger, hint, adjacent), baseline);
});
