import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

function lookup(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  const field = preview.getByRole("textbox", { name: "Matter reference" });
  const action = preview.getByRole("button", { name: "Find" });
  const group = preview.locator('[data-slot="input-group"]');
  const status = preview.getByRole("status");
  const next = page.getByRole("navigation", { name: "Adjacent components" });
  return { preview, field, action, group, status, landmarks: [group, field, action, next] };
}

function geometry(landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
}

async function expectSteady(landmarks: Locator[], before: number[][]) {
  const after = await geometry(landmarks);
  before.forEach((rect, index) => rect.forEach((edge, coordinate) => {
    expect(Math.abs(edge - after[index][coordinate])).toBeLessThanOrEqual(1);
  }));
}

test("keeps one field perimeter and gives the lookup button independent keyboard focus", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/input-group");
  await page.evaluate(() => document.fonts.ready);
  const { preview, field, action, group, status, landmarks } = lookup(page);
  const before = await geometry(landmarks);

  await expect(field).toHaveAccessibleDescription("Example MAT-2026-0148");
  await preview.getByText("MAT-", { exact: true }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveCSS("outline-style", "none");
  await expect(field).toHaveCSS("border-top-width", "0px");
  await expect(group).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Tab");
  await expect(action).toBeFocused();
  await expect(action).toHaveCSS("outline-style", "solid");
  await expect(action).toHaveCSS("outline-offset", "-4px");
  await expect(group).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Shift+Tab");
  await expect(field).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(field).toBeFocused();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(field).toHaveAccessibleDescription("Example MAT-2026-0148 Error. Enter the reference after the MAT- prefix.");
  await expect(group).toHaveCSS("border-top-style", "dashed");
  await expect(group).toHaveCSS("outline-style", "solid");
  await expectSteady(landmarks, before);

  await field.fill("2026-148");
  await expect(status).toHaveText("Error. Enter four digits on each side of the hyphen.");
  await field.press("Enter");
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("2026-148");

  await field.fill("2026-0001");
  await expect(field).not.toHaveAttribute("aria-invalid");
  await expect(status).toContainText("Valid format");
  await field.press("Enter");
  await expect(field).toBeFocused();
  await expect(status).toContainText("No matter found");

  await preview.evaluate((element) => {
    element.addEventListener("animationstart", function pauseResult(event) {
      const item = event.target as HTMLElement;
      if (item.parentElement?.dataset.feedback !== "found") return;
      const [animation] = item.getAnimations();
      animation.pause();
      animation.currentTime = 100;
    });
  });
  await field.fill("2026-0148");
  await page.keyboard.press("Tab");
  await action.press("Enter");
  await expect(action).toBeFocused();
  await expect(status).toContainText("Matter found. Cedar Harbour lease renewal.");
  const result = preview.locator('[data-feedback="found"] > div');
  await expect(result).toHaveCSS("animation-duration", "0.22s");
  await expect.poll(() => result.evaluate((item) => item.getAnimations()[0]?.currentTime)).toBe(100);
  const travel = await result.evaluate((item) => Number.parseFloat(getComputedStyle(item).translate.split(" ")[1]));
  expect(travel).toBeGreaterThan(0);
  expect(travel).toBeLessThan(3);
  await expectSteady(landmarks, before);
  await field.fill("2026-01");
  await expect(result).toBeHidden();
  await expect(status).toContainText("Enter four digits");
  await expectSteady(landmarks, before);

  await field.fill("2026-0148");
  await field.press("Enter");
  await expect(status).toContainText("Matter found. Cedar Harbour lease renewal.");
  await expect.poll(() => result.evaluate((item) => item.getAnimations()[0]?.currentTime)).toBe(100);
  await result.evaluate((item) => item.parentElement?.getAnimations({ subtree: true }).forEach((animation) => animation.finish()));
  await expect(result).toHaveCSS("translate", "none");
  await expectSteady(landmarks, before);
});

test("keeps the action and wrapped states steady in narrow dark RTL with reduced motion", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.goto("/components/input-group");
  await page.evaluate(() => document.fonts.ready);
  const { preview, field, action, group, status, landmarks } = lookup(page);
  const before = await geometry(landmarks);
  const prefix = preview.getByText("MAT-", { exact: true });
  const [[prefixX], [fieldX], [actionX]] = await geometry([prefix, field, action]);

  await expect(page.locator("html")).toContainClass("dark");
  await expect(group).toHaveCSS("direction", "rtl");
  await expect(field).toHaveCSS("direction", "ltr");
  await expect(field).toHaveCSS("text-align", "right");
  expect(prefixX).toBeGreaterThan(fieldX);
  expect(actionX).toBeLessThan(fieldX);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await field.focus();
  const scroll = await page.evaluate(() => window.scrollY);
  await field.fill("2026-1");
  await field.press("Enter");
  await expect(field).toBeFocused();
  await expect(status).toContainText("four digits on each side");
  const format = preview.locator('[data-feedback="format"][data-current="true"] > div');
  await expect(format).toBeVisible();
  await expect(format).toHaveCSS("animation-name", "none");
  expect((await format.boundingBox())!.height).toBeGreaterThan(40);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  await expectSteady(landmarks, before);

  const accessibility = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(accessibility.violations).toEqual([]);

  await field.fill("2026-0148");
  await action.click();
  await expect(action).toBeFocused();
  await expect(status).toContainText("Matter found. Cedar Harbour lease renewal.");
  await expect(preview.locator('[data-feedback="found"] > div')).toHaveCSS("animation-name", "none");
  await expectSteady(landmarks, before);
});
