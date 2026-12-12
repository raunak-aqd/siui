import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

const label = "Pages per batch";
const hint = "Adjust in steps of 5 pages.";

async function openSlider(page: Page) {
  await page.goto("/components/slider");
  const preview = page.getByRole("region", { name: "Live preview" });
  const thumb = preview.getByRole("slider", { name: label });
  const control = preview.locator('[data-slot="slider"]');
  const min = preview.getByText("10 pages", { exact: true });
  const max = preview.getByText("100 pages", { exact: true });
  const value = preview.locator('[data-slot="slider-value"]');
  const estimate = preview.locator("dd > span");
  const landmarks = [
    preview.getByRole("heading", { name: "Exhibit review" }),
    preview.getByText(label, { exact: true }),
    preview.getByText(hint),
    control,
    min,
    max,
    value,
    preview.getByText("Estimated review batches"),
    page.getByRole("navigation", { name: "Adjacent components" }),
  ];

  await expect(thumb).toHaveAttribute("aria-valuenow", "25");
  await page.evaluate(() => document.fonts.ready);
  return { thumb, control, min, max, value, estimate, landmarks };
}

function geometry(landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
}

async function expectSteady(before: number[][], landmarks: Locator[]) {
  const after = await geometry(landmarks);
  after.forEach((rect, index) => rect.forEach((edge, axis) => {
    expect(Math.abs(edge - before[index][axis]), `${landmarks[index]} [${axis}] moved`).toBeLessThanOrEqual(1);
  }));
}

test("names the single thumb and keeps labels steady through keyboard changes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  const { thumb, value, estimate, landmarks } = await openSlider(page);

  await expect(page.getByRole("slider")).toHaveCount(1);
  await expect(thumb).toHaveAccessibleDescription(hint);
  await expect(thumb).toHaveAttribute("aria-valuemin", "10");
  await expect(thumb).toHaveAttribute("aria-valuemax", "100");
  await expect(thumb).toHaveAttribute("aria-orientation", "horizontal");
  await expect(value).toHaveText("25");
  await expect(estimate).toHaveText("10");
  await expect(estimate).toHaveCSS("animation-name", "none");

  await page.getByRole("link", { name: "All components", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(thumb).toBeFocused();
  await expect(thumb).toHaveCSS("outline-style", "solid");
  await expect(thumb).toHaveCSS("outline-width", "2px");
  const before = await geometry(landmarks);
  const scroll = await page.evaluate(() => window.scrollY);

  const start = (await thumb.boundingBox())!.x;
  await page.keyboard.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuetext", "30 pages");
  await expect.poll(async () => (await thumb.boundingBox())!.x).toBeGreaterThan(start);
  await page.keyboard.press("ArrowUp");
  await expect(value).toHaveText("35");
  await page.keyboard.press("ArrowDown");
  await expect(value).toHaveText("30");
  await page.keyboard.press("ArrowLeft");
  await expect(value).toHaveText("25");

  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await expect(thumb).toHaveAttribute("aria-valuenow", "10");
  await expect(estimate).toHaveText("24");
  await expectSteady(before, landmarks);
  await page.keyboard.press("End");
  await page.keyboard.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuenow", "100");
  await expect(value).toHaveText("100");
  await expect(estimate).toHaveText("3");
  await expect(thumb).toBeFocused();
  await expect(estimate).toHaveCSS("animation-duration", "0.22s");
  await estimate.evaluate((element) =>
    Promise.allSettled(element.getAnimations().map((animation) => animation.finished))
  );
  await expectSteady(before, landmarks);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("navigation", { name: "Adjacent components" }).getByRole("link").first()).toBeFocused();
});

test("clicks the track and drags in both directions with immediate values", async ({ page }) => {
  const { thumb, control, value, estimate, landmarks } = await openSlider(page);
  await control.scrollIntoViewIfNeeded();
  const before = await geometry(landmarks);
  const rail = (await control.boundingBox())!;
  const y = rail.y + rail.height / 2;

  await page.mouse.click(rail.x + rail.width / 2, y);
  await expect(value).toHaveText("55");
  await expect(thumb).toBeFocused();

  const handle = (await thumb.boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, y);
  await page.mouse.down();
  await page.mouse.move(rail.x + rail.width + 10, y, { steps: 4 });
  await expect(value).toHaveText("100");
  await page.mouse.move(rail.x - 10, y, { steps: 4 });
  await expect(value).toHaveText("10");
  await expect(estimate).toHaveText("24");
  await page.mouse.up();
  await expect(thumb).toHaveAttribute("aria-valuenow", "10");
  await expectSteady(before, landmarks);
});

test("mirrors dark RTL at 320px and keeps wrapped labels steady with reduced motion", async ({ baseURL, context, page }) => {
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { thumb, control, min, max, value, estimate, landmarks } = await openSlider(page);
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);
  await expect(control).toHaveCSS("direction", "rtl");
  expect((await min.boundingBox())!.x).toBeGreaterThan((await max.boundingBox())!.x);

  const start = (await thumb.boundingBox())!.x;
  await thumb.press("ArrowLeft");
  await expect(thumb).toHaveAttribute("aria-valuetext", "30 pages");
  await expect.poll(async () => (await thumb.boundingBox())!.x).toBeLessThan(start);

  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  await thumb.press("Home");
  await expect(thumb).toHaveAttribute("aria-valuenow", "10");
  const before = await geometry(landmarks);
  await thumb.press("ArrowRight");
  await expect(thumb).toHaveAttribute("aria-valuenow", "10");
  await thumb.press("ArrowLeft");
  await expect(thumb).toHaveAttribute("aria-valuetext", "15 pages");
  await thumb.press("End");
  await expect(value).toHaveText("100");
  await expect(estimate).toHaveText("3");
  await expect(estimate).toHaveCSS("animation-name", "none");
  await expect(thumb).toHaveCSS("transition-property", "none");
  await expect(thumb).toHaveCSS("outline-style", "solid");
  await expect(thumb).toBeFocused();
  await expectSteady(before, landmarks);
  expect(await page.locator("html").evaluate((element) => element.scrollWidth)).toBe(320);
  await page.emulateMedia({ forcedColors: "active" });
  const highlight = await page.evaluate(() => {
    const swatch = document.createElement("span");
    swatch.style.outlineColor = "Highlight";
    document.body.append(swatch);
    const color = getComputedStyle(swatch).outlineColor;
    swatch.remove();
    return color;
  });
  const range = control.locator('[data-slot="slider-range"]');
  await expect(thumb).toHaveCSS("outline-color", highlight);
  await expect(range).toHaveCSS("background-color", highlight);
  await page.emulateMedia({ forcedColors: "none" });

  const results = await new AxeBuilder({ page })
    .include('section[aria-labelledby="live-preview"]')
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations).toEqual([]);
});
