import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

import { directionCookie, modeCookie } from "../../components/guide/navigation";

function fieldPreview(page: Page) {
  const preview = page.getByRole("region", { name: "Live preview" });
  return {
    preview,
    counterparty: preview.getByRole("textbox", { name: "Counterparty legal name" }),
    reference: preview.getByRole("textbox", { name: "Matter reference" }),
    notes: preview.getByRole("textbox", { name: "Screening notes (optional)" }),
    check: preview.getByRole("button", { name: "Check details" }),
    status: preview.getByRole("status"),
  };
}

function geometry(...landmarks: Locator[]) {
  return Promise.all(landmarks.map((landmark) => landmark.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x + window.scrollX, y + window.scrollY, width, height];
  })));
}

function expectSteady(before: number[][], after: number[][]) {
  before.forEach((rect, index) => rect.forEach((value, edge) => {
    expect(Math.abs(value - after[index][edge]), `Landmark ${index + 1}, ${["x", "y", "width", "height"][edge]}`).toBeLessThanOrEqual(1);
  }));
}

test("groups named fields and focuses the first error without clearing the draft", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/components/field");
  await page.evaluate(() => document.fonts.ready);
  const { preview, counterparty, reference, notes, check, status } = fieldPreview(page);
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" });
  const landmarks = [counterparty, reference, notes, check, adjacent];
  const before = await geometry(...landmarks);

  await expect(preview.getByRole("group", { name: "Matter details" }).getByRole("textbox")).toHaveCount(3);
  await expect(counterparty).toHaveValue("Cedar Harbour LLC");
  await expect(counterparty).toHaveAccessibleDescription("Use the registered name on the agreement.");
  await expect(reference).toHaveAccessibleDescription("Example 2026-0148 from intake.");
  await expect(notes).toHaveAccessibleDescription("Include aliases or related entities to screen.");
  await expect(counterparty).toHaveJSProperty("required", true);
  await expect(reference).toHaveJSProperty("required", true);
  await expect(notes).toHaveJSProperty("required", false);

  await preview.getByText("Counterparty legal name", { exact: true }).click();
  await expect(counterparty).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(reference).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(notes).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(notes).toBeFocused();

  await notes.fill("Check the former trading name against the client register.");
  await counterparty.fill("");
  await reference.fill("2026-148");
  await check.focus();
  await page.keyboard.press("Space");
  await expect(counterparty).toBeFocused();
  await expect(counterparty).toHaveCSS("outline-style", "solid");
  await expect(counterparty).toHaveAttribute("aria-invalid", "true");
  await expect(counterparty).toHaveAccessibleDescription("Enter the counterparty’s legal name.");
  await expect(reference).toHaveAccessibleDescription("Use four digits, a hyphen, then four digits (for example, 2026-0148).");
  await expect(status).toHaveText("Correct both highlighted fields and check again.");
  expectSteady(before, await geometry(...landmarks));

  await counterparty.fill("Cedar Harbour Holdings LLC");
  await expect(counterparty).toHaveAccessibleDescription("Use the registered name on the agreement.");
  await counterparty.press("Enter");
  await expect(reference).toBeFocused();
  await expect(reference).toHaveCSS("border-top-style", "dashed");
  await expect(reference).toHaveValue("2026-148");
  await expect(notes).toHaveValue("Check the former trading name against the client register.");

  const readyCopy = preview.locator('[aria-hidden="true"] [data-current="true"]').filter({ hasText: "Ready for conflict screening." });
  await preview.evaluate((element) => {
    function pauseReadyEntrance(event: Event) {
      const target = event.target as HTMLElement;
      if (target.textContent !== "Ready for conflict screening.") return;
      const [entrance] = target.getAnimations();
      entrance.pause();
      entrance.currentTime = 100;
      element.removeEventListener("animationstart", pauseReadyEntrance);
    }
    element.addEventListener("animationstart", pauseReadyEntrance);
  });

  await reference.fill("2026-0148");
  await expect(reference).not.toHaveAttribute("aria-invalid");
  await expect(status).toHaveText("Check the details before routing.");
  await reference.press("Enter");
  await expect(reference).toBeFocused();
  await expect(status).toHaveText("Ready for conflict screening.");
  await expect(readyCopy).toHaveCSS("animation-duration", "0.22s");
  await expect.poll(() => readyCopy.evaluate((element) => element.getAnimations()[0]?.currentTime)).toBe(100);
  const travel = await readyCopy.evaluate((element) => Number.parseFloat(getComputedStyle(element).translate.split(" ")[1]));
  expect(travel).toBeGreaterThan(0);
  expect(travel).toBeLessThan(2);
  expectSteady(before, await geometry(...landmarks));
  await notes.fill("Check the former trading name and the parent company.");
  await expect(readyCopy).toHaveCount(0);
  await expect(status).toHaveText("Check the details before routing.");
  await expect(counterparty).toHaveValue("Cedar Harbour Holdings LLC");
  await expect(reference).toHaveValue("2026-0148");
  await check.press("Enter");
  await expect(check).toBeFocused();
  await expect(readyCopy).toHaveCSS("translate", "none");
  expectSteady(before, await geometry(...landmarks));
});

test("keeps wrapped feedback and keyboard focus steady in narrow dark RTL with reduced motion", async ({ baseURL, context, page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await context.addCookies([
    { name: directionCookie, value: "rtl", url: baseURL },
    { name: modeCookie, value: "dark", url: baseURL },
  ]);
  await page.goto("/components/field");
  await page.evaluate(() => document.fonts.ready);
  const { preview, counterparty, reference, notes, check, status } = fieldPreview(page);
  const adjacent = page.getByRole("navigation", { name: "Adjacent components" });
  const landmarks = [counterparty, reference, notes, check, adjacent];
  const before = await geometry(...landmarks);

  await expect(page.locator("html")).toContainClass("dark");
  await expect(preview).toHaveCSS("direction", "rtl");
  await expect(reference).toHaveCSS("direction", "ltr");
  await expect(reference).toHaveCSS("text-align", "right");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await reference.focus();
  const scroll = await page.evaluate(() => window.scrollY);
  await reference.press("Enter");
  await expect(reference).toBeFocused();
  await expect(reference).toHaveAccessibleDescription("Enter the matter reference from intake.");
  await reference.fill("2026-1");
  const error = preview.locator('[data-slot="field-error"][data-current="true"]');
  await expect(error).toBeVisible();
  await expect(error).toHaveCSS("animation-name", "none");
  await expect(error).toHaveCSS("translate", "none");
  await expect(status).toHaveText("Correct the highlighted field and check again.");
  expect((await error.boundingBox())!.height).toBeGreaterThan(42);
  expect(await page.evaluate(() => window.scrollY)).toBe(scroll);
  expectSteady(before, await geometry(...landmarks));

  const accessibility = await new AxeBuilder({ page }).include('[aria-labelledby="live-preview"]').withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(accessibility.violations).toEqual([]);

  await reference.fill("2026-0148");
  await reference.press("Enter");
  await expect(status).toHaveText("Ready for conflict screening.");
  await expect(preview.locator('[data-current="true"]').filter({ hasText: "Ready for conflict screening." })).toHaveCSS("animation-name", "none");
  await expect(reference).toHaveAccessibleDescription("Example 2026-0148 from intake.");
  expectSteady(before, await geometry(...landmarks));
});
