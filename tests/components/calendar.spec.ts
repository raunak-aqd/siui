import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

function calendar(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const grid = preview.getByRole("grid");

  return {
    grid,
    day: (isoDate: string) => grid.locator(`[data-day="${isoDate}"]`).getByRole("button"),
    next: preview.getByRole("button", { name: "Go to the Next Month" }),
    previous: preview.getByRole("button", { name: "Go to the Previous Month" }),
    selected: grid.getByRole("gridcell", { selected: true }),
    status: preview.getByRole("status", { name: "Selected review date" }),
    window: preview.getByText("Review window"),
    adjacent: page.getByRole("navigation", { name: "Adjacent components" }),
  };
}

async function geometry(page: Page) {
  const { next, previous, grid, status, window, adjacent } = calendar(page);
  return Promise.all([previous, next, grid, status, window, adjacent].map((locator) =>
    locator.evaluate((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return [x + scrollX, y + scrollY, width, height];
    }),
  ));
}

function expectStable(actual: number[][], baseline: number[][]) {
  actual.forEach((box, index) => box.forEach((value, metric) => {
    expect(Math.abs(value - baseline[index][metric])).toBeLessThanOrEqual(1);
  }));
}

test("chooses a review date with DayPicker keyboard navigation and immediate selection", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/components/calendar");
  const { grid, day, previous, next, selected, status } = calendar(page);

  await expect(grid).toHaveAccessibleName("Review dates for December 2026");
  await expect(previous).toBeDisabled();
  await expect(day("2026-12-25")).toBeDisabled();
  await expect(day("2026-12-26")).toBeDisabled();
  await expect(day("2026-12-13")).toBeDisabled();
  await expect(selected).toHaveAttribute("data-day", "2026-12-23");
  await expect(day("2026-12-23")).toHaveAccessibleName(/Wednesday, December 23, 2026, selected/);
  await expect(status).toHaveText("Wednesday, December 23, 2026");

  await page.evaluate(() => document.fonts.ready);
  const baseline = await geometry(page);
  await next.focus();
  await page.keyboard.press("Tab");
  await expect(day("2026-12-23")).toBeFocused();
  await expect(day("2026-12-23")).toHaveCSS("outline-style", "solid");
  await expect(day("2026-12-23")).toHaveCSS("outline-offset", "-4px");
  await page.keyboard.press("ArrowRight");
  await expect(day("2026-12-24")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(day("2026-12-28")).toBeFocused();
  await expect(selected).toHaveAttribute("data-day", "2026-12-23");

  await page.keyboard.press("Enter");
  await expect(selected).toHaveAttribute("data-day", "2026-12-28");
  await expect(day("2026-12-28")).toBeFocused();
  await expect(status).toHaveText("Monday, December 28, 2026");
  const date = status.locator("bdi");
  const translate = await date.evaluate((element) => {
    const [animation] = element.getAnimations();
    animation.pause();
    animation.currentTime = 90;
    return parseFloat(getComputedStyle(element).translate.split(" ")[1]);
  });
  expect(translate).toBeGreaterThan(0);
  expect(translate).toBeLessThan(3);
  expectStable(await geometry(page), baseline);

  // Change the date again while the first confirmation is still in flight.
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(selected).toHaveAttribute("data-day", "2026-12-24");
  await expect(status).toHaveText("Thursday, December 24, 2026");
  await expect(date).toHaveCSS("animation-duration", "0.22s");
  await expect(date).toHaveCSS("translate", "none");
  expectStable(await geometry(page), baseline);

  await page.keyboard.press("ArrowDown");
  await expect(day("2026-12-31")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(day("2027-01-07")).toBeFocused();
  await expect(grid).toHaveAccessibleName("Review dates for January 2027");
  await expect(next).toBeDisabled();
  await expect(day("2027-01-22")).toBeEnabled();
  await expect(day("2027-01-23")).toBeDisabled();
  await expect(status).toHaveText("Thursday, December 24, 2026");
  await page.keyboard.press("ArrowDown");
  await expect(day("2027-01-14")).toBeFocused();
  await page.keyboard.press("PageUp");
  await expect(day("2026-12-14")).toBeFocused();
  await expect(grid).toHaveAccessibleName("Review dates for December 2026");
  await page.keyboard.press("PageDown");
  await expect(day("2027-01-14")).toBeFocused();
});

test("mirrors date and month navigation at 320px with reduced motion", async ({ page, context, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.addCookies([
    { name: "siui-direction", value: "rtl", url: baseURL! },
    { name: "siui-mode", value: "dark", url: baseURL! },
  ]);
  await page.goto("/components/calendar");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveClass(/dark/);
  const { grid, day, previous, next, selected, status } = calendar(page);
  await expect(next.locator("svg")).toHaveCSS("rotate", "180deg");
  expect((await next.boundingBox())!.x).toBeLessThan((await previous.boundingBox())!.x);

  await page.evaluate(() => document.fonts.ready);
  const baseline = await geometry(page);
  await next.focus();
  await page.keyboard.press("Tab");
  const initial = day("2026-12-23");
  const nextDay = day("2026-12-24");
  await expect(initial).toBeFocused();
  expect((await nextDay.boundingBox())!.x).toBeLessThan((await initial.boundingBox())!.x);
  await page.keyboard.press("ArrowLeft");
  await expect(nextDay).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(initial).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Space");
  await expect(selected).toHaveAttribute("data-day", "2026-12-24");
  await expect(nextDay).toBeFocused();
  await expect(nextDay).toHaveCSS("transition-property", "none");
  await expect(status).toHaveText("Thursday, December 24, 2026");
  await expect(status.locator("bdi")).toHaveCSS("animation-name", "none");
  expectStable(await geometry(page), baseline);

  await next.click();
  await expect(next).toBeFocused();
  await expect(next).toBeDisabled();
  await expect(grid).toHaveAccessibleName("Review dates for January 2027");
  await expect(grid.locator("tbody > tr")).toHaveCount(6);
  await expect(selected).toHaveCount(0);
  await expect(day("2027-01-01")).toBeDisabled();
  expectStable(await geometry(page), baseline);
  await previous.click();
  await expect(previous).toBeFocused();
  await expect(grid).toHaveAccessibleName("Review dates for December 2026");
  await expect(selected).toHaveAttribute("data-day", "2026-12-24");
  expectStable(await geometry(page), baseline);

  const { width, height } = (await nextDay.boundingBox())!;
  expect(Math.min(width, height)).toBeGreaterThanOrEqual(24);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const { violations } = await new AxeBuilder({ page })
    .include('[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)])).toEqual([]);
});
